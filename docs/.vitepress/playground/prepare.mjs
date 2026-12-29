import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
// Keep the docs independent of the developer's Laravel and test dependencies.
execFileSync('composer', ['install', '--no-dev', '--no-plugins', '--no-scripts', '--no-interaction', '--prefer-dist'], { stdio: 'inherit' })

// Ship a single portable Asyncify build, compressed even on static hosts
// that serve WebAssembly without Content-Encoding.
const pkg = import.meta.resolve('@php-wasm/web-8-4')
const loader = new URL('./asyncify/php_8_4.js', pkg)
const { dependencyFilename } = await import(loader.href)
mkdirSync('generated', { recursive: true })
copyFileSync(loader, 'generated/loader.js')
writeFileSync('generated/php.bin', gzipSync(readFileSync(new URL(dependencyFilename)), { level: 9 }))

const files = {}
for (const [dir, target] of [['../../../src', 'src'], ['vendor', 'vendor']]) {
  for (const name of readdirSync(dir, { recursive: true }).sort()) {
    if (name.endsWith('.php') || name.endsWith('LICENSE')) {
      files[`/app/${target}/${name.replaceAll('\\', '/')}`] = readFileSync(`${dir}/${name}`, 'utf8')
    }
  }
}
files['/app/LICENSE'] = readFileSync('../../../LICENSE', 'utf8')
files['/app/PHP-WASM-LICENSE'] = readFileSync(new URL('./LICENSE', pkg), 'utf8')
writeFileSync('generated/app.bin', gzipSync(JSON.stringify(files), { level: 9 }))
