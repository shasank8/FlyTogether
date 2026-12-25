import { execFile } from 'node:child_process'
import { once } from 'node:events'

const port = Number(process.env.FT_PORT || 4317)
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid local port')
const url = 'http://127.0.0.1:' + port + '/'
async function checkSite() {
  const page = await fetch(url, { signal: AbortSignal.timeout(3500) })
  if (!page.ok || !(await page.text()).includes('<title>FlyTogether')) {
    throw Error('A different site is using port 4317.')
  }
  const response = await fetch(url + 'api', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: url.slice(0,-1) },
    body: JSON.stringify({action:'read'}), signal: AbortSignal.timeout(3500)
  })
  if (!response.ok || !Array.isArray((await response.json()).groups)) {
    throw Error('The trip list could not load. Check the local database.')
  }
}
try {
  if (Number(process.versions.node.split('.')[0]) < 24) throw Error('Please install Node.js 24 or newer.')
  let reuse = false
  try {
    const { server } = await import('./server.mjs')
    if (!server.listening) await once(server,'listening')
  } catch (err) {
    if (err.code !== 'EADDRINUSE') throw err
    reuse = true
  }
  await checkSite()
  console.log(reuse ? 'FlyTogether is already running.' : 'FlyTogether is ready. Keep this window open while using the website.')
  console.log('Open this address in Edge or Chrome: ' + url)
  if (!process.argv.includes('--no-browser')) {
    execFile('cmd.exe', ['/d','/c','start "" '+url], { windowsHide: true }, err => {
      if (err) console.error('Open the address above manually in your browser.')
    })
  }
} catch (err) {
  console.error('Startup error:', err.message)
  console.error('If another FlyTogether window is stuck, close that window and retry Start.cmd.')
  process.exit(1)
}
