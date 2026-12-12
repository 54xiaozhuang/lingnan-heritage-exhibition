<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

/* ---------------- 七式 ---------------- */
const STAGES = [
  { key: 'qibao', no: '一', name: '备器', title: '备器 · 潮州四宝', max: 20 },
  { key: 'houtang', no: '二', name: '候汤', title: '生火 · 候汤', max: 15 },
  { key: 'wenqi', no: '三', name: '温器', title: '温壶 · 温杯', max: 10 },
  { key: 'nacha', no: '四', name: '纳茶', title: '纳茶 · 八分满', max: 15 },
  { key: 'rucha', no: '五', name: '润茶', title: '高冲 · 刮沫 · 淋壶', max: 15 },
  { key: 'sacha', no: '六', name: '洒茶', title: '关公巡城 · 韩信点兵', max: 15 },
  { key: 'fengcha', no: '七', name: '奉茶', title: '奉茶 · 品韵', max: 10 },
]

const BEST_KEY = 'lingnan-tea-best'

const stage = ref(0)
const records = ref([])
const message = ref('')
const tone = ref('info')
const best = ref(0)

const say = (text, t = 'info') => {
  message.value = text
  tone.value = t
}

const stageMeta = computed(() => STAGES[Math.min(stage.value, 6)])
const isResult = computed(() => stage.value === 7)
const totalScore = computed(() => records.value.reduce((sum, item) => sum + item.score, 0))

const tier = computed(() => {
  const s = totalScore.value
  if (s >= 92) return { name: '工夫茶师', text: '水火相济，三杯匀停，可以入席掌茶。' }
  if (s >= 80) return { name: '老茶客', text: '汤候、茶量都稳，只差一两个手势的火候。' }
  if (s >= 65) return { name: '初入茶席', text: '茶已泡开，规矩渐熟；再坐一巡，手会记得。' }
  return { name: '再添一炉', text: '水与茶还没合上拍子，不妨重新起炭，再来一泡。' }
})

/* ---------------- 一 · 四宝 ---------------- */
const vessels = [
  { id: 'stove', name: '潮汕炉', desc: '红泥小火炉，烧炭生火，是茶席的火源。', ok: true },
  { id: 'kettle', name: '玉书碨', desc: '砂铫（薄胎砂壶），煮水候汤，水开可听声。', ok: true },
  { id: 'pot', name: '孟臣罐', desc: '宜兴紫砂小壶，容茶不夺香，是泡茶的主角。', ok: true },
  { id: 'cup', name: '若琛瓯', desc: '白瓷小杯，杯薄如纸，用来分茶与品茶。', ok: true },
  { id: 'gongdao', name: '玻璃公道杯', desc: '现代茶席常见，用来匀汤，并非潮州四宝。' },
  { id: 'thermos', name: '保温壶', desc: '控温方便，但少了候汤听水的工夫。' },
  { id: 'filter', name: '咖啡滤杯', desc: '西式冲煮器具，与工夫茶不是一路。' },
  { id: 'bowl', name: '大瓷碗', desc: '可作茶洗或茶点碗，不在四宝之列。' },
]
const picked = ref([])
const tries1 = ref(0)

const pickedNames = computed(() =>
  picked.value.map((id) => vessels.find((item) => item.id === id)?.name).filter(Boolean)
)

function toggleVessel(item) {
  if (stage.value !== 0) return
  const index = picked.value.indexOf(item.id)
  if (index >= 0) picked.value.splice(index, 1)
  else if (picked.value.length < 4) picked.value.push(item.id)
  else say('四宝只需四件，先取消一件再选。', 'warn')
}

function confirmVessels() {
  if (picked.value.length !== 4) {
    say('请选满四件茶器，再入席。', 'warn')
    return
  }
  const wrong = picked.value.filter((id) => !vessels.find((item) => item.id === id)?.ok)
  if (wrong.length) {
    tries1.value += 1
    const names = wrong.map((id) => vessels.find((item) => item.id === id)?.name).join('、')
    say(`「${names}」不属于潮州工夫茶四宝。四宝是炉、铫、壶、杯，请重新选。`, 'warn')
    return
  }
  const score = Math.max(8, 20 - tries1.value * 4)
  say('炉、铫、壶、杯俱全，可以起炭了。', 'good')
  finishStage(score)
}

/* ---------------- 二 · 候汤 ---------------- */
const temp = ref(26)
const heating = ref(false)
let heatTimer = 0

const tempRounded = computed(() => Math.round(temp.value))
const waterState = computed(() => {
  const t = tempRounded.value
  if (t < 55) return '水尚未热'
  if (t < 82) return '蟹眼微响'
  if (t < 95) return '鱼眼连珠'
  if (t <= 98) return '二沸 · 正好'
  return '腾波鼓浪 · 已老'
})
const GAUGE_MIN = 26
const GAUGE_MAX = 100
const gaugePct = computed(() => ((tempRounded.value - GAUGE_MIN) / (GAUGE_MAX - GAUGE_MIN)) * 100)
const targetStyle = computed(() => ({
  left: `${((95 - GAUGE_MIN) / (GAUGE_MAX - GAUGE_MIN)) * 100}%`,
  width: `${((98.5 - 95) / (GAUGE_MAX - GAUGE_MIN)) * 100}%`,
}))

function startHeat() {
  if (stage.value !== 1) return
  heating.value = true
}

function stopHeat() {
  heating.value = false
}

function heatStep() {
  if (temp.value < 80) return 2.2
  if (temp.value < 90) return 1.4
  if (temp.value < 94) return 0.9
  return 0.5
}

const tries2 = ref(0)

function pullKettle() {
  if (stage.value !== 1) return
  if (tempRounded.value < 95) {
    tries2.value += 1
    say(`水温 ${tempRounded.value}°C，还嫩；再煽两下，等鱼眼转成连珠。`, 'warn')
    return
  }
  if (tempRounded.value > 98) {
    tries2.value += 1
    say('水过二沸，汤已老，茶香会被压住。稍凉一凉，再候一次。', 'warn')
    temp.value = 84
    return
  }
  temp.value = 97
  say('提壶离炉，水声正盛而未狂——这就是二沸。', 'good')
  finishStage(Math.max(7, 15 - tries2.value * 3))
}

/* ---------------- 三 · 温器 ---------------- */
const warm = reactive({ pot: false, cups: [false, false, false] })
const tries3 = ref(0)

function warmPot() {
  if (stage.value !== 2 || warm.pot) return
  warm.pot = true
  say('热水沿壶壁转一圈，壶身温热，香气才留得住。')
  checkWarm()
}

function warmCup(index) {
  if (stage.value !== 2) return
  if (!warm.pot) {
    tries3.value += 1
    say('先温壶，再温杯；顺序反了，茶汤会凉。', 'warn')
    return
  }
  if (warm.cups[index]) return
  warm.cups[index] = true
  say(`第 ${index + 1} 只若琛瓯已烫过，杯壁要热而不烫手。`)
  checkWarm()
}

function checkWarm() {
  if (warm.pot && warm.cups.every(Boolean)) {
    say('壶与三杯都温透了，可以纳茶。', 'good')
    finishStage(Math.max(6, 10 - tries3.value * 2))
  }
}

/* ---------------- 四 · 纳茶 ---------------- */
const grams = ref(0)
const tries4 = ref(0)

function takeTea(delta) {
  if (stage.value !== 3) return
  grams.value = Math.max(0, Math.min(12, grams.value + delta))
}

function confirmTea() {
  if (stage.value !== 3) return
  if (grams.value === 7) {
    say('七克入壶，约八分满；单丛条索紧结，正好留出回旋的余地。', 'good')
    finishStage(Math.max(9, 15 - tries4.value * 2))
    return
  }
  if (grams.value === 6 || grams.value === 8) {
    say(grams.value === 6 ? '略少一分，香会薄一点；也算能喝的一泡。' : '略多一分，出汤要更快，否则易苦。')
    finishStage(11)
    return
  }
  tries4.value += 1
  say('茶量偏离八分满：多了夺水，少了寡淡。再取或退一撮。', 'warn')
}

/* ---------------- 五 · 润茶 ---------------- */
const steps = [
  { id: 'pour', label: '高冲注水', hint: '水柱高冲，让茶叶在壶中翻转。' },
  { id: 'scrape', label: '刮沫', hint: '以壶盖沿口刮去浮沫。' },
  { id: 'line', label: '淋壶', hint: '壶外再淋一圈热水，内外同温。' },
]
const doneSteps = ref([])
const tries5 = ref(0)
let finishTimer = 0

function doStep(id) {
  if (stage.value !== 4 || doneSteps.value.length >= 3) return
  const expected = steps[doneSteps.value.length]
  if (id !== expected.id) {
    tries5.value += 1
    say(`顺序不对：这一步应是「${expected.label}」。`, 'warn')
    return
  }
  doneSteps.value.push(id)
  if (doneSteps.value.length === 1) say('高冲注水，壶口起沫，茶叶正舒展开。')
  else if (doneSteps.value.length === 2) say('刮去浮沫，汤面清亮，香气才干净。')
  else {
    say('淋壶收温，一壶三杯，可以分汤了。', 'good')
    finishTimer = window.setTimeout(() => {
      finishStage(Math.max(7, 15 - tries5.value * 2))
    }, 850)
  }
}

/* ---------------- 六 · 洒茶 ---------------- */
const pours = ref([0, 0, 0])
const poured = computed(() => pours.value.reduce((sum, n) => sum + n, 0))
const potLeft = computed(() => Math.max(0, 12 - poured.value))
const poursTotal = 12
const pouring = ref(-1)
const tries6 = ref(0)
let pourTimer = 0
let evalTimer = 0

const cupPct = computed(() => pours.value.map((n) => Math.round((n / 6) * 100)))

function pourCup(index) {
  if (stage.value !== 5) return
  if (poured.value >= poursTotal) return
  if (pours.value[index] >= 5) {
    tries6.value += 1
    say(`第 ${index + 1} 杯已满，再斟就溢了。`, 'warn')
    return
  }
  pours.value[index] += 1
  pouring.value = index
  window.clearTimeout(pourTimer)
  pourTimer = window.setTimeout(() => { pouring.value = -1 }, 420)
  if (poured.value === poursTotal) {
    window.clearTimeout(evalTimer)
    evalTimer = window.setTimeout(evaluatePours, 620)
  }
}

function evaluatePours() {
  const max = Math.max(...pours.value)
  const min = Math.min(...pours.value)
  const spread = max - min
  const base = spread === 0 ? 15 : spread === 1 ? 13 : spread === 2 ? 11 : 8
  const score = Math.max(6, base - tries6.value * 2)
  if (spread === 0) say('关公巡城一圈，韩信点兵收尾，三杯七分满，匀得像量过。', 'good')
  else if (spread <= 2) say('三杯大致均匀，只差几滴；工夫茶的“匀”最见手感。')
  else say('三杯厚薄不一，茶味会有轻重；再来一泡可以更稳。', 'warn')
  finishStage(score)
}

function resetPours() {
  if (stage.value !== 5) return
  window.clearTimeout(evalTimer)
  pours.value = [0, 0, 0]
  tries6.value += 1
  say('重斟一巡：壶中茶汤倒掉，均分的手感要重新找。', 'warn')
}

/* ---------------- 七 · 奉茶 ---------------- */
const order = ref('')
const tries7 = ref(0)
const flavours = ref([])
const flavourOptions = [
  { name: '兰花香', ok: true },
  { name: '蜜韵', ok: true },
  { name: '回甘', ok: true },
  { name: '奶香', ok: false },
  { name: '焦糖', ok: false },
  { name: '薄荷', ok: false },
]

const orderOptions = [
  { id: 'guest', label: '先客后主', desc: '三杯先敬客人，主人最后。' },
  { id: 'host', label: '先主后客', desc: '主人先尝，再请客人。' },
  { id: 'any', label: '随便取用', desc: '谁方便谁先端。' },
]

function pickOrder(id) {
  if (stage.value !== 6) return
  order.value = id
  if (id === 'guest') say('对。潮州人奉茶先客后主，三杯一轮，长幼有序。', 'good')
  else {
    tries7.value += 1
    say('茶礼上，应先奉客，主人最后饮；再想一想。', 'warn')
  }
}

function toggleFlavour(item) {
  if (stage.value !== 6) return
  const index = flavours.value.indexOf(item.name)
  if (index >= 0) flavours.value.splice(index, 1)
  else if (flavours.value.length < 3) flavours.value.push(item.name)
  else say('一杯单丛，先记三项最要紧的香气与滋味。', 'warn')
}

function finishTea() {
  if (order.value !== 'guest') {
    say('先定奉茶次序：第一杯该给谁？', 'warn')
    return
  }
  if (flavours.value.length !== 3) {
    say('请选三项品鉴笔记，再落茶签。', 'warn')
    return
  }
  const correct = flavours.value.filter((name) => flavourOptions.find((item) => item.name === name)?.ok).length
  const flavourScore = Math.max(0, correct * 2 - (3 - correct))
  const orderScore = Math.max(1, 4 - Math.min(3, tries7.value))
  say('杯已奉出，香已入喉——这一巡茶事成了。', 'good')
  finishStage(orderScore + flavourScore)
}

/* ---------------- 结果与保存 ---------------- */
function finishStage(score) {
  const meta = STAGES[stage.value]
  if (!meta) return
  records.value.push({ key: meta.key, label: `${meta.no} · ${meta.name}`, score, max: meta.max })
  if (stage.value === 6) {
    stage.value = 7
    const total = records.value.reduce((sum, item) => sum + item.score, 0)
    if (total > best.value) {
      best.value = total
      try { localStorage.setItem(BEST_KEY, String(total)) } catch (e) { /* 忽略隐私模式 */ }
    }
  } else {
    stage.value += 1
    message.value = ''
    heating.value = false
  }
}

function resetGame() {
  stage.value = 0
  records.value = []
  message.value = ''
  tone.value = 'info'
  picked.value = []
  tries1.value = 0
  temp.value = 26
  heating.value = false
  tries2.value = 0
  warm.pot = false
  warm.cups = [false, false, false]
  tries3.value = 0
  grams.value = 0
  tries4.value = 0
  doneSteps.value = []
  tries5.value = 0
  pours.value = [0, 0, 0]
  tries6.value = 0
  pouring.value = -1
  order.value = ''
  tries7.value = 0
  flavours.value = []
  window.clearTimeout(finishTimer)
  window.clearTimeout(pourTimer)
  window.clearTimeout(evalTimer)
}

function saveCard() {
  const canvas = document.createElement('canvas')
  const W = 1080
  const H = 1350
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#F3EDE1'
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = 'rgba(35,36,31,.18)'
  ctx.lineWidth = 2
  ctx.strokeRect(64, 64, W - 128, H - 128)
  ctx.strokeStyle = 'rgba(150,112,79,.35)'
  ctx.lineWidth = 1
  ctx.strokeRect(84, 84, W - 168, H - 168)

  ctx.fillStyle = '#2B2A24'
  ctx.textAlign = 'center'
  ctx.font = '500 34px "Songti SC","STSong","SimSun",serif'
  ctx.fillText('潮 州 茶 席', W / 2, 176)
  ctx.font = '16px "Songti SC","STSong","SimSun",serif'
  ctx.fillStyle = '#8B7A63'
  ctx.fillText('CHAOZHOU GONG FU TEA · 七式茶签', W / 2, 214)

  ctx.fillStyle = '#9C4F43'
  ctx.font = '500 92px "Songti SC","STSong","SimSun",serif'
  ctx.fillText(String(totalScore.value), W / 2, 350)
  ctx.fillStyle = '#6E604C'
  ctx.font = '18px "Songti SC","STSong","SimSun",serif'
  ctx.fillText('/ 100', W / 2, 384)

  ctx.fillStyle = '#2B2A24'
  ctx.font = '500 48px "Songti SC","STSong","SimSun",serif'
  ctx.fillText(tier.value.name, W / 2, 470)
  ctx.fillStyle = '#6E604C'
  ctx.font = '20px "PingFang SC","Microsoft YaHei",sans-serif'
  wrapText(ctx, tier.value.text, W / 2, 512, W - 260, 34)

  let y = 600
  records.value.forEach((item) => {
    ctx.textAlign = 'left'
    ctx.fillStyle = '#5C5142'
    ctx.font = '19px "PingFang SC","Microsoft YaHei",sans-serif'
    ctx.fillText(item.label, 160, y)
    ctx.textAlign = 'right'
    ctx.fillStyle = '#96704F'
    ctx.font = '22px "Songti SC","STSong","SimSun",serif'
    ctx.fillText(`${item.score}`, 840, y)
    ctx.strokeStyle = 'rgba(35,36,31,.12)'
    ctx.beginPath()
    ctx.moveTo(160, y + 24)
    ctx.lineTo(840, y + 24)
    ctx.stroke()
    y += 64
  })

  ctx.textAlign = 'left'
  ctx.fillStyle = '#8B7A63'
  ctx.font = '17px "PingFang SC","Microsoft YaHei",sans-serif'
  ctx.fillText('茶：凤凰单丛 · 水：二沸 · 器：潮汕炉 / 玉书碨 / 孟臣罐 / 若琛瓯', 160, 1080)
  const now = new Date()
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  ctx.fillText(`日期：${dateStr}`, 160, 1116)
  ctx.fillText('本茶签为「岭南非遗数字展」教学互动，工序作了简化。', 160, 1152)

  ctx.textAlign = 'center'
  ctx.fillStyle = '#9C4F43'
  ctx.font = '24px "Songti SC","STSong","SimSun",serif'
  ctx.fillText('岭 南 非 遗 数 字 展', W / 2, 1240)

  canvas.toBlob((blob) => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `潮州茶签-${dateStr}.png`
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1200)
  }, 'image/png')
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  let line = ''
  let lineY = y
  Array.from(text).forEach((char) => {
    const test = line + char
    if (ctx.measureText(test).width > maxWidth) {
      ctx.fillText(line, x, lineY)
      line = char
      lineY += lineHeight
    } else {
      line = test
    }
  })
  ctx.fillText(line, x, lineY)
}

/* ---------------- 计时与清理 ---------------- */
onMounted(() => {
  try {
    best.value = Number(localStorage.getItem(BEST_KEY)) || 0
  } catch (e) { best.value = 0 }
  heatTimer = window.setInterval(() => {
    if (stage.value !== 1) return
    temp.value = heating.value
      ? Math.min(100, temp.value + heatStep())
      : Math.max(26, temp.value - 0.16)
  }, 150)
})

onBeforeUnmount(() => {
  window.clearInterval(heatTimer)
  window.clearTimeout(finishTimer)
  window.clearTimeout(pourTimer)
  window.clearTimeout(evalTimer)
})

/* ---------------- 画面状态 ---------------- */
const scene = computed(() => ({
  flame: stage.value === 1 && temp.value > 40,
  hot: temp.value >= 75 || stage.value >= 2,
  steam: stage.value >= 1 && temp.value >= 70,
  potActive: stage.value >= 2,
  cupWarm: stage.value >= 2 ? warm.cups : [false, false, false],
  leaves: grams.value,
  pourStream: stage.value === 4 && doneSteps.value.includes('pour'),
  potSteam: stage.value === 4 && doneSteps.value.length >= 2,
  potLine: stage.value === 4 && doneSteps.value.includes('line'),
  pouring: stage.value === 5 && pouring.value >= 0 ? pouring.value : -1,
  level: stage.value >= 5 ? pours.value.map((n) => Math.min(1, n / 6)) : [0, 0, 0],
  finished: stage.value === 7,
}))

const cupPositions = [600, 670, 740]
const cupIndex = ['一', '二', '三']

function cupClip(i) {
  const x = cupPositions[i]
  return `M${x + 4} 0 L${x + 60} 0 L${x + 52} 52 Q${x + 32} 60 ${x + 12} 52 Z`
}
function cupRim(i) {
  const x = cupPositions[i]
  return `M${x + 4} 0 Q${x + 32} -6 ${x + 60} 0`
}
function cupFoot(i) {
  const x = cupPositions[i]
  return `M${x + 12} 52 Q${x + 32} 60 ${x + 52} 52`
}
function streamPath(i) {
  const x = cupPositions[i] + 32
  return `M410 352 Q${460 + i * 60} 380 ${x} 424`
}

const leafDots = [
  [-16, 0, -18], [-4, -9, 6], [8, -2, -9], [15, 8, 12],
  [-11, 10, 5], [5, 11, -6], [-20, 8, 9], [20, -4, -12],
  [0, 3, 0], [-6, -12, 15], [12, 4, -4], [-14, -4, 12],
]

function leafStyle(i) {
  const [x, y, r] = leafDots[i]
  const shown = grams.value > i
  return {
    transform: `translate(${x}px, ${y}px) rotate(${r}deg)`,
    opacity: shown ? 0.75 : 0,
  }
}

const statusChips = computed(() => {
  const list = []
  if (stage.value >= 1) list.push({ label: '水温', value: `${tempRounded.value}°C` })
  if (stage.value >= 3) list.push({ label: '投茶', value: `${grams.value}g` })
  if (stage.value >= 5) list.push({ label: '盏中', value: `${poured.value}/12` })
  if (stage.value === 7) list.push({ label: '茶成', value: `${totalScore.value}分` })
  return list
})

const stageNotes = [
  { title: '四宝', text: '潮汕炉生火、玉书碨煮水、孟臣罐泡茶、若琛瓯品饮。四件各司其职，合成一席。', quote: '器为茶之父，水为茶之母。' },
  { title: '候汤', text: '水未及二沸则嫩，过二沸则老。潮州茶人靠听声辨水，蟹眼、鱼眼、连珠，各有分寸。', quote: '蟹眼已过鱼眼生，飕飕欲作松风鸣。' },
  { title: '温器', text: '壶热则香聚，杯热则味扬。温器不只是仪式，也决定茶汤入口时的温度。', quote: '壶热则香聚，杯热则味扬。' },
  { title: '纳茶', text: '凤凰单丛条索紧结，七克入壶约八分满，给茶叶留出舒展与回旋的余地。', quote: '七分茶，八分水，留得三分是人情。' },
  { title: '润茶', text: '高冲让茶叶翻转，刮沫去涩，淋壶保温。三式一气呵成，茶汤才清亮。', quote: '高冲低斟，刮沫淋壶。' },
  { title: '洒茶', text: '关公巡城，三杯巡回；韩信点兵，点滴均分。工夫茶的「匀」，全在这几滴里。', quote: '关公巡城，韩信点兵。' },
  { title: '奉茶', text: '先客后主，三杯一轮。闻香、观色、尝味，杯底留香，才算喝完一泡。', quote: '先客后主，三杯一巡。' },
  { title: '茶成', text: '一席茶，从生火到收杯，快慢都在手上。潮州人说：茶三酒四，慢慢来。', quote: '茶烟散尽，余味犹存。' },
]
const currentNote = computed(() => stageNotes[Math.min(stage.value, stageNotes.length - 1)])

</script>

<template>
  <div class="tea-game">
    <!-- 七式进度 -->
    <ol class="tea-rail" aria-label="工夫茶七式进度">
      <li
        v-for="(item, index) in STAGES"
        :key="item.key"
        class="tea-rail-item"
        :class="{
          'is-current': index === stage,
          'is-done': index < stage || isResult,
          'is-locked': index > stage && !isResult,
        }"
      >
        <span class="tea-rail-no">{{ item.no }}</span>
        <span class="tea-rail-name">{{ item.name }}</span>
        <span v-if="index < stage || isResult" class="tea-rail-check" aria-hidden="true">✓</span>
      </li>
    </ol>

    <div class="tea-board">
      <div class="tea-left">
      <!-- 茶席画面 -->
      <div class="tea-scene-wrap">
        <div class="tea-scene-inner">
          <svg class="tea-scene" viewBox="0 0 900 560" role="img" aria-label="潮州工夫茶席：红泥炉、砂铫、紫砂壶与三只白瓷杯">
            <defs>
              <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#7A5138" />
                <stop offset="0.45" stop-color="#6A4430" />
                <stop offset="1" stop-color="#553528" />
              </linearGradient>
              <linearGradient id="clay" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#A96048" />
                <stop offset="0.6" stop-color="#8C4B39" />
                <stop offset="1" stop-color="#6E392C" />
              </linearGradient>
              <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#C9AB82" />
                <stop offset="0.55" stop-color="#B08F67" />
                <stop offset="1" stop-color="#8E6F4D" />
              </linearGradient>
              <linearGradient id="purple" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#7C4F40" />
                <stop offset="0.55" stop-color="#633D31" />
                <stop offset="1" stop-color="#4B2C23" />
              </linearGradient>
              <linearGradient id="porcelain" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#FBF8F0" />
                <stop offset="0.7" stop-color="#EFE8DA" />
                <stop offset="1" stop-color="#DDD2BF" />
              </linearGradient>
              <radialGradient id="spot" cx="50%" cy="46%" r="62%">
                <stop offset="0" stop-color="#FFF8E7" stop-opacity="0.5" />
                <stop offset="1" stop-color="#FFF8E7" stop-opacity="0" />
              </radialGradient>
              <radialGradient id="flame" cx="50%" cy="80%" r="70%">
                <stop offset="0" stop-color="#FFD27A" />
                <stop offset="0.55" stop-color="#E8893F" />
                <stop offset="1" stop-color="#B84A2C" stop-opacity="0" />
              </radialGradient>
              <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="6" />
              </filter>
              <clipPath v-for="(x, i) in cupPositions" :key="`clip-${i}`" :id="`cup-clip-${i}`">
                <path :d="cupClip(i)" />
              </clipPath>
            </defs>

            <rect x="0" y="0" width="900" height="560" fill="url(#spot)" />

            <!-- 背景题识 -->
            <g aria-hidden="true">
              <path d="M 402 402 A 152 152 0 1 1 548 158" fill="none" stroke="#8C7A60" stroke-width="2.4" opacity="0.13" />
              <path d="M 388 398 A 138 138 0 1 1 524 168" fill="none" stroke="#8C7A60" stroke-width="1" opacity="0.08" />
            </g>
            <g aria-hidden="true" fill="#6E604C" font-family="Songti SC, SimSun, serif" text-anchor="middle" opacity="0.42">
              <text x="94" y="92" font-size="21" letter-spacing="2">潮</text>
              <text x="94" y="128" font-size="21" letter-spacing="2">州</text>
              <text x="94" y="164" font-size="21" letter-spacing="2">工</text>
              <text x="94" y="200" font-size="21" letter-spacing="2">夫</text>
              <text x="94" y="236" font-size="21" letter-spacing="2">茶</text>
              <rect x="81" y="256" width="26" height="26" rx="2" fill="none" stroke="#9C4F43" stroke-width="1.2" opacity="0.9" />
              <text x="94" y="274" font-size="11" fill="#9C4F43" opacity="0.9">茶</text>
            </g>

            <!-- 茶盘 -->
            <g>
              <rect x="70" y="398" width="760" height="118" rx="9" fill="url(#wood)" />
              <rect x="70" y="398" width="760" height="8" rx="4" fill="#C9A57C" opacity="0.35" />
              <rect x="86" y="412" width="728" height="90" rx="5" fill="#3A2118" opacity="0.22" />
              <g opacity="0.35">
                <line v-for="i in 9" :key="`slat-${i}`" :x1="100 + (i - 1) * 72" y1="414" :x2="100 + (i - 1) * 72" y2="500" stroke="#E0BE94" stroke-width="1" />
              </g>
              <rect x="54" y="438" width="16" height="34" rx="6" fill="#4A2E22" />
              <rect x="830" y="438" width="16" height="34" rx="6" fill="#4A2E22" />
              <rect x="330" y="516" width="240" height="4" rx="2" fill="#2B1710" opacity="0.35" />
            </g>

            <!-- 潮汕炉 -->
            <g transform="translate(165 305)">
              <ellipse cx="58" cy="96" rx="66" ry="12" fill="#2B1710" opacity="0.28" filter="url(#soft)" />
              <path d="M2 92 Q0 58 22 48 L96 48 Q118 58 116 92 L114 100 L4 100 Z" fill="url(#clay)" />
              <ellipse cx="59" cy="50" rx="57" ry="15" fill="#A96048" />
              <ellipse cx="59" cy="50" rx="44" ry="10" fill="#5E3024" />
              <ellipse cx="59" cy="50" rx="34" ry="7" fill="#2A1510" />
              <path d="M38 58 Q38 98 58 98 Q78 98 78 58 Z" fill="#2A1510" opacity="0.9" />
              <path v-if="scene.flame" d="M58 94 Q44 82 50 66 Q56 72 58 58 Q61 70 67 65 Q72 80 58 94 Z" fill="url(#flame)" class="flame" />
              <g opacity="0.28" fill="#F4D2A0">
                <line x1="26" y1="88" x2="26" y2="96" />
                <line x1="90" y1="88" x2="90" y2="96" />
              </g>
            </g>

            <!-- 玉书碨（砂铫） -->
            <g transform="translate(140 238)">
              <ellipse cx="85" cy="104" rx="72" ry="12" fill="#2B1710" opacity="0.2" filter="url(#soft)" />
              <path d="M26 34 Q16 74 42 96 Q86 116 130 98 Q152 78 138 36 Q96 18 26 34 Z" fill="url(#sand)" />
              <path d="M26 36 Q20 60 28 74 Q44 52 50 32 Z" fill="#E1C7A0" opacity="0.2" />
              <path d="M30 46 Q10 40 2 20 Q0 12 7 16 Q18 34 34 38 Z" fill="url(#sand)" />
              <path d="M52 18 Q86 -14 122 20" fill="none" stroke="#7A5B3D" stroke-width="7" stroke-linecap="round" />
              <ellipse cx="85" cy="28" rx="36" ry="10" fill="#D8BC94" />
              <ellipse cx="85" cy="26" rx="27" ry="6" fill="#B7966E" />
              <circle cx="85" cy="13" r="7" fill="#C9AB82" />
              <path d="M32 68 Q56 88 126 66" fill="none" stroke="#8E6F4D" stroke-width="1.5" opacity="0.45" />
            </g>

            <!-- 孟臣罐（紫砂壶） -->
            <g transform="translate(400 300)">
              <ellipse cx="82" cy="104" rx="88" ry="14" fill="#2B1710" opacity="0.22" filter="url(#soft)" />
              <path d="M24 50 Q8 82 38 100 Q82 116 126 100 Q156 82 138 48 Q82 22 24 50 Z" fill="url(#purple)" />
              <path d="M34 58 Q18 84 42 96 Q60 84 56 52 Z" fill="#9A6A55" opacity="0.18" />
              <path d="M24 62 Q4 54 -6 40 Q-10 32 -2 34 Q10 48 26 52 Z" fill="url(#purple)" />
              <path d="M137 58 Q166 52 168 90 Q166 108 152 106" fill="none" stroke="#4E2F26" stroke-width="7" stroke-linecap="round" />
              <ellipse cx="84" cy="46" rx="38" ry="11" fill="#6C4234" />
              <ellipse cx="84" cy="43" rx="29" ry="7" fill="#4B2C23" />
              <circle cx="84" cy="30" r="7" fill="#7C4F40" />
              <ellipse cx="82" cy="96" rx="30" ry="6" fill="#3A2118" opacity="0.5" />
              <text x="84" y="124" text-anchor="middle" font-size="12" fill="#6E604C" opacity="0.55">孟臣罐</text>
              <ellipse v-if="scene.potLine" cx="84" cy="44" rx="34" ry="9" fill="none" stroke="#E9D7B8" stroke-width="2" opacity="0.55" />
              <path v-if="stage === 4 && doneSteps.length >= 1" d="M60 34 Q84 22 108 34" fill="none" stroke="#F7F1E4" stroke-width="3" opacity="0.85" class="foam" />
            </g>

            <!-- 茶荷与茶叶 -->
            <g transform="translate(320 400)">
              <ellipse cx="40" cy="28" rx="46" ry="14" fill="#EFE7D8" />
              <ellipse cx="40" cy="24" rx="38" ry="10" fill="#E4D8C2" />
              <g>
                <ellipse
                  v-for="(dot, i) in leafDots"
                  :key="`leaf-${i}`"
                  cx="40"
                  cy="18"
                  rx="9"
                  ry="3.2"
                  fill="#4C5B33"
                  :style="leafStyle(i)"
                />
              </g>
              <text x="40" y="52" text-anchor="middle" font-size="12" fill="#6E604C" opacity="0.5">茶荷</text>
            </g>

            <!-- 若琛瓯 · 三杯 -->
            <g v-for="(x, i) in cupPositions" :key="`cup-${i}`" transform="translate(0 418)">
              <ellipse :cx="x + 32" cy="62" rx="34" ry="8" fill="#2B1710" opacity="0.22" filter="url(#soft)" />
              <path :d="cupClip(i)" fill="url(#porcelain)" />
              <rect
                :x="x + 2"
                :y="60 - 52 * scene.level[i]"
                width="60"
                :height="52 * scene.level[i] + 8"
                fill="#C68643"
                opacity="0.72"
                :clip-path="`url(#cup-clip-${i})`"
              />
              <ellipse
                v-if="scene.level[i] > 0.02"
                :cx="x + 32"
                :cy="60 - 52 * scene.level[i] + 1"
                rx="24"
                ry="4"
                fill="#E3B87F"
                opacity="0.55"
                :clip-path="`url(#cup-clip-${i})`"
              />
              <path :d="cupRim(i)" fill="none" stroke="#5C7C83" stroke-width="2" opacity="0.75" />
              <path :d="cupFoot(i)" fill="none" stroke="#CFC1A8" stroke-width="1.2" opacity="0.7" />
              <text :x="x + 32" y="-14" text-anchor="middle" font-size="12" fill="#6E604C" opacity="0.55">{{ cupIndex[i] }}</text>
              <ellipse
                v-if="scene.cupWarm[i]"
                :cx="x + 32"
                :cy="24"
                rx="34"
                ry="30"
                fill="none"
                stroke="#C98A4A"
                stroke-width="2"
                opacity="0.35"
                class="warm-glow"
              />
            </g>

            <!-- 水汽 -->
            <g v-if="scene.steam" class="steam" aria-hidden="true">
              <path d="M156 252 Q144 230 156 208 Q168 188 156 168" stroke="#FFFFFF" stroke-width="2.4" fill="none" />
              <path d="M176 246 Q166 222 178 202 Q190 184 178 162" stroke="#FFFFFF" stroke-width="2" fill="none" />
              <path d="M136 248 Q126 228 138 210 Q150 192 138 174" stroke="#FFFFFF" stroke-width="1.6" fill="none" />
            </g>

            <g v-if="scene.potSteam" class="steam" aria-hidden="true">
              <path d="M470 322 Q458 300 470 282 Q482 264 470 246" stroke="#FFFFFF" stroke-width="2.2" fill="none" />
              <path d="M492 318 Q482 298 494 280 Q506 262 494 242" stroke="#FFFFFF" stroke-width="1.8" fill="none" />
            </g>

            <!-- 高冲注水 -->
            <g v-if="scene.pourStream" class="pour-stream" aria-hidden="true">
              <path d="M150 258 Q290 214 448 322" stroke="#F4EAD8" stroke-width="3" fill="none" opacity="0.9" />
              <path d="M154 266 Q296 224 450 330" stroke="#F4EAD8" stroke-width="1.4" fill="none" opacity="0.55" />
            </g>

            <!-- 分茶细流 -->
            <g v-if="scene.pouring >= 0" class="pour-stream" aria-hidden="true">
              <path :d="streamPath(scene.pouring)" stroke="#D9A15E" stroke-width="2.6" fill="none" opacity="0.9" />
            </g>

            <!-- 茶成印章 -->
            <g v-if="scene.finished" transform="translate(792 44) rotate(-3)" opacity="0.88">
              <rect x="0" y="0" width="76" height="76" rx="5" fill="rgba(249, 244, 234, 0.55)" stroke="#9C4F43" stroke-width="2" />
              <text x="38" y="36" text-anchor="middle" font-size="19" fill="#9C4F43" letter-spacing="3">茶</text>
              <text x="38" y="62" text-anchor="middle" font-size="19" fill="#9C4F43" letter-spacing="3">成</text>
            </g>
          </svg>

          <!-- 可点击热点：温器 / 分茶 -->
          <button
            v-if="stage === 2"
            type="button"
            class="scene-hotspot"
            :class="{ 'is-warm': warm.pot }"
            style="left: 44%; top: 52%; width: 18%; height: 22%"
            aria-label="温壶：烫孟臣罐"
            @click="warmPot"
          ></button>
          <template v-for="(x, i) in cupPositions" :key="`hot-${i}`">
            <button
              v-if="stage === 2 || stage === 5"
              type="button"
              class="scene-hotspot"
              :class="{ 'is-warm': warm.cups[i] }"
              :style="{ left: `${x / 9}%`, top: '73%', width: '8.4%', height: '14%' }"
              :aria-label="stage === 2 ? `温第 ${i + 1} 只若琛瓯` : `向第 ${i + 1} 只杯斟茶`"
              @click="stage === 2 ? warmCup(i) : pourCup(i)"
            ></button>
          </template>

          <!-- 浮层状态 -->
          <div v-if="statusChips.length" class="scene-status">
            <span v-for="chip in statusChips" :key="chip.label">
              {{ chip.label }}<b>{{ chip.value }}</b>
            </span>
          </div>
          <p class="scene-caption">潮州工夫茶席 · 七式简化演示</p>
        </div>
      </div>

      <!-- 茶席小识 -->
      <aside class="tea-note">
        <p class="tea-note-kicker">茶席小识 · {{ currentNote.title }}</p>
        <p class="tea-note-text">{{ currentNote.text }}</p>
        <p class="tea-note-quote">“ {{ currentNote.quote }} ”</p>
      </aside>
      </div>

      <!-- 操作面板 -->
      <div class="tea-panel">
        <header class="tea-panel-head">
          <p class="tea-eyebrow">{{ isResult ? '茶成 · 收席' : `第 ${stageMeta.no} 式 · ${stageMeta.name}` }}</p>
          <h3 class="tea-title">{{ isResult ? '一巡茶事，已成' : stageMeta.title }}</h3>
          <p v-if="best" class="tea-best">本机最好成绩 {{ best }} 分</p>
        </header>

        <div class="tea-panel-body">
          <!-- 一 · 备器 -->
          <template v-if="stage === 0">
            <p class="tea-desc">
              潮州工夫茶讲究「四宝」：红泥炉、砂铫、紫砂壶、白瓷杯。请从下列八件中选出四件，凑齐一席。
            </p>
            <div class="tea-options" role="group" aria-label="选择潮州工夫茶四宝">
              <button
                v-for="(item, index) in vessels"
                :key="item.id"
                type="button"
                class="tea-option"
                :class="{ 'is-picked': picked.includes(item.id) }"
                :aria-pressed="picked.includes(item.id)"
                @click="toggleVessel(item)"
              >
                <span class="tea-option-no">{{ String(index + 1).padStart(2, '0') }}</span>
                <span class="tea-option-name">{{ item.name }}</span>
                <span class="tea-option-desc">{{ item.desc }}</span>
              </button>
            </div>
            <p class="tea-picked">已选 {{ picked.length }} / 4<span v-if="pickedNames.length">：{{ pickedNames.join('、') }}</span></p>
            <button type="button" class="tea-primary" :disabled="picked.length !== 4" @click="confirmVessels">
              确认四宝 · 入席
            </button>
          </template>

          <!-- 二 · 候汤 -->
          <template v-else-if="stage === 1">
            <p class="tea-desc">
              炭火生起，砂铫里的水由蟹眼、鱼眼转到连珠。看水温指针，停进「二沸」绿色区间，再提壶离炉。
            </p>
            <div class="tea-temp">
              <p class="tea-temp-value">{{ tempRounded }}<span>°C</span></p>
              <p class="tea-temp-state">{{ waterState }}</p>
            </div>
            <div class="tea-gauge" role="img" :aria-label="`水温 ${tempRounded} 摄氏度，目标 95 到 98 度`">
              <div class="tea-gauge-target" :style="targetStyle"></div>
              <div class="tea-gauge-fill" :style="{ width: `${gaugePct}%` }"></div>
              <div class="tea-gauge-marker" :style="{ left: `${gaugePct}%` }"></div>
            </div>
            <div class="tea-gauge-legend">
              <span class="is-start">26</span>
              <span style="left: 45.9%">60 蟹眼</span>
              <span style="left: 75.7%">82 鱼眼</span>
              <span class="is-target" style="left: 93.2%" title="二沸区间 95–98°C">95–98</span>
              <span class="is-end">100</span>
            </div>
            <div class="tea-actions">
              <button
                type="button"
                class="tea-hold"
                :class="{ 'is-hot': heating }"
                @pointerdown.prevent="startHeat"
                @pointerup="stopHeat"
                @pointerleave="stopHeat"
                @pointercancel="stopHeat"
                @keydown.space.prevent="startHeat"
                @keydown.enter.prevent="startHeat"
                @keyup.space.prevent="stopHeat"
                @keyup.enter.prevent="stopHeat"
                @blur="stopHeat"
              >
                <span>{{ heating ? '火正旺 · 煽炉中' : '按住煽炉' }}</span>
                <i aria-hidden="true"></i>
              </button>
              <button type="button" class="tea-primary" @click="pullKettle">提壶候汤</button>
            </div>
            <p class="tea-tip">提示：按住煽炉把水烧到 95°C 以上，区间内轻点提壶；点过头就成「水老」。</p>
          </template>

          <!-- 三 · 温器 -->
          <template v-else-if="stage === 2">
            <p class="tea-desc">
              先烫壶，再依次温三只若琛瓯。壶壁热了才留香，杯壁热了才挂得住茶汤。可以直接点茶席上的壶与杯，也可用下面的清单。
            </p>
            <ul class="tea-warm-list">
              <li :class="{ 'is-done': warm.pot }">
                <span class="tea-warm-index">壶</span>
                <div><strong>孟臣罐</strong><small>{{ warm.pot ? '已温透，壶身收水' : '尚未烫壶' }}</small></div>
                <button type="button" :disabled="warm.pot" @click="warmPot">{{ warm.pot ? '已温' : '烫壶' }}</button>
              </li>
              <li v-for="(x, i) in cupPositions" :key="`warm-${i}`" :class="{ 'is-done': warm.cups[i] }">
                <span class="tea-warm-index">{{ cupIndex[i] }}</span>
                <div><strong>若琛瓯 · 第{{ cupIndex[i] }}只</strong><small>{{ warm.cups[i] ? '杯壁已热' : '等待温杯' }}</small></div>
                <button type="button" :disabled="warm.cups[i]" @click="warmCup(i)">{{ warm.cups[i] ? '已温' : '温杯' }}</button>
              </li>
            </ul>
          </template>

          <!-- 四 · 纳茶 -->
          <template v-else-if="stage === 3">
            <p class="tea-desc">
              取凤凰单丛七克入壶，约八分满。茶多夺水则苦，茶少味薄则淡；此壶七克最稳。
            </p>
            <div class="tea-grams">
              <p>{{ grams }}<span>g</span></p>
              <p class="tea-grams-note">目标 7g · 八分满</p>
            </div>
            <div class="tea-grams-bar"><i :style="{ width: `${(grams / 12) * 100}%` }"></i><span class="tea-grams-target" aria-hidden="true"></span></div>
            <div class="tea-scale"><span class="is-start">0</span><span style="left: 58.3%">7 八分</span><span class="is-end">12 过满</span></div>
            <div class="tea-actions">
              <button type="button" class="tea-ghost" @click="takeTea(-1)">退一撮</button>
              <button type="button" class="tea-ghost" @click="takeTea(1)">取茶 +1g</button>
            </div>
            <button type="button" class="tea-primary" @click="confirmTea">投茶入壶</button>
            <p class="tea-tip">真实单丛条索不均，可按手感微调；这里以克数作示意。</p>
          </template>

          <!-- 五 · 润茶 -->
          <template v-else-if="stage === 4">
            <p class="tea-desc">
              高冲注水、刮去浮沫、壶外淋壶——顺序不能乱。按正确的次序，在下面三步里依次点选。
            </p>
            <ol class="tea-steps">
              <li v-for="(item, index) in steps" :key="item.id" :class="{ 'is-done': doneSteps.includes(item.id) }">
                <span class="tea-step-no">{{ index + 1 }}</span>
                <div>
                  <strong>{{ item.label }}</strong>
                  <small>{{ item.hint }}</small>
                </div>
                <button
                  type="button"
                  :disabled="doneSteps.length >= 3"
                  @click="doStep(item.id)"
                >{{ doneSteps.includes(item.id) ? '已成' : '执行' }}</button>
              </li>
            </ol>
            <p class="tea-tip">刮沫时壶盖沿口轻推，不要压茶叶；淋壶后壶温才稳。</p>
          </template>

          <!-- 六 · 洒茶 -->
          <template v-else-if="stage === 5">
            <p class="tea-desc">
              壶中茶汤只有十二滴的量，三杯各得四滴才是匀。点茶席上的三只杯，轮流分汤；最后一巡要「韩信点兵」，一滴不漏。
            </p>
            <div class="tea-pours">
              <div v-for="(x, i) in cupPositions" :key="`pour-${i}`" class="tea-pour-item">
                <span>第{{ cupIndex[i] }}杯</span>
                <b>{{ pours[i] }}/6</b>
                <i :style="{ width: `${cupPct[i]}%` }"></i>
              </div>
            </div>
            <div class="tea-pot-left">
              <span>壶中余汤</span><b>{{ potLeft }}</b><span>/ {{ poursTotal }}</span>
            </div>
            <div class="tea-actions">
              <button type="button" class="tea-ghost" @click="resetPours">重斟一巡</button>
            </div>
            <p class="tea-tip">在茶席上点三只杯斟茶：每杯四滴约七分满；若一杯超过四滴，下一杯就少了，讲究的是「匀」。</p>
          </template>

          <!-- 七 · 奉茶 -->
          <template v-else-if="stage === 6">
            <p class="tea-desc">
              茶成三杯，先定奉茶次序，再从这一泡蜜兰香里选出三项品鉴笔记。潮州人奉茶，先客后主。
            </p>
            <div class="tea-subtitle">奉茶次序</div>
            <div class="tea-order">
              <button
                v-for="option in orderOptions"
                :key="option.id"
                type="button"
                :class="{ 'is-picked': order === option.id }"
                :aria-pressed="order === option.id"
                @click="pickOrder(option.id)"
              >
                <strong>{{ option.label }}</strong>
                <small>{{ option.desc }}</small>
              </button>
            </div>
            <div class="tea-subtitle">品鉴三项</div>
            <div class="tea-flavours" role="group" aria-label="选择三项品鉴笔记">
              <button
                v-for="item in flavourOptions"
                :key="item.name"
                type="button"
                :class="{ 'is-picked': flavours.includes(item.name) }"
                :aria-pressed="flavours.includes(item.name)"
                @click="toggleFlavour(item)"
              >{{ item.name }}</button>
            </div>
            <button type="button" class="tea-primary" @click="finishTea">落茶签 · 收席</button>
          </template>

          <!-- 结果 -->
          <template v-else>
            <div class="tea-result">
              <p class="tea-eyebrow">茶成 · 一巡七式</p>
              <div class="tea-score"><b>{{ totalScore }}</b><span>/ 100</span></div>
              <p class="tea-tier">{{ tier.name }}</p>
              <p class="tea-result-text">{{ tier.text }}</p>
              <ul class="tea-records">
                <li v-for="item in records" :key="item.key">
                  <span>{{ item.label }}</span>
                  <i>{{ item.score }}<small>/{{ item.max }}</small></i>
                </li>
              </ul>
              <div class="tea-actions">
                <button type="button" class="tea-ghost" @click="resetGame">再泡一巡</button>
                <button type="button" class="tea-primary" @click="saveCard">保存茶签</button>
              </div>
              <RouterLink to="/exhibits/chaozhou-tea" class="tea-link">看看潮州工夫茶艺的展品 →</RouterLink>
              <RouterLink to="/stitch" class="tea-link muted">换一席：去粤绣绣坊 →</RouterLink>
            </div>
          </template>

          <p v-if="message && !isResult" class="tea-message" :class="`is-${tone}`" aria-live="polite">{{ message }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tea-game {
  --line: rgba(35, 36, 31, 0.1);
  --bean: #9c4f43;
  --wood: #6a4430;
  color: #23241f;
}

/* 七式进度 */
.tea-rail {
  display: flex;
  align-items: stretch;
  gap: 0;
  border: 1px solid var(--line);
  border-bottom: 0;
  background: rgba(246, 242, 233, 0.65);
  list-style: none;
  margin: 0;
  padding: 0;
}
.tea-rail-item {
  position: relative;
  flex: 1;
  min-width: 0;
  padding: 12px 6px 11px;
  text-align: center;
  border-right: 1px solid var(--line);
  transition: background-color 0.4s ease;
}
.tea-rail-item:last-child { border-right: 0; }
.tea-rail-no {
  display: block;
  font-family: var(--font-serif, serif);
  font-size: 12px;
  color: rgba(35, 36, 31, 0.45);
  letter-spacing: 0.12em;
}
.tea-rail-name {
  display: block;
  margin-top: 3px;
  font-size: 10px;
  letter-spacing: 0.12em;
  color: rgba(35, 36, 31, 0.45);
  white-space: nowrap;
}
.tea-rail-check {
  position: absolute;
  right: 6px;
  top: 7px;
  font-size: 9px;
  color: #7d8c6d;
}
.tea-rail-item.is-current { background: rgba(150, 112, 79, 0.08); }
.tea-rail-item.is-current .tea-rail-no,
.tea-rail-item.is-current .tea-rail-name { color: #7e5c41; }
.tea-rail-item.is-current::after {
  content: "";
  position: absolute;
  left: 0; right: 0; bottom: 0;
  height: 2px;
  background: #96704f;
}
.tea-rail-item.is-done .tea-rail-no,
.tea-rail-item.is-done .tea-rail-name { color: #6f7c63; }

/* 主面板 */
.tea-board {
  display: grid;
  grid-template-columns: 1fr;
  border: 1px solid var(--line);
  background: #f9f6ef;
}
@media (min-width: 1024px) {
  .tea-board { grid-template-columns: 1.06fr 0.94fr; }
}

/* 茶席画面 */
.tea-left {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.tea-note {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  padding: 18px 24px 20px;
  border-top: 1px solid var(--line);
  background: rgba(246, 241, 231, 0.55);
}
.tea-note-kicker {
  margin: 0;
  font-size: 9.5px;
  letter-spacing: 0.18em;
  color: #8d7f6c;
}
.tea-note-text {
  margin: 0;
  font-size: 12px;
  line-height: 1.95;
  color: #5d5347;
}
.tea-note-quote {
  margin: 4px 0 0;
  font-family: var(--font-serif, serif);
  font-size: 15px;
  letter-spacing: 0.08em;
  color: #9c4f43;
}
.tea-scene-wrap {
  position: relative;
  flex: 0 0 auto;
  min-width: 0;
  background:
    radial-gradient(ellipse at 50% 42%, rgba(255, 246, 226, 0.9), transparent 68%),
    linear-gradient(180deg, #efe8db, #e7ddcb);
  border-bottom: 1px solid var(--line);
}
@media (min-width: 1024px) {
  .tea-scene-wrap { border-bottom: 0; border-right: 1px solid var(--line); }
}
.tea-scene-inner {
  position: relative;
  width: 100%;
  aspect-ratio: 900 / 560;
  overflow: hidden;
}
.tea-scene {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
.scene-hotspot {
  position: absolute;
  z-index: 3;
  border: 1px solid transparent;
  background: transparent;
  border-radius: 10px;
  cursor: pointer;
  transition: background-color 0.25s ease, border-color 0.25s ease;
}
.scene-hotspot:hover { background: rgba(255, 244, 220, 0.32); border-color: rgba(150, 112, 79, 0.28); }
.scene-hotspot:focus-visible {
  outline: 2px dashed rgba(126, 92, 65, 0.7);
  outline-offset: 2px;
}
.scene-hotspot.is-warm { cursor: default; }
.scene-status {
  position: absolute;
  left: 14px;
  top: 12px;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  pointer-events: none;
}
.scene-status span {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  padding: 5px 9px;
  font-size: 10px;
  letter-spacing: 0.1em;
  color: #6e604c;
  border: 1px solid rgba(35, 36, 31, 0.12);
  background: rgba(250, 246, 236, 0.72);
  backdrop-filter: blur(3px);
}
.scene-status b {
  font-family: var(--font-serif, serif);
  font-weight: 500;
  font-size: 12px;
  color: #3c3327;
}
.scene-caption {
  position: absolute;
  left: 14px;
  bottom: 9px;
  z-index: 2;
  margin: 0;
  font-size: 9.5px;
  letter-spacing: 0.16em;
  color: rgba(35, 36, 31, 0.42);
  pointer-events: none;
}

/* 火焰 / 水汽动画 */
.flame { transform-origin: 50% 100%; animation: flicker 0.55s ease-in-out infinite alternate; }
@keyframes flicker {
  from { transform: scaleY(0.9) scaleX(1); opacity: 0.85; }
  to { transform: scaleY(1.08) scaleX(0.92); opacity: 1; }
}
.steam path { animation: steamRise 3.2s ease-in-out infinite; }
.steam path:nth-child(2) { animation-delay: 0.9s; }
.steam path:nth-child(3) { animation-delay: 1.7s; }
@keyframes steamRise {
  0% { opacity: 0.08; transform: translateY(8px); }
  40% { opacity: 0.42; }
  100% { opacity: 0; transform: translateY(-22px); }
}
.warm-glow { animation: warmPulse 2.6s ease-in-out infinite; }
@keyframes warmPulse {
  0%, 100% { opacity: 0.18; }
  50% { opacity: 0.5; }
}
.pour-stream { animation: streamFade 0.9s ease-in-out infinite alternate; }
@keyframes streamFade { from { opacity: 0.55; } to { opacity: 0.95; } }
.foam { animation: foamFloat 1.6s ease-in-out infinite alternate; }
@keyframes foamFloat { from { transform: translateY(1px); } to { transform: translateY(-2px); } }

/* 操作面板 */
.tea-panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: #faf7f0;
}
.tea-panel-head {
  padding: 18px 22px 15px;
  border-bottom: 1px solid var(--line);
}
.tea-eyebrow {
  margin: 0;
  font-size: 9.5px;
  letter-spacing: 0.2em;
  color: #8d7f6c;
}
.tea-title {
  margin: 7px 0 0;
  font-family: var(--font-serif, serif);
  font-size: 22px;
  letter-spacing: 0.06em;
  font-weight: 500;
  color: #2b2a24;
}
.tea-best {
  margin: 6px 0 0;
  font-size: 9.5px;
  letter-spacing: 0.1em;
  color: #9c8d76;
}
.tea-panel-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px 22px 22px;
}
.tea-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.95;
  color: #5d5347;
}
.tea-tip {
  margin: 0;
  font-size: 10px;
  line-height: 1.8;
  color: #938570;
  border-top: 1px solid var(--line);
  padding-top: 10px;
}

/* 选项 */
.tea-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 7px;
}
.tea-option {
  position: relative;
  text-align: left;
  padding: 10px 10px 9px;
  border: 1px solid rgba(35, 36, 31, 0.12);
  background: rgba(255, 255, 255, 0.32);
  transition: border-color 0.25s ease, background-color 0.25s ease, transform 0.25s ease;
  cursor: pointer;
}
.tea-option:hover { border-color: rgba(150, 112, 79, 0.4); }
.tea-option.is-picked {
  border-color: #96704f;
  background: rgba(150, 112, 79, 0.08);
  box-shadow: inset 0 0 0 1px rgba(150, 112, 79, 0.25);
}
.tea-option-no {
  position: absolute;
  right: 8px;
  top: 7px;
  font-size: 9px;
  color: rgba(35, 36, 31, 0.32);
}
.tea-option-name {
  display: block;
  font-family: var(--font-serif, serif);
  font-size: 15px;
  letter-spacing: 0.05em;
  color: #332f27;
}
.tea-option-desc {
  display: block;
  margin-top: 4px;
  font-size: 10px;
  line-height: 1.65;
  color: #857864;
}
.tea-picked {
  margin: 0;
  font-size: 10.5px;
  color: #7c6d58;
}

/* 通用按钮 */
.tea-primary,
.tea-ghost,
.tea-hold {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 11px 14px;
  border: 1px solid transparent;
  font-size: 12px;
  letter-spacing: 0.14em;
  cursor: pointer;
  transition: 0.3s ease;
  font-family: inherit;
}
.tea-primary {
  background: #96704f;
  color: #faf6ec;
}
.tea-primary:hover { background: #7e5c41; }
.tea-primary:disabled { opacity: 0.45; cursor: not-allowed; }
.tea-ghost {
  background: transparent;
  border-color: rgba(35, 36, 31, 0.18);
  color: #5f5344;
}
.tea-ghost:hover { border-color: rgba(150, 112, 79, 0.5); color: #7e5c41; }
.tea-hold {
  position: relative;
  overflow: hidden;
  background: rgba(140, 75, 57, 0.08);
  border-color: rgba(140, 75, 57, 0.28);
  color: #8c4b39;
  user-select: none;
  touch-action: none;
}
.tea-hold.is-hot { background: rgba(184, 74, 44, 0.16); }
.tea-hold i {
  display: block;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #c46a3e;
  box-shadow: 0 0 0 0 rgba(196, 106, 62, 0.45);
  animation: fireDot 1.2s ease-out infinite;
}
@keyframes fireDot {
  to { box-shadow: 0 0 0 12px rgba(196, 106, 62, 0); }
}
.tea-actions { display: flex; gap: 8px; }

/* 候汤 */
.tea-temp { display: flex; align-items: baseline; gap: 12px; }
.tea-temp-value {
  margin: 0;
  font-family: var(--font-serif, serif);
  font-size: 38px;
  line-height: 1;
  color: #7e5c41;
}
.tea-temp-value span { margin-left: 4px; font-size: 12px; color: #9c8d76; }
.tea-temp-state {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.12em;
  color: #75664f;
}
.tea-gauge {
  position: relative;
  height: 8px;
  background: rgba(35, 36, 31, 0.08);
}
.tea-gauge-fill {
  position: absolute;
  left: 0; top: 0; bottom: 0;
  background: linear-gradient(90deg, #b8a98e, #c98a4a);
  transition: width 0.15s linear;
}
.tea-gauge-target {
  position: absolute;
  top: -2px; bottom: -2px;
  background: rgba(110, 135, 94, 0.35);
  border-left: 1px solid #6f8660;
  border-right: 1px solid #6f8660;
}
.tea-gauge-marker {
  position: absolute;
  top: -5px;
  width: 2px; height: 18px;
  background: #3c3327;
  transition: left 0.15s linear;
}
.tea-gauge-legend {
  position: relative;
  height: 14px;
  font-size: 9px;
  color: #9c8d76;
  letter-spacing: 0.06em;
  white-space: nowrap;
}
.tea-gauge-legend span {
  position: absolute;
  top: 2px;
  transform: translateX(-50%);
}
.tea-gauge-legend .is-start { left: 0; transform: none; }
.tea-gauge-legend .is-end { left: 100%; transform: translateX(-100%); }
.tea-gauge-legend .is-target { color: #4c6b4a; }
@media (max-width: 640px) {
  .tea-gauge-legend .is-end { display: none; }
}

/* 温器 */
.tea-warm-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 7px; }
.tea-warm-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border: 1px solid rgba(35, 36, 31, 0.1);
  background: rgba(255, 255, 255, 0.28);
  transition: 0.3s ease;
}
.tea-warm-list li.is-done { border-color: rgba(110, 135, 94, 0.45); background: rgba(110, 135, 94, 0.07); }
.tea-warm-index {
  width: 26px; height: 26px;
  display: grid; place-items: center;
  font-family: var(--font-serif, serif);
  font-size: 12px; color: #7e5c41;
  border: 1px solid rgba(126, 92, 65, 0.28);
  flex: none;
}
.tea-warm-list li div { flex: 1; min-width: 0; }
.tea-warm-list strong { display: block; font-size: 12px; font-weight: 500; color: #3c3327; }
.tea-warm-list small { display: block; margin-top: 2px; font-size: 10px; color: #938570; }
.tea-warm-list button {
  flex: none;
  padding: 6px 9px;
  font-size: 10px;
  letter-spacing: 0.1em;
  border: 1px solid rgba(35, 36, 31, 0.16);
  background: transparent;
  color: #5f5344;
  cursor: pointer;
}
.tea-warm-list button:hover:not(:disabled) { border-color: #96704f; color: #7e5c41; }
.tea-warm-list button:disabled { opacity: 0.45; cursor: default; }

/* 纳茶 */
.tea-grams { display: flex; align-items: baseline; justify-content: space-between; }
.tea-grams p {
  margin: 0;
  font-family: var(--font-serif, serif);
  font-size: 34px;
  line-height: 1;
  color: #7e5c41;
}
.tea-grams p span { margin-left: 3px; font-size: 11px; color: #9c8d76; }
.tea-grams-note { font-family: inherit !important; font-size: 10.5px !important; color: #938570 !important; }
.tea-grams-bar { position: relative; height: 7px; background: rgba(35, 36, 31, 0.08); }
.tea-grams-bar i { display: block; height: 100%; background: linear-gradient(90deg, #b9a58d, #7a8b61); transition: width 0.25s ease; }
.tea-grams-target {
  position: absolute;
  top: -3px; bottom: -3px;
  left: 58.3%;
  width: 1px;
  background: rgba(76, 107, 74, 0.7);
}
.tea-scale {
  position: relative;
  height: 14px;
  font-size: 9px;
  color: #9c8d76;
}
.tea-scale span {
  position: absolute;
  top: 1px;
  transform: translateX(-50%);
  white-space: nowrap;
}
.tea-scale .is-start { left: 0; transform: none; }
.tea-scale .is-end { left: 100%; transform: translateX(-100%); }

/* 润茶 */
.tea-steps { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.tea-steps li {
  display: flex; align-items: center; gap: 10px;
  padding: 10px;
  border: 1px solid rgba(35, 36, 31, 0.1);
  background: rgba(255, 255, 255, 0.28);
  transition: 0.3s ease;
}
.tea-steps li.is-done { border-color: rgba(110, 135, 94, 0.45); background: rgba(110, 135, 94, 0.07); }
.tea-step-no {
  width: 22px; height: 22px; flex: none;
  display: grid; place-items: center;
  font-size: 10px; color: #8d7f6c;
  border: 1px solid rgba(35, 36, 31, 0.14);
}
.tea-steps li div { flex: 1; min-width: 0; }
.tea-steps strong { display: block; font-size: 12px; font-weight: 500; color: #3c3327; }
.tea-steps small { display: block; margin-top: 2px; font-size: 10px; line-height: 1.6; color: #938570; }
.tea-steps button {
  flex: none; padding: 6px 9px; font-size: 10px;
  border: 1px solid rgba(35, 36, 31, 0.16);
  background: transparent; color: #5f5344; cursor: pointer;
}
.tea-steps button:hover:not(:disabled) { border-color: #96704f; color: #7e5c41; }
.tea-steps button:disabled { opacity: 0.4; cursor: default; }

/* 洒茶 */
.tea-pours { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.tea-pour-item { border: 1px solid rgba(35, 36, 31, 0.1); padding: 9px 10px; background: rgba(255, 255, 255, 0.25); }
.tea-pour-item span { display: block; font-size: 10px; color: #7c6d58; }
.tea-pour-item b { display: block; margin-top: 3px; font-family: var(--font-serif, serif); font-size: 18px; color: #7e5c41; font-weight: 500; }
.tea-pour-item i { display: block; height: 3px; margin-top: 6px; background: #c68643; transition: width 0.3s ease; }
.tea-pot-left { display: flex; align-items: baseline; gap: 6px; font-size: 10px; color: #938570; }
.tea-pot-left b { font-family: var(--font-serif, serif); font-size: 20px; color: #7e5c41; }

/* 奉茶 */
.tea-subtitle {
  font-size: 9.5px;
  letter-spacing: 0.18em;
  color: #8d7f6c;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--line);
}
.tea-order { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.tea-order button {
  text-align: left; padding: 9px;
  border: 1px solid rgba(35, 36, 31, 0.1);
  background: rgba(255, 255, 255, 0.25);
  cursor: pointer;
}
.tea-order button.is-picked { border-color: #96704f; background: rgba(150, 112, 79, 0.08); }
.tea-order strong { display: block; font-size: 11px; font-weight: 500; color: #3c3327; }
.tea-order small { display: block; margin-top: 3px; font-size: 9px; line-height: 1.6; color: #938570; }
.tea-flavours { display: flex; flex-wrap: wrap; gap: 6px; }
.tea-flavours button {
  padding: 7px 10px; font-size: 11px;
  border: 1px solid rgba(35, 36, 31, 0.14);
  background: transparent; color: #5f5344; cursor: pointer;
  transition: 0.25s ease;
}
.tea-flavours button.is-picked { background: #96704f; border-color: #96704f; color: #faf6ec; }

/* 结果 */
.tea-result { display: flex; flex-direction: column; gap: 10px; }
.tea-score {
  display: flex; align-items: baseline; gap: 7px;
  font-family: var(--font-serif, serif);
  color: #7e5c41;
}
.tea-score b { font-size: 64px; line-height: 1; font-weight: 500; }
.tea-score span { font-size: 12px; color: #9c8d76; }
.tea-tier {
  margin: 0;
  display: inline-block;
  align-self: flex-start;
  padding: 6px 10px;
  font-family: var(--font-serif, serif);
  font-size: 14px;
  letter-spacing: 0.14em;
  color: #9c4f43;
  border: 1px solid rgba(156, 79, 67, 0.35);
}
.tea-result-text { margin: 0; font-size: 11.5px; line-height: 1.9; color: #5d5347; }
.tea-records { list-style: none; margin: 2px 0 0; padding: 0; border-top: 1px solid var(--line); }
.tea-records li {
  display: flex; justify-content: space-between;
  padding: 7px 0;
  font-size: 10.5px;
  color: #7c6d58;
  border-bottom: 1px solid rgba(35, 36, 31, 0.06);
}
.tea-records i { font-style: normal; font-family: var(--font-serif, serif); font-size: 14px; color: #7e5c41; }
.tea-records small { font-size: 9px; color: #9c8d76; }
.tea-link {
  font-size: 10.5px;
  letter-spacing: 0.1em;
  color: #9c4f43;
  text-decoration: none;
  border-bottom: 1px solid rgba(156, 79, 67, 0.28);
  align-self: flex-start;
  padding-bottom: 2px;
}
.tea-link.muted { color: #7c6d58; border-bottom-color: rgba(35, 36, 31, 0.18); }

/* 提示语 */
.tea-message {
  margin: 0;
  padding: 9px 11px;
  font-size: 11px;
  line-height: 1.8;
  border-left: 2px solid #96704f;
  background: rgba(150, 112, 79, 0.06);
  color: #5d5347;
}
.tea-message.is-good { border-left-color: #6f8660; background: rgba(110, 135, 94, 0.08); color: #4e6045; }
.tea-message.is-warn { border-left-color: #a96048; background: rgba(169, 96, 72, 0.07); color: #8a4a38; }
</style>
