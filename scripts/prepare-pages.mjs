import { copyFile, cp, mkdir, readdir, unlink } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
const built = new URL('dist/', root)
const output = new URL('landing-assets/', root)
const bundle = new URL('landing-assets/', built)

await mkdir(output, { recursive: true })
const files = await readdir(bundle)
await Promise.all(files.map((file) => copyFile(new URL(file, bundle), new URL(file, output))))
await cp(new URL('media/', built), new URL('media/', root), { recursive: true })
await copyFile(new URL('index.html', built), new URL('index.html', root))

const previous = await readdir(output)
await Promise.all(previous.filter((file) => /^index-[\w-]+\.(?:css|js)$/.test(file) && !files.includes(file))
  .map((file) => unlink(new URL(file, output))))
