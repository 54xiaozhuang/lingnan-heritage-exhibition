/**
 * 广东省非遗地图 · 映射层
 *
 * 只做「展品 → 地市」与「地市 → 文化区」的归属映射，
 * 不改动 exhibits.js 的任何字段，也不参与时间轴模块。
 *
 * 地市 adcode、名称以阿里云 DataV.GeoAtlas 440000_full.json 为准，
 * 两者必须逐字一致，否则 geo 组件的区域无法匹配。
 */

export const ZONES = ['广府', '潮汕', '客家', '雷州']

export const ZONE_LABELS = {
  广府: '广府文化区',
  潮汕: '潮汕文化区',
  客家: '客家文化区',
  雷州: '雷州文化区',
}

/**
 * 21 个地级市
 * - cultureZone：主属文化区，用于筛选与列表分组
 * - cultureZoneSecondary：跨区地带（如汕尾、韶关、深圳），可为 null
 * - cities：别名数组，含简称与展品 region 字段中出现过的区县名
 */
export const cityMap = {
  440100: {
    adcode: 440100,
    name: '广州市',
    short: '广州',
    cultureZone: '广府',
    cultureZoneSecondary: null,
    cities: ['广州', '羊城', '增城', '荔湾', '番禺', '海珠'],
  },
  440200: {
    adcode: 440200,
    name: '韶关市',
    short: '韶关',
    cultureZone: '客家',
    cultureZoneSecondary: '广府',
    cities: ['韶关', '南雄', '珠玑巷'],
  },
  440300: {
    adcode: 440300,
    name: '深圳市',
    short: '深圳',
    cultureZone: '广府',
    cultureZoneSecondary: '客家',
    cities: ['深圳', '鹏城', '龙岗'],
  },
  440400: {
    adcode: 440400,
    name: '珠海市',
    short: '珠海',
    cultureZone: '广府',
    cultureZoneSecondary: null,
    cities: ['珠海', '香洲'],
  },
  440500: {
    adcode: 440500,
    name: '汕头市',
    short: '汕头',
    cultureZone: '潮汕',
    cultureZoneSecondary: null,
    cities: ['汕头', '潮阳', '澄海'],
  },
  440600: {
    adcode: 440600,
    name: '佛山市',
    short: '佛山',
    cultureZone: '广府',
    cultureZoneSecondary: null,
    cities: ['佛山', '顺德', '禅城', '南海'],
  },
  440700: {
    adcode: 440700,
    name: '江门市',
    short: '江门',
    cultureZone: '广府',
    cultureZoneSecondary: null,
    cities: ['江门', '新会', '台山', '开平'],
  },
  440800: {
    adcode: 440800,
    name: '湛江市',
    short: '湛江',
    cultureZone: '雷州',
    cultureZoneSecondary: '广府',
    cities: ['湛江', '雷州', '遂溪', '徐闻'],
  },
  440900: {
    adcode: 440900,
    name: '茂名市',
    short: '茂名',
    cultureZone: '广府',
    cultureZoneSecondary: null,
    cities: ['茂名', '电白', '高州'],
  },
  441200: {
    adcode: 441200,
    name: '肇庆市',
    short: '肇庆',
    cultureZone: '广府',
    cultureZoneSecondary: null,
    cities: ['肇庆', '端州', '端溪'],
  },
  441300: {
    adcode: 441300,
    name: '惠州市',
    short: '惠州',
    cultureZone: '客家',
    cultureZoneSecondary: '广府',
    cities: ['惠州', '惠东', '博罗'],
  },
  441400: {
    adcode: 441400,
    name: '梅州市',
    short: '梅州',
    cultureZone: '客家',
    cultureZoneSecondary: null,
    cities: ['梅州', '梅县', '大埔', '兴宁'],
  },
  441500: {
    adcode: 441500,
    name: '汕尾市',
    short: '汕尾',
    cultureZone: '潮汕',
    cultureZoneSecondary: '客家',
    cities: ['汕尾', '海丰', '陆丰', '陆河'],
  },
  441600: {
    adcode: 441600,
    name: '河源市',
    short: '河源',
    cultureZone: '客家',
    cultureZoneSecondary: null,
    cities: ['河源', '龙川', '紫金'],
  },
  441700: {
    adcode: 441700,
    name: '阳江市',
    short: '阳江',
    cultureZone: '广府',
    cultureZoneSecondary: null,
    cities: ['阳江', '江城', '阳春'],
  },
  441800: {
    adcode: 441800,
    name: '清远市',
    short: '清远',
    cultureZone: '广府',
    cultureZoneSecondary: '客家',
    cities: ['清远', '连州', '英德'],
  },
  441900: {
    adcode: 441900,
    name: '东莞市',
    short: '东莞',
    cultureZone: '广府',
    cultureZoneSecondary: null,
    cities: ['东莞', '莞城'],
  },
  442000: {
    adcode: 442000,
    name: '中山市',
    short: '中山',
    cultureZone: '广府',
    cultureZoneSecondary: null,
    cities: ['中山', '香山'],
  },
  445100: {
    adcode: 445100,
    name: '潮州市',
    short: '潮州',
    cultureZone: '潮汕',
    cultureZoneSecondary: null,
    cities: ['潮州', '潮安', '枫溪', '浮洋'],
  },
  445200: {
    adcode: 445200,
    name: '揭阳市',
    short: '揭阳',
    cultureZone: '潮汕',
    cultureZoneSecondary: null,
    cities: ['揭阳', '普宁'],
  },
  445300: {
    adcode: 445300,
    name: '云浮市',
    short: '云浮',
    cultureZone: '广府',
    cultureZoneSecondary: '客家',
    cities: ['云浮', '罗定', '新兴'],
  },
}

/** 按 adcode 升序的 21 个地市，供遍历与列表使用 */
export const cityList = Object.values(cityMap).sort((a, b) => a.adcode - b.adcode)

/**
 * 46 件展品的申报地归属
 * primary 为申报主市，secondary 为同一项目的其他申报地市（地图上以空心点提示）
 * 「潮汕」「珠三角」「港澳」一类区域泛称不落具体地市，避免生成伪副市
 */
export const exhibitCity = {
  yuexiu: { primary: 440100, secondary: [445100] },
  guangcai: { primary: 440100, secondary: [] },
  'chaozhou-mudiao': { primary: 445100, secondary: [] },
  'foshan-jianzhi': { primary: 440600, secondary: [] },
  duanyan: { primary: 441200, secondary: [] },
  huishu: { primary: 440100, secondary: [] },
  xiangyunsha: { primary: 440600, secondary: [] },
  lvandiao: { primary: 440100, secondary: [] },
  'chaozhou-tea': { primary: 445100, secondary: [] },
  'xinhui-kuiyi': { primary: 440700, secondary: [] },
  'leizhou-shigou': { primary: 440800, secondary: [] },
  'yangjiang-lacquer': { primary: 441700, secondary: [] },
  'fengxi-tonghua': { primary: 445100, secondary: [] },
  xingshi: { primary: 440600, secondary: [440100, 440800] },
  yueju: { primary: 440100, secondary: [440600] },
  'chaozhou-qianci': { primary: 445100, secondary: [] },
  'foshan-nianhua': { primary: 440600, secondary: [] },
  'dawu-nisu': { primary: 445100, secondary: [] },
  'guangzhou-yudiao': { primary: 440100, secondary: [] },
  'guangshi-jiaju': { primary: 440100, secondary: [] },
  qianjiaodeng: { primary: 441900, secondary: [] },
  yingge: { primary: 445200, secondary: [] },
  'xinhui-chenpi': { primary: 440700, secondary: [] },
  'chaozhou-chousha': { primary: 445100, secondary: [] },
  'guangdong-music': { primary: 440100, secondary: [440700] },
  'chaozhou-music': { primary: 445100, secondary: [440500] },
  'meizhou-shange': { primary: 441400, secondary: [] },
  yuequ: { primary: 440100, secondary: [440600] },
  muyuge: { primary: 441900, secondary: [] },
  'longzhou-shouchang': { primary: 440600, secondary: [] },
  yongchun: { primary: 440600, secondary: [] },
  cailifo: { primary: 440700, secondary: [] },
  sailongzhou: { primary: 441900, secondary: [] },
  'zhuji-xiang': { primary: 440200, secondary: [] },
  'wuyang-chuanshuo': { primary: 440100, secondary: [] },
  'leizhou-ge': { primary: 440800, secondary: [] },
  'shatoujiao-yudeng': { primary: 440300, secondary: [] },
  'doumen-hunjia': { primary: 440400, secondary: [] },
  chaoju: { primary: 440500, secondary: [445100] },
  'gaozhou-muou': { primary: 440900, secondary: [] },
  'huidong-yuge': { primary: 441300, secondary: [] },
  zhengzixi: { primary: 441500, secondary: [] },
  'huachao-xi': { primary: 441600, secondary: [] },
  shuagedang: { primary: 441800, secondary: [] },
  zuilong: { primary: 442000, secondary: [] },
  'luoding-yufu': { primary: 445300, secondary: [] },
}

/** 国家级 / 省级判定，只读 level 字段的前缀，不改原值 */
export const levelOf = (exhibit) => (exhibit.level.startsWith('国家级') ? '国家级' : '省级')

/** 地市所属文化区（主属 + 副属） */
export const zonesOfCity = (adcode) => {
  const city = cityMap[adcode]
  if (!city) return []
  return [city.cultureZone, city.cultureZoneSecondary].filter(Boolean)
}

/** 展品涉及的申报地市（主市在前） */
export const citiesOfExhibit = (slug) => {
  const link = exhibitCity[slug]
  if (!link) return []
  return [link.primary, ...(link.secondary || [])]
}

/** 展品的申报主市 */
export const primaryCityOf = (slug) => exhibitCity[slug]?.primary ?? null

/** 展品涉及的文化区集合（去重） */
export const zonesOfExhibit = (slug) => {
  const zones = new Set()
  citiesOfExhibit(slug).forEach((adcode) => zonesOfCity(adcode).forEach((z) => zones.add(z)))
  return [...zones]
}

/** 由市名（如「广州市」）反查 adcode，供 geo 点击事件使用 */
export const adcodeByName = (name) => {
  const hit = cityList.find((city) => city.name === name)
  return hit ? hit.adcode : null
}

/**
 * 三重筛选判定
 * @param {Object} exhibit 展品对象
 * @param {{category: string, zone: string, level: string}} filters 值为「全部」时表示不限
 */
export const matchExhibit = (exhibit, filters) => {
  if (filters.category !== '全部' && exhibit.category !== filters.category) return false
  if (filters.level !== '全部' && levelOf(exhibit) !== filters.level) return false
  if (filters.zone !== '全部' && !zonesOfExhibit(exhibit.slug).includes(filters.zone)) return false
  return true
}

/**
 * 按市统计筛选后的项目
 * 返回 { [adcode]: { adcode, primary: [slug], secondary: [{ slug, from }] } }
 */
export const buildCityStats = (exhibits) => {
  const stats = {}
  cityList.forEach((city) => {
    stats[city.adcode] = { adcode: city.adcode, primary: [], secondary: [] }
  })

  exhibits.forEach((exhibit) => {
    const link = exhibitCity[exhibit.slug]
    if (!link) return
    if (stats[link.primary]) stats[link.primary].primary.push(exhibit.slug)
    ;(link.secondary || []).forEach((adcode) => {
      if (stats[adcode]) stats[adcode].secondary.push({ slug: exhibit.slug, from: link.primary })
    })
  })

  return stats
}

/** 某市在当前筛选下的项目总数（主市 + 副市） */
export const totalOfCity = (cityStat) =>
  cityStat ? cityStat.primary.length + cityStat.secondary.length : 0
