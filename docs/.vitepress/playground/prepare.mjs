import { execFileSync } from 'node:child_process'
import { closeSync, copyFileSync, mkdirSync, openSync, readFileSync, readSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { constants, zstdCompressSync } from 'node:zlib'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
// Keep the docs independent of the developer's Laravel and test dependencies.
execFileSync('composer', ['install', '--no-dev', '--no-plugins', '--no-scripts', '--no-interaction', '--prefer-dist'], { stdio: 'inherit' })

// Ship a single portable Asyncify build, compressed even on static hosts
// that serve WebAssembly without Content-Encoding.
const pkg = import.meta.resolve('@php-wasm/web-8-4')
const loader = new URL('./asyncify/php_8_4.js', pkg)
const { dependencyFilename } = await import(loader.href)
mkdirSync('generated', { recursive: true })
execFileSync('php', ['build-occasions.php'], { stdio: 'inherit' })
// The WebAssembly artifact lives under a versioned directory, e.g. 8_4_29.
const phpVersion = basename(dirname(fileURLToPath(dependencyFilename))).replaceAll('_', '.')
writeFileSync('generated/runtime.json', JSON.stringify({ phpVersion }))
copyFileSync(loader, 'generated/loader.js')
const wasm = new URL(dependencyFilename)
const packed = statSync('generated/php.bin', { throwIfNoEntry: false })
if (!packed || !isZstd('generated/php.bin') || packed.mtimeMs < Math.max(statSync(wasm).mtimeMs, statSync(import.meta.filename).mtimeMs)) {
  writeFileSync('generated/php.bin', compress(readFileSync(wasm)))
}

const archive = execFileSync('php', ['pack.php', fileURLToPath(new URL('./LICENSE', pkg)), fileURLToPath(new URL('../LICENSE', import.meta.resolve('fzstd')))], { maxBuffer: 16 * 1024 * 1024 })
writeFileSync('generated/app.bin', compress(archive))

function isZstd(path) {
  const fd = openSync(path, 'r')
  try {
    const magic = Buffer.alloc(4)
    return readSync(fd, magic, 0, 4, 0) === 4 && magic.equals(Buffer.from([0x28, 0xb5, 0x2f, 0xfd]))
  } finally {
    closeSync(fd)
  }
}

// Keep the streaming decoder's history window small (2 MiB), even on mobile.
function compress(bytes) {
  return zstdCompressSync(bytes, {
    params: {
      [constants.ZSTD_c_compressionLevel]: 19,
      [constants.ZSTD_c_windowLog]: 21,
    },
  })
}
