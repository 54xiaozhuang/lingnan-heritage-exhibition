import { coreExhibits } from './core'
import { newExhibits as batch2 } from './batch2'
import { newExhibits2 as batch3 } from './batch3'

// 46 件展品：旧藏 + 第二批 + 第三批
export const exhibits = [...coreExhibits, ...batch2, ...batch3]

// 浏览顺序：按展品数量与大众影响力排，不再沿用国家级名录的固定分类次序
// （名录分类本身是 Ⅰ—Ⅹ 十类，见「关于非遗」页的科普，不改）
export const categories = [
  '全部',
  '传统美术',
  '传统技艺',
  '传统戏剧',
  '传统舞蹈',
  '传统音乐',
  '传统体育、游艺与杂技',
  '曲艺',
  '民俗',
  '民间文学',
  '传统医药',
]

// 展览的基本信息，供首屏与页脚复用
export const exhibitionInfo = {
  title: '岭南非遗数字展',
  subtitle: '物以载道 · 技以传心',
  period: '2026.12 — 2027.03',
  edition: '第一回 · 岭南工巧',
  editionNote: '四十六件展品 · 十大门类 · 四区索引',
  count: exhibits.length,
}
