// 接口自测：覆盖功能、六项安全检查与错误口径
// 运行：node test/api-selftest.mjs（需先启动 server 与 MySQL）
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.API_BASE || 'http://127.0.0.1:3000/api'
const results = []
let pass = 0
let fail = 0

function record(name, ok, detail = '') {
  if (ok) pass += 1
  else fail += 1
  results.push(`[${ok ? 'PASS' : 'FAIL'}] ${name}${detail ? ` -> ${detail}` : ''}`)
}

async function api(method, url, { token, body, form } = {}) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  let payload
  if (form) payload = form
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }
  const res = await fetch(`${BASE}${url}`, { method, headers, body: payload })
  let json = null
  try {
    json = await res.json()
  } catch {
    json = null
  }
  return { status: res.status, body: json }
}

const login = async (username, password) => api('POST', '/auth/login', { body: { username, password } })

// 1. 健康检查
{
  const r = await api('GET', '/health')
  record('01 健康检查 /api/health', r.status === 200 && r.body?.code === 0 && r.body?.data?.db === 'up', `status=${r.status}`)
}

// 2. 注册
const uname = `selftest_${Date.now().toString().slice(-8)}`
let userToken = ''
let userId = 0
{
  const r = await api('POST', '/auth/register', { body: { username: uname, password: 'test123456', nickname: '自测用户' } })
  userToken = r.body?.data?.token || ''
  userId = r.body?.data?.user?.id || 0
  record('02 注册新用户', r.status === 200 && r.body?.code === 0 && Boolean(userToken), `status=${r.status}`)
  record('03 注册响应不返回 password_hash', !JSON.stringify(r.body).includes('password_hash'), '')
}

// 3. 重复注册
{
  const r = await api('POST', '/auth/register', { body: { username: uname, password: 'test123456' } })
  record('04 重复用户名返回 40901', r.status === 409 && r.body?.code === 40901, `status=${r.status} code=${r.body?.code}`)
}

// 4. 登录：demo(editor)
let editorToken = ''
{
  const r = await login('demo', 'feiyi2026')
  editorToken = r.body?.data?.token || ''
  record('05 登录 demo（editor）', r.status === 200 && r.body?.data?.user?.role === 'editor' && Boolean(editorToken), `role=${r.body?.data?.user?.role}`)
  record('06 登录响应不含密码字段', !JSON.stringify(r.body).includes('password'), '')
}

// 5. 错误密码：文案统一
{
  const r = await login('demo', 'wrong-password')
  record('07 错误密码返回统一文案', r.status === 401 && r.body?.message === '账号或密码不正确', `status=${r.status} msg=${r.body?.message}`)
}

// 6. me 与鉴权
{
  const r = await api('GET', '/auth/me', { token: editorToken })
  record('08 携带 token 获取当前用户', r.status === 200 && r.body?.data?.username === 'demo', `username=${r.body?.data?.username}`)
  const r2 = await api('GET', '/auth/me')
  record('09 无 token 访问返回 40101', r2.status === 401 && r2.body?.code === 40101, `status=${r2.status}`)
  const r3 = await api('GET', '/auth/me', { token: 'invalid.token.here' })
  record('10 伪造 token 返回 40101', r3.status === 401 && r3.body?.code === 40101, `status=${r3.status}`)
}

// 7. 越权：普通用户不能写展品
{
  const r = await api('POST', '/exhibits', { token: userToken, body: { title: 'x' } })
  record('11 普通用户新增展品返回 40301', r.status === 403 && r.body?.code === 40301, `status=${r.status} code=${r.body?.code}`)
}

// 8. 列表与筛选
{
  const all = await api('GET', '/exhibits?page=1&pageSize=12')
  record('12 展品列表分页', all.status === 200 && all.body?.data?.total === 46 && all.body.data.list.length === 12, `total=${all.body?.data?.total} len=${all.body?.data?.list?.length}`)

  const cap = await api('GET', '/exhibits?pageSize=999')
  record('13 pageSize 超限截断为 50', cap.body?.data?.pageSize === 50 && cap.body.data.list.length === 46, `pageSize=${cap.body?.data?.pageSize} len=${cap.body?.data?.list?.length}`)

  const quyi = await api('GET', '/exhibits?category=quyi')
  record('14 门类筛选 quyi=3', quyi.body?.data?.total === 3, `total=${quyi.body?.data?.total}`)

  const chaoshan = await api('GET', '/exhibits?zone=chaoshan')
  record('15 文化区筛选 chaoshan>0', chaoshan.body?.data?.total > 0, `total=${chaoshan.body?.data?.total}`)

  const prov = await api('GET', '/exhibits?level=provincial')
  record('16 级别筛选 provincial=2', prov.body?.data?.total === 2, `total=${prov.body?.data?.total}`)

  const gz = await api('GET', '/exhibits?city=440100')
  record('17 城市筛选广州>0', gz.body?.data?.total > 0, `total=${gz.body?.data?.total}`)

  const kw = await api('GET', '/exhibits?keyword=粤绣')
  record('18 关键词搜索命中粤绣', kw.body?.data?.list?.some((x) => x.slug === 'yuexiu') || kw.body?.data?.total > 0, `total=${kw.body?.data?.total}`)
}

// 9. 详情
{
  const r = await api('GET', '/exhibits/yuexiu')
  const d = r.body?.data
  record('19 详情含图片/城市/评论数', r.status === 200 && d?.images?.length >= 3 && d?.cities?.length >= 2 && d?.commentCount >= 1, `images=${d?.images?.length} cities=${d?.cities?.length} comments=${d?.commentCount}`)
  const r2 = await api('GET', '/exhibits/not-exist-slug')
  record('20 不存在展品返回 40401', r2.status === 404 && r2.body?.code === 40401, `status=${r2.status}`)
}

// 10. 新增 / 修改 / 软删除
const testSlug = `selftest-${Date.now().toString().slice(-6)}`
let testId = 0
{
  const r = await api('POST', '/exhibits', {
    token: editorToken,
    body: {
      slug: testSlug,
      title: '自测展品',
      category: 'traditional-arts',
      level: 'provincial',
      intro: '用于接口自测的临时展品',
      cover: '/images/yuexiu.jpg',
      regionText: '广州',
    },
  })
  testId = r.body?.data?.id || 0
  record('21 editor 新增展品', r.status === 200 && testId > 0, `status=${r.status} id=${testId}`)

  const dup = await api('POST', '/exhibits', {
    token: editorToken,
    body: { slug: testSlug, title: '重复', category: 'traditional-arts', level: 'provincial', intro: 'x', cover: '/x.jpg' },
  })
  record('22 重复 slug 被拒绝', dup.status === 400 && dup.body?.code === 40001, `status=${dup.status}`)

  const bad = await api('POST', '/exhibits', {
    token: editorToken,
    body: { slug: `${testSlug}-b`, title: '', category: 'traditional-arts', level: 'national', intro: 'x', cover: '/x.jpg' },
  })
  record('23 缺标题返回 40001', bad.status === 400 && bad.body?.code === 40001, `status=${bad.status}`)

  const upd = await api('PUT', `/exhibits/${testId}`, { token: editorToken, body: { title: '自测展品（已改）', sort: 99 } })
  record('24 编辑展品', upd.status === 200 && upd.body?.data?.title === '自测展品（已改）', `title=${upd.body?.data?.title}`)

  const del = await api('DELETE', `/exhibits/${testId}`, { token: editorToken })
  const pub = await api('GET', `/exhibits/${testSlug}`)
  const staff = await api('GET', `/exhibits/${testSlug}`, { token: editorToken })
  record('25 软删除后公开详情 404、staff 可见', del.status === 200 && pub.status === 404 && staff.status === 200, `del=${del.status} pub=${pub.status} staff=${staff.status}`)
}

// 11. SQL 注入
{
  const r1 = await api('GET', `/exhibits?keyword=${encodeURIComponent("' OR 1=1 --")}`)
  record('26 列表关键词注入不放大结果', r1.status === 200 && r1.body?.data?.total === 0, `total=${r1.body?.data?.total}`)
  const r2 = await login("' OR 1=1 --", 'x')
  record('27 登录注入返回 401', r2.status === 401, `status=${r2.status}`)
  const r3 = await api('GET', `/exhibits/${encodeURIComponent("' OR '1'='1")}`)
  record('28 详情注入返回 404', r3.status === 404, `status=${r3.status}`)
}

// 12. 评论：XSS 转义 + 1 分钟限频
let commentId = 0
{
  const xss = '<script>alert(1)</script> 自测评论'
  const r1 = await api('POST', '/exhibits/yuexiu/comments', { token: userToken, body: { content: xss } })
  commentId = r1.body?.data?.id || 0
  record('29 发表评论进入待审', r1.status === 200 && r1.body?.data?.status === 'pending' && commentId > 0, `status=${r1.status} id=${commentId}`)

  const r2 = await api('POST', '/exhibits/yuexiu/comments', { token: userToken, body: { content: '再发一条' } })
  record('30 同一展品 1 分钟限 1 条', r2.status === 400 && r2.body?.code === 40001, `status=${r2.status}`)

  const audit = await api('PATCH', `/admin/comments/${commentId}`, { token: editorToken, body: { status: 'approved' } })
  const list = await api('GET', '/exhibits/yuexiu/comments?pageSize=50')
  const stored = list.body?.data?.list?.find((c) => c.id === commentId)
  const escaped = stored && stored.content.includes('&lt;script&gt;') && !stored.content.includes('<script>')
  record('31 审核通过后评论公开且已转义', audit.status === 200 && Boolean(stored) && escaped, `found=${Boolean(stored)} escaped=${Boolean(escaped)}`)
}

// 13. 收藏幂等
{
  const a = await api('POST', '/favorites', { token: userToken, body: { exhibitId: 1 } })
  const b = await api('POST', '/favorites', { token: userToken, body: { exhibitId: 1 } })
  const list = await api('GET', '/favorites', { token: userToken })
  record('32 收藏幂等且列表仅 1 条', a.status === 200 && b.status === 200 && list.body?.data?.total === 1, `total=${list.body?.data?.total}`)
  const del = await api('DELETE', '/favorites/1', { token: userToken })
  const after = await api('GET', '/favorites', { token: userToken })
  record('33 取消收藏', del.status === 200 && after.body?.data?.total === 0, `total=${after.body?.data?.total}`)
}

// 14. 上传
{
  const noFile = await api('POST', `/exhibits/1/images`, { token: editorToken, form: new FormData() })
  record('34 未带文件上传返回 40001', noFile.status === 400 && noFile.body?.code === 40001, `status=${noFile.status}`)

  const badForm = new FormData()
  badForm.append('files', new Blob([Buffer.from('not an image')], { type: 'text/plain' }), 'evil.txt')
  const badType = await api('POST', '/exhibits/1/images', { token: editorToken, form: badForm })
  record('35 非图片类型被拒绝', badType.status === 400 && badType.body?.code === 40001, `status=${badType.status}`)

  const imgPath = path.resolve(process.cwd(), '../public/images/yuexiu.jpg')
  const okForm = new FormData()
  okForm.append('files', new Blob([fs.readFileSync(imgPath)], { type: 'image/jpeg' }), '../../evil-name.jpg')
  const okUp = await api('POST', '/exhibits/1/images', { token: editorToken, form: okForm })
  const item = okUp.body?.data?.[0]
  const served = item ? await fetch(`http://127.0.0.1:3000${item.url}`) : null
  record('36 上传图片并被静态访问', okUp.status === 200 && Boolean(item?.url) && served?.status === 200, `url=${item?.url} http=${served?.status}`)

  if (item?.id) {
    const delImg = await api('DELETE', `/images/${item.id}`, { token: editorToken })
    record('37 删除补充图', delImg.status === 200, `status=${delImg.status}`)
  } else {
    record('37 删除补充图', false, 'no upload id')
  }
}

// 15. 统计与 404
{
  const stats = await api('GET', '/admin/stats', { token: editorToken })
  const u = await api('GET', '/admin/stats', { token: userToken })
  record('38 统计接口 editor 可用、user 403', stats.status === 200 && stats.body?.data?.exhibits?.total >= 46 && u.status === 403, `total=${stats.body?.data?.exhibits?.total} user=${u.status}`)
  const nf = await api('GET', '/not-a-route')
  record('39 未知接口返回 40401', nf.status === 404 && nf.body?.code === 40401, `status=${nf.status}`)
}

// 16. 评论可见性：登录用户能看到自己的待审留言，游客看不到
{
  const uname2 = `selftest2_${Date.now().toString().slice(-8)}`
  const reg = await api('POST', '/auth/register', { body: { username: uname2, password: 'test123456', nickname: '待审留言用户' } })
  const token2 = reg.body?.data?.token || ''
  const posted = await api('POST', '/exhibits/guangcai/comments', { token: token2, body: { content: '待审可见性测试' } })
  const pendingId = posted.body?.data?.id || 0

  const mineRes = await api('GET', '/exhibits/guangcai/comments?pageSize=50', { token: token2 })
  const mineItem = mineRes.body?.data?.list?.find((c) => c.id === pendingId)
  record('40 登录用户可见自己的待审评论', mineRes.status === 200 && mineItem?.status === 'pending', `found=${Boolean(mineItem)} status=${mineItem?.status}`)

  const guestRes = await api('GET', '/exhibits/guangcai/comments?pageSize=50')
  const guestItem = guestRes.body?.data?.list?.find((c) => c.id === pendingId)
  record('41 游客看不到待审评论', guestRes.status === 200 && !guestItem, `found=${Boolean(guestItem)}`)
}

// 17. 用户管理（admin 专属）
{
  const adminLogin = await login('admin', 'feiyi2026')
  const adminToken = adminLogin.body?.data?.token || ''
  const adminId = adminLogin.body?.data?.user?.id || 0

  const list = await api('GET', '/admin/users?pageSize=50', { token: adminToken })
  const editorList = await api('GET', '/admin/users', { token: editorToken })
  record('42 admin 可查看用户列表', list.status === 200 && list.body?.data?.total >= 3, `total=${list.body?.data?.total}`)
  record('43 editor 访问用户列表返回 40301', editorList.status === 403 && editorList.body?.code === 40301, `status=${editorList.status}`)

  const disable = await api('PATCH', `/admin/users/${userId}`, { token: adminToken, body: { status: 0 } })
  const blocked = await login(uname, 'test123456')
  const enable = await api('PATCH', `/admin/users/${userId}`, { token: adminToken, body: { status: 1 } })
  record('44 停用用户后无法登录', disable.status === 200 && blocked.status === 401, `disable=${disable.status} login=${blocked.status}`)
  record('45 重新启用用户', enable.status === 200 && enable.body?.data?.status === 1, `status=${enable.body?.data?.status}`)

  const self = await api('PATCH', `/admin/users/${adminId}`, { token: adminToken, body: { status: 0 } })
  record('46 管理员不能停用自己', self.status === 400 && self.body?.code === 40001, `status=${self.status}`)

  const badRole = await api('PATCH', `/admin/users/${userId}`, { token: adminToken, body: { role: 'root' } })
  record('47 非法角色被拒绝', badRole.status === 400 && badRole.body?.code === 40001, `status=${badRole.status}`)
}

// 18. 登录限流（放最后，前面已消耗多次）
{
  let hit = null
  for (let i = 0; i < 8; i += 1) {
    const r = await login('demo', 'feiyi2026')
    if (r.status === 429) {
      hit = r
      break
    }
  }
  record('48 登录连续请求触发 42901', hit?.status === 429 && hit?.body?.code === 42901, `status=${hit?.status} code=${hit?.body?.code}`)
}

const summary = `接口自测 ${new Date().toISOString()}  base=${BASE}\n${results.join('\n')}\n\n合计 ${pass + fail} / 通过 ${pass} / 失败 ${fail}\n`
const out = path.resolve(process.cwd(), '../docs/evidence/api-selftest.txt')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, summary)
console.log(summary)
process.exit(fail === 0 ? 0 : 1)
