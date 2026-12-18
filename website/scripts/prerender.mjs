import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, 'dist')
const ssrDir = path.join(rootDir, 'dist-ssr')
const htmlPath = path.join(distDir, 'index.html')
const serverEntryPath = path.join(ssrDir, 'entry-server.js')

async function prerender() {
  if (!fs.existsSync(htmlPath)) {
    throw new Error(`Client build missing: ${htmlPath}`)
  }
  if (!fs.existsSync(serverEntryPath)) {
    throw new Error(`SSR build missing: ${serverEntryPath}`)
  }

  const template = fs.readFileSync(htmlPath, 'utf-8')
  const marker = '<!--app-html-->'
  if (!template.includes(marker)) {
    throw new Error(`Prerender placeholder "${marker}" not found in dist/index.html`)
  }

  const { render } = await import(pathToFileURL(serverEntryPath).href)
  const appHtml = render()

  if (!appHtml || appHtml.length < 500) {
    throw new Error(`Prerendered HTML unexpectedly short (${appHtml?.length ?? 0} chars)`)
  }

  const finalHtml = template.replace(marker, () => appHtml)
  fs.writeFileSync(htmlPath, finalHtml, 'utf-8')
  fs.rmSync(ssrDir, { recursive: true, force: true })

  console.log(`Prerendered dist/index.html (${appHtml.length} chars of static HTML injected).`)
}

prerender().catch((err) => {
  console.error(err)
  process.exit(1)
})
