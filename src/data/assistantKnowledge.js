import { categories, exhibits } from '@/data/exhibits'

const categoryNames = categories.filter((item) => item !== '全部')

// 游客问答的本地知识库：只围绕展馆展品，不连接网络，也不调用大模型
export const ASSISTANT_FALLBACK =
  '抱歉，这个问题不在本展馆的介绍范围内，您可以咨询展馆内的其他展品相关问题。'

export const ASSISTANT_INTRO =
  '可以问我粤绣、枫溪通花瓷、醒狮，或展馆里的其他手工艺。'

export const ASSISTANT_WELCOME = `你好，我是小粤，展馆的数字讲解员。${ASSISTANT_INTRO}`

export const ASSISTANT_IDENTITY =
  '我是小粤，展馆的数字讲解员。我只回答本展馆展品相关的问题，比如粤绣、枫溪通花瓷、醒狮和广东其他传统手工艺。'

export const ASSISTANT_THANKS = '不客气，祝你观展愉快。'

export const ASSISTANT_ASK_WHICH = '您想先了解哪一件？'

export const suggestedQuestions = [
  '粤绣为什么被称为四大名绣？',
  '枫溪通花瓷特别在哪里？',
  '醒狮表演有哪些讲究？',
  '展馆里还有哪些手工艺？',
]

const entries = [
  {
    id: 'yuexiu',
    no: '01',
    aliases: ['粤绣', '广绣', '潮绣', '刺绣'],
    keywords: ['四大名绣', '针法', '钉金', '花鸟', '孔雀', '梁秀玲'],
    intro:
      '粤绣是广东的代表性刺绣，分广绣和潮绣，以花鸟、人物和岭南风物见长，与苏绣、湘绣、蜀绣并称中国四大名绣。',
    craft:
      '粤绣是广绣、潮绣的合称，与苏绣、湘绣、蜀绣并称四大名绣。广绣常用直针、续针、钉金等针法，丝线可以劈得很细，用来表现羽毛和花瓣；潮绣则常用钉金、垫高绣，让纹样更有立体感。',
    origin:
      '粤绣在唐代已有记载，明清随广州通商而兴盛，2006 年列入第一批国家级非遗名录。',
  },
  {
    id: 'guangcai',
    no: '02',
    aliases: ['广彩', '广彩瓷', '织金彩瓷', '广州彩瓷'],
    keywords: ['外销瓷', '描金', '瓷碗', '十三行'],
    intro:
      '广彩是广州的织金彩瓷，在白瓷上描金敷彩，再入炉低温烤花，颜色明亮、金彩突出。',
    craft:
      '先在白瓷胎上描线，再填彩、描金，最后入炉烤烧；纹样常见岭南花果、人物故事和西洋题材。',
    origin:
      '广彩清康熙年间在广州创烧，随十三行外销而兴盛，2008 年列入第二批国家级非遗名录。',
  },
  {
    id: 'chaozhou-mudiao',
    no: '03',
    aliases: ['潮州木雕', '金漆木雕', '木雕'],
    keywords: ['镂通雕', '祠堂', '花板', '贴金'],
    intro:
      '潮州木雕多在樟木上凿刻，再髹漆贴金，常见于祠堂、庙宇的梁架、神龛和屏风。',
    craft:
      '艺人用凿坯、细刻、镂通等刀法做出多层空间，人物、亭台和花鸟可以前后叠映，最后贴金上漆。',
    origin:
      '潮州木雕始于唐宋，明清随宗族祠堂和庙宇兴建而兴盛，2006 年列入第一批国家级非遗名录。',
  },
  {
    id: 'foshan-jianzhi',
    no: '04',
    aliases: ['佛山剪纸', '剪纸', '铜凿剪纸'],
    keywords: ['铜凿', '刻刀', '门钱', '衬色'],
    intro:
      '佛山剪纸以刻代剪，常见纯色、衬料、写料和铜凿几类，铜凿剪纸会在铜箔上凿出细密纹点。',
    craft:
      '艺人把纸叠起来用刻刀雕刻，一次可刻二三十张；铜凿作品再衬上色纸，金光和色块相互映衬。',
    origin:
      '佛山剪纸由中原剪纸和本地民俗融合而成，清代门钱、符疏等行业兴盛，2006 年列入第一批国家级非遗名录。',
  },
  {
    id: 'duanyan',
    no: '05',
    aliases: ['端砚', '端溪砚', '砚台'],
    keywords: ['老坑', '石眼', '文房', '肇庆'],
    intro:
      '端砚产于肇庆端溪，石质温润，贮水不涸、发墨细滑，是中国四大名砚之一。',
    craft:
      '采石后要经过制璞、雕刻、打磨、配盒等工序；匠人会顺着石眼的天然纹理构图，让石品和雕工互相成全。',
    origin:
      '端砚唐初已开采，老坑、坑仔岩、麻子坑等坑口最出名，2006 年列入第一批国家级非遗名录。',
  },
  {
    id: 'huishu',
    no: '06',
    aliases: ['灰塑', '广州灰塑'],
    keywords: ['屋脊', '祠堂', '陈家祠', '祖庙'],
    intro:
      '灰塑是岭南建筑屋脊和墙面上的立体装饰，用石灰、稻草、纸筋等塑出人物、瑞兽和花草。',
    craft:
      '灰料要经过发酵，艺人再批底、塑形、着色、描金；它能适应岭南湿热多雨的气候，常和陶塑、彩绘一起装饰祠堂庙宇。',
    origin:
      '灰塑明清时期随岭南祠堂、庙宇和民居营造而兴盛，广州陈家祠、佛山祖庙的屋脊灰塑很有代表性，2008 年列入第二批国家级非遗名录。',
  },
  {
    id: 'xiangyunsha',
    no: '07',
    aliases: ['香云纱', '莨绸', '拷纱'],
    keywords: ['薯莨', '晒莨', '河泥', '顺德'],
    intro:
      '香云纱又叫莨绸，是用薯莨汁和珠三角河泥染整的桑蚕丝面料，正面棕红、背面乌黑，穿起来清爽挺括。',
    craft:
      '白绸要反复浸薯莨汁、覆河泥、摊晒，传统上有“三洗九煮十八晒”的说法，靠阳光、河泥和手感完成。',
    origin:
      '香云纱明代已见于顺德，20 世纪远销南洋，2008 年列入第二批国家级非遗名录。',
  },
  {
    id: 'lvandiao',
    no: '08',
    aliases: ['榄雕', '广州榄雕', '核雕'],
    keywords: ['乌榄', '核舟', '增城', '微雕'],
    intro:
      '广州榄雕是在乌榄核上做微雕，方寸之间可以刻出人物、楼船和窗棂。',
    craft:
      '艺人选核、磨光、描样，再用凿、刻、镂、磨等刀法细刻；核小，下刀要稳，讲究“核不盈寸，景藏千里”。',
    origin:
      '广州榄雕宋代已有记载，明清兴盛，增城榄雕尤其有名，2008 年列入第二批国家级非遗名录。',
  },
  {
    id: 'chaozhou-tea',
    no: '09',
    aliases: ['潮州工夫茶', '潮州工夫茶艺', '工夫茶', '功夫茶'],
    keywords: ['凤凰单丛', '关公巡城', '韩信点兵', '茶艺'],
    intro:
      '潮州工夫茶是把日常饮茶做成一套讲究火候、次序和礼节的习俗，常见小壶小杯、一壶三杯。',
    craft:
      '多选用凤凰单丛等乌龙茶，冲泡有高冲低斟、刮沫淋盖、关公巡城、韩信点兵等手法，分三口细啜。',
    origin:
      '潮州工夫茶宋代有载、清代成俗，随潮人传播到东南亚；2022 年作为“中国传统制茶技艺及其相关习俗”的组成部分列入人类非遗代表作名录。',
  },
  {
    id: 'xinhui-kuiyi',
    no: '10',
    aliases: ['新会葵艺', '葵艺', '葵扇', '火画扇'],
    keywords: ['蒲葵', '葵乡', '烙画', '新会'],
    intro:
      '新会葵艺以蒲葵叶为材料，做成葵扇、火画扇等日用品和工艺品，新会有“葵乡”之称。',
    craft:
      '从采葵到成扇要经过剪、晒、焙、削、漂染、合、编织等近二十道工序；火画扇用烧红的铁笔在葵叶上烙出山水花鸟。',
    origin:
      '新会种葵和葵艺加工东晋已有记载，清代葵扇行销各地，2008 年列入第二批国家级非遗名录。',
  },
  {
    id: 'leizhou-shigou',
    no: '11',
    aliases: ['雷州石狗', '石狗', '雷州石雕'],
    keywords: ['南方兵马俑', '狗图腾', '玄武岩', '雷州'],
    intro:
      '雷州石狗是雷州半岛村口、路口常见的石雕守护像，造型夸张质朴，被称为“南方兵马俑”。',
    craft:
      '多用本地玄武岩，以圆雕、浮雕、透雕和线刻结合成形；石狗或龇牙或含笑，常系铃铛、捧绣球。',
    origin:
      '雷州石狗源于古骆越崇狗习俗，后来与雷神信仰、守护神崇拜融合，2008 年列入第二批国家级非遗名录。',
  },
  {
    id: 'yangjiang-lacquer',
    no: '12',
    aliases: ['阳江漆器', '漆器', '漆皮箱', '皮胎漆箱'],
    keywords: ['阳江三宝', '腰果漆', '描金', '阳江'],
    intro:
      '阳江漆器以皮胎漆箱为代表，轻而坚固、防潮耐热，再用金漆描绘龙凤、花鸟等纹样。',
    craft:
      '要经过裱胎、灰胎、髹漆、打磨、描金、镶嵌等数十道工序，层层髹涂后再打磨，器物才有沉厚光泽。',
    origin:
      '阳江漆器明末清初已有作坊，清末民初远销东南亚和欧美，2011 年列入第三批国家级非遗名录。',
  },
  {
    id: 'fengxi-tonghua',
    no: '13',
    aliases: ['枫溪通花瓷', '枫溪', '通花瓷', '通花瓶', '潮州通花瓷'],
    keywords: ['镂空', '瓷花', '瓷花篮', '王龙才', '潮州瓷'],
    intro:
      '枫溪通花瓷是潮州枫溪瓷中的代表，特点是胎体镂空、通花通透，还会贴上手工捏塑的瓷花。',
    craft:
      '艺人先在瓷坯上雕镂出细密图案，再用瓷土捏塑花朵贴上去，入窑高温烧成；镂空后胎体容易变形，对刀工和火候要求很高。',
    origin:
      '枫溪制瓷可追溯到宋代，枫溪瓷烧制技艺 2008 年列入第二批国家级非遗名录；通花瓷是其中很有辨识度的一支。',
  },
  {
    id: 'xingshi',
    no: '14',
    aliases: ['醒狮', '广东醒狮', '南狮', '舞狮', '狮舞'],
    keywords: ['采青', '梅花桩', '狮头', '锣鼓', '大头佛', '南海'],
    intro:
      '广东醒狮属于南狮，融武术、舞蹈和锣鼓音乐于一体，常在年节和喜庆场合表演。',
    craft:
      '表演由两人合作舞一头狮子，一人舞狮头、一人舞狮尾，配合鼓、锣、钹；常见动作有睁眼、洗须、采青、踩梅花桩等。',
    origin:
      '醒狮明代在广东出现，佛山南海是重要发源地之一，后流传到广州、湛江遂溪及海外华人社区；2006 年列入第一批国家级非遗名录。',
  },
]

// 新增展品若未在上面的手工条目里，自动用展品数据补一条，保证每件展品都能被问
const AUTO_ENTRIES = exhibits
  .filter((item) => !entries.some((entry) => entry.id === item.slug))
  .map((item) => ({
    id: item.slug,
    no: item.no,
    aliases: [item.name, ...String(item.alias).split(/[·／/]/).map((s) => s.trim()), ...item.keywords],
    keywords: [item.category, item.region, ...item.keywords],
    intro: item.intro,
    craft: item.craft,
    origin: item.origin,
  }))

const collectionEntry = {
  id: 'collection',
  aliases: ['展品', '展馆', '展览', '藏品', '有什么', '有哪些', '推荐', '看什么'],
  keywords: ['参观', '几件', '全部', '展区'],
  intro: `展馆现在有 ${exhibits.length} 件（项）展品：${exhibits.map((item) => item.name).join('、')}。您可以按${categoryNames.join('、')}${categoryNames.length}类慢慢看。`,
}

const otherCraftsEntry = {
  id: 'other-crafts',
  aliases: ['其他手工艺', '广东手工艺', '传统手工艺', '还有什么', '还有哪些', '其他展品'],
  keywords: ['岭南手工艺', '民间工艺', '手艺'],
  intro: `除了粤绣、枫溪通花瓷和醒狮，展馆还有${exhibits
    .filter((item) => !['粤绣', '枫溪通花瓷', '醒狮'].includes(item.name))
    .map((item) => item.name)
    .join('、')}。它们分属${categoryNames.join('、')}，既有手上功夫，也有台上声腔。`,
}

const allEntries = [...entries, ...AUTO_ENTRIES, collectionEntry, otherCraftsEntry]

const OFF_TOPIC =
  /(门票|预约|开放时间|营业时间|地址|怎么去|路线|地铁|公交|停车|票价|价格|多少钱|购买|售卖|纪念品店|餐厅|美食|酒店|住宿|天气|温度|航班|火车|洗手间|厕所|wifi|电话|联系方式|招聘|志愿者|讲解预约|活动报名)/i

const OTHER_DOMAIN =
  /(编程|代码|作业|数学|翻译|股票|基金|游戏|电影|明星|新闻|政治|旅游攻略|写诗|写论文)/i

const GREETING = /^(你好|您好|hi|hello|在吗|有人吗)$/i
const THANKS = /^(谢谢|多谢|感谢|好的谢谢|辛苦了)$/i
const IDENTITY = /(你是谁|你叫什么|你能做什么|怎么使用|使用说明)/

const normalize = (text) =>
  text
    .toLowerCase()
    .replace(/[，。！？、；：“”‘’（）()【】《》\s,.!?;:'"…—\-]/g, '')
    .trim()

const scoreEntry = (query, entry) => {
  let score = 0
  for (const alias of entry.aliases || []) {
    const key = normalize(alias)
    if (!key) continue
    if (query === key) score += 12
    else if (query.includes(key)) score += key.length >= 3 ? 7 : 5
  }
  for (const keyword of entry.keywords || []) {
    const key = normalize(keyword)
    if (key && query.includes(key)) score += 3
  }
  return score
}

// 语音片段键：条目字段不存在时退回该条目的 intro，保证每段都有音频
const speechOfEntry = (entry, field) => [
  entry[field] ? `entry-${entry.id}-${field}` : `entry-${entry.id}-intro`,
]

const pickAnswer = (entry, query) => {
  if (entry.id === 'collection' || entry.id === 'other-crafts') {
    return { text: entry.intro, speech: speechOfEntry(entry, 'intro') }
  }

  if (/(第几件|几号|哪个展区|展品展区|在展馆的哪里)/.test(query)) {
    return {
      text: `${entry.intro} 它在展品展区第 ${entry.no} 件。`,
      speech: [...speechOfEntry(entry, 'intro'), `no-${entry.no}`],
    }
  }
  if (/(工艺|做法|制作|怎么做|怎么舞|如何|技法|工序|材料|特点|特别|为什么|厉害|难度|讲究|动作|套路|表演)/.test(query)) {
    return { text: entry.craft || entry.intro, speech: speechOfEntry(entry, 'craft') }
  }
  if (/(来源|历史|起源|哪里|哪一年|什么时候|背景|非遗|名录|年代|谁|佛山|南海|遂溪|潮州|广州|肇庆|顺德|新会|雷州|阳江)/.test(query)) {
    return { text: entry.origin || entry.intro, speech: speechOfEntry(entry, 'origin') }
  }
  return { text: entry.intro, speech: speechOfEntry(entry, 'intro') }
}

export const answerQuestion = (raw) => {
  const query = normalize(raw || '')

  if (!query) {
    return { text: ASSISTANT_FALLBACK, isFallback: true, id: 'fallback', speech: ['fixed-fallback'] }
  }
  if (OFF_TOPIC.test(query) || OTHER_DOMAIN.test(query)) {
    return { text: ASSISTANT_FALLBACK, isFallback: true, id: 'fallback', speech: ['fixed-fallback'] }
  }
  if (GREETING.test(query)) {
    return {
      text: ASSISTANT_WELCOME,
      isFallback: false,
      id: 'greeting',
      speech: ['fixed-welcome'],
    }
  }
  if (THANKS.test(query)) {
    return {
      text: ASSISTANT_THANKS,
      isFallback: false,
      id: 'thanks',
      speech: ['fixed-thanks'],
    }
  }
  if (IDENTITY.test(query)) {
    return {
      text: ASSISTANT_IDENTITY,
      isFallback: false,
      id: 'identity',
      speech: ['fixed-identity'],
    }
  }

  const ranked = allEntries
    .map((entry) => ({ entry, score: scoreEntry(query, entry) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)

  const genericIds = ['collection', 'other-crafts']
  let best = ranked[0]
  if (!best || best.score < 5) {
    return { text: ASSISTANT_FALLBACK, isFallback: true, id: 'fallback', speech: ['fixed-fallback'] }
  }

  // 具体展品优先于“有哪些/展馆”这类泛问，避免“醒狮有哪些讲究”被总览截走
  const specific = ranked.find(
    (item) => !genericIds.includes(item.entry.id) && item.score >= 5
  )
  if (genericIds.includes(best.entry.id) && specific) best = specific

  // 一次问了两个展品时，先各给一句简介，避免只答其中一个
  const second = ranked.find(
    (item) =>
      item.entry.id !== best.entry.id &&
      item.score >= best.score - 1 &&
      !genericIds.includes(item.entry.id)
  )
  if (second && !genericIds.includes(best.entry.id)) {
    // 两件对比拆成「A 简介 + B 简介 + 固定问句」，三段音频顺序播放
    return {
      text: `${best.entry.intro} ${second.entry.intro} ${ASSISTANT_ASK_WHICH}`,
      isFallback: false,
      id: `${best.entry.id}+${second.entry.id}`,
      speech: [
        `entry-${best.entry.id}-intro`,
        `entry-${second.entry.id}-intro`,
        'fixed-ask',
      ],
    }
  }

  const picked = pickAnswer(best.entry, query)
  return {
    text: picked.text,
    isFallback: false,
    id: best.entry.id,
    speech: picked.speech,
  }
}

/**
 * 语音清单：key -> 朗读文本
 * 由 tools/make_assistant_audio.py 逐条生成 mp3，播放时按 answerQuestion 返回的 speech 顺序拼接
 */
export const ASSISTANT_SPEECH = (() => {
  const list = new Map()
  const add = (key, text) => {
    if (text && !list.has(key)) list.set(key, text)
  }

  allEntries.forEach((entry) => {
    add(`entry-${entry.id}-intro`, entry.intro)
    if (entry.craft) add(`entry-${entry.id}-craft`, entry.craft)
    if (entry.origin) add(`entry-${entry.id}-origin`, entry.origin)
    if (entry.no) add(`no-${entry.no}`, `它在展品展区第 ${entry.no} 件。`)
  })

  add('fixed-welcome', ASSISTANT_WELCOME)
  add('fixed-identity', ASSISTANT_IDENTITY)
  add('fixed-thanks', ASSISTANT_THANKS)
  add('fixed-fallback', ASSISTANT_FALLBACK)
  add('fixed-ask', ASSISTANT_ASK_WHICH)

  return Object.fromEntries(list)
})()
