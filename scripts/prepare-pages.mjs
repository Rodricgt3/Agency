import { copyFile, cp, mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
const built = new URL('dist/', root)
const output = new URL('landing-assets/', root)
const bundle = new URL('landing-assets/', built)

await mkdir(output, { recursive: true })
const files = await readdir(bundle)
await Promise.all(files.map((file) => copyFile(new URL(file, bundle), new URL(file, output))))
await cp(new URL('media/', built), new URL('media/', root), { recursive: true })
const page = await readFile(new URL('index.html', built), 'utf8')
await writeFile(new URL('index.html', root), page.replace('</head>', '<link rel="stylesheet" href="./assets/js/commerce.css">\n<script type="module" src="./assets/js/commerce.js"></script>\n</head>'))

const previous = await readdir(output)
await Promise.all(previous.filter((file) => /^index-[\w-]+\.(?:css|js)$/.test(file) && !files.includes(file))
  .map((file) => unlink(new URL(file, output))))
