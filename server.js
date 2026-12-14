import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync, createReadStream, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { extname, resolve, sep } from 'node:path'

const root = fileURLToPath(new URL('.', import.meta.url))
const passwordFile = resolve(root, '.admin-password')
if (!existsSync(passwordFile)) writeFileSync(passwordFile, randomBytes(24).toString('base64url'), { mode: 0o600, flag: 'wx' })
const passwordHash = scryptSync(readFileSync(passwordFile, 'utf8').trim(), 'itbaku-admin', 64)
const db = new DatabaseSync(resolve(root, 'studio.sqlite'))
db.exec(`CREATE TABLE IF NOT EXISTS inquiries (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL, service TEXT NOT NULL, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Yeni', created_at TEXT NOT NULL DEFAULT (datetime('now')))`)
const sessions = new Map()
let attempts = 0
let blockedUntil = 0
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' }
const send = (res, status, data, headers = {}) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers }); res.end(JSON.stringify(data)) }
const cookie = req => /(?:^|;\s*)itbaku_session=([a-f0-9]+)/.exec(req.headers.cookie || '')?.[1]
function authenticated(req) {
  const token = cookie(req)
  const expires = sessions.get(token)
  if (!expires || expires < Date.now()) { sessions.delete(token); return false }
  return true
}
function sameOrigin(req) {
  if (req.headers['sec-fetch-site'] === 'cross-site') return false
  if (!req.headers.origin) return false
  try { return new URL(req.headers.origin).host === req.headers.host } catch { return false }
}
async function readBody(req) {
  let body = ''
  for await (const chunk of req) { body += chunk; if (body.length > 10000) throw Error('too large') }
  return JSON.parse(body)
}
createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  if (url.pathname.startsWith('/api/')) {
    if (req.method !== 'GET' && !sameOrigin(req)) return send(res, 403, { error: 'Sorğuya icazə verilmir.' })
    if (url.pathname === '/api/login' && req.method === 'POST') {
      if (Date.now() < blockedUntil) return send(res, 429, { error: 'Çox sayda cəhd. 15 dəqiqə sonra yenidən yoxlayın.' })
      try {
        const data = await readBody(req)
        if (typeof data.password !== 'string' || data.password.length > 256 || !timingSafeEqual(scryptSync(data.password, 'itbaku-admin', 64), passwordHash)) {
          if (++attempts >= 5) { blockedUntil = Date.now() + 15 * 60 * 1000; attempts = 0 }
          return send(res, 401, { error: 'Şifrə yanlışdır.' })
        }
        attempts = 0
        for (const [key, expiry] of sessions) if (expiry < Date.now()) sessions.delete(key)
        const token = randomBytes(32).toString('hex')
        sessions.set(token, Date.now() + 8 * 60 * 60 * 1000)
        const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''
        return send(res, 200, { ok: true }, { 'Set-Cookie': `itbaku_session=${token}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=28800${secure}` })
      } catch { return send(res, 400, { error: 'Sorğu emal edilə bilmədi.' }) }
    }
    if (url.pathname === '/api/logout' && req.method === 'POST') { sessions.delete(cookie(req)); return send(res, 200, { ok: true }, { 'Set-Cookie': 'itbaku_session=; HttpOnly; SameSite=Strict; Path=/api; Max-Age=0' }) }
    if (!authenticated(req)) return send(res, 401, { error: 'Giriş tələb olunur.' })
    if (url.pathname === '/api/inquiries' && req.method === 'GET') return send(res, 200, db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all())
    if (url.pathname.match(/^\/api\/inquiries\/\d+$/) && req.method === 'PATCH') {
      try {
        const data = await readBody(req)
        if (!['Yeni', 'Baxılır', 'Tamamlandı'].includes(data.status)) return send(res, 400, { error: 'Yanlış status.' })
        const result = db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(data.status, Number(url.pathname.split('/').pop()))
        return send(res, result.changes ? 200 : 404, { ok: Boolean(result.changes) })
      } catch { return send(res, 400, { error: 'Sorğu emal edilə bilmədi.' }) }
    }
    return send(res, 404, { error: 'Tapılmadı.' })
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'İcazə verilmir.' })
  let pathname
  try { pathname = decodeURIComponent(url.pathname) } catch { return send(res, 400, { error: 'Yanlış ünvan.' }) }
  const dist = resolve(root, 'dist')
  const file = resolve(dist, `.${pathname === '/' ? '/index.html' : pathname}`)
  if (!file.startsWith(dist + sep) || !existsSync(file) || !statSync(file).isFile()) return send(res, 404, { error: 'Tapılmadı.' })
  res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' })
  if (req.method === 'HEAD') return res.end()
  createReadStream(file).pipe(res)
}).listen(3001, '127.0.0.1', () => console.log('Server: http://127.0.0.1:3001 — admin şifrəsi .admin-password faylındadır.'))
