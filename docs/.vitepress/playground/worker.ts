import { loadPHPRuntime, PHP, setPhpIniEntries } from '@php-wasm/universal'
import { Decompress } from 'fzstd'
import * as loader from './generated/loader.js'
import binary from './generated/php.bin?url'
import archive from './generated/app.bin?url'

async function decompress(url: string, type: string) {
  const response = await fetch(url)
  if (!response.ok || !response.body) throw new Error('Missing playground asset')
  let decoder: Decompress
  const stream = new TransformStream<Uint8Array, Uint8Array>({
    start(controller) {
      decoder = new Decompress(chunk => { if (chunk.length) controller.enqueue(chunk) })
    },
    transform(chunk) { decoder.push(chunk) },
    flush() { decoder.push(new Uint8Array(), true) },
  })
  return new Response(response.body.pipeThrough(stream), {
    headers: { 'Content-Type': type },
  })
}

export interface Assets {
  module: WebAssembly.Module
  files: Record<string, string>
}

async function execute(source: string, assets?: Assets) {
  const [module, files] = await Promise.all([
    assets?.module ?? WebAssembly.compileStreaming(decompress(binary, 'application/wasm')),
    assets?.files ?? decompress(archive, 'application/json').then(response => response.json() as Promise<Assets['files']>),
  ])
  const runtime = await loadPHPRuntime(loader, {
    instantiateWasm(imports, ready) {
      ready(new WebAssembly.Instance(module, imports), module)
    },
  })
  const php = new PHP(runtime)
  const directories = new Set<string>()
  for (const [path, content] of Object.entries(files)) {
    const dir = path.slice(0, path.lastIndexOf('/'))
    if (!directories.has(dir)) {
      php.mkdir(dir)
      directories.add(dir)
    }
    php.writeFile(path, content)
  }
  await setPhpIniEntries(php, {
    'date.timezone': 'UTC',
    memory_limit: '32M',
    display_errors: '0',
    log_errors: '1',
  })
  php.writeFile('/app/example.php', '<?php ' + source.replace(/^\s*<\?php\b/i, ''))
  postMessage({ type: 'running', assets: assets ? undefined : { module, files } })
  const response = await php.runStream({ code: `<?php
    $loader = require '/app/vendor/autoload.php';
    $loader->addPsr4('Boron\\\\', '/app/src');
    require '/app/example.php';` })

  let remaining = 64 * 1024
  async function read(stream: ReadableStream<Uint8Array>) {
    const reader = stream.getReader()
    const decoder = new TextDecoder()
    let text = ''
    while (true) {
      const { done, value } = await reader.read()
      if (done) return text + decoder.decode()
      remaining -= value.length
      if (remaining < 0) throw new RangeError('Output limit')
      text += decoder.decode(value, { stream: true })
    }
  }
  const [stdout, stderr, exit] = await Promise.all([
    read(response.stdout), read(response.stderr), response.exitCode,
  ])
  postMessage({ type: exit || stderr ? 'error' : 'output', text: stdout + stderr })
}

self.onmessage = ({ data }) => {
  execute(data.source, data.assets).catch(error => {
    console.error(error)
    postMessage({ type: error instanceof RangeError ? 'limit' : 'failed' })
  })
}
