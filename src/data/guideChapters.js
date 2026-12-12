// 数字人讲解的章节数据：讲解稿与音频一一对应，内容只围绕本展展品。
export const guideChapters = [
  {
    id: 'overview',
    no: '01',
    kicker: '开篇 · 总览',
    title: '先认识这座展馆',
    summary: '从四十六件展品出发，看见岭南手艺人的日常。',
    audio: '/audio/guide-01.mp3',
    duration: '00:16',
    durationSeconds: 16,
    text:
      '你好，我是岭南非遗数字展的小讲解员小粤。接下来，我会用几分钟，带你认识粤绣、枫溪通花瓷和醒狮，也看看岭南手艺人如何把日常做成器物。',
    related: ['yuexiu', 'fengxi-tonghua', 'xingshi'],
  },
  {
    id: 'yuexiu',
    no: '02',
    kicker: '刺绣 · 粤绣',
    title: '一针一线，绣出花鸟的光泽',
    summary: '广绣与潮绣，两种针脚里的岭南。',
    audio: '/audio/guide-02.mp3',
    duration: '00:22',
    durationSeconds: 22,
    text:
      '先看粤绣。粤绣是广绣和潮绣的合称，与苏绣、湘绣、蜀绣并称中国四大名绣。广绣常用直针、续针和钉金，丝线劈得很细，花鸟羽毛才有光泽；潮绣则用钉金、垫高绣，让纹样立起来。',
    related: ['yuexiu'],
  },
  {
    id: 'tonghua',
    no: '03',
    kicker: '陶瓷 · 枫溪通花瓷',
    title: '镂空胎体，贴上手工瓷花',
    summary: '刀工与火候，让瓷胎“透”而不塌。',
    audio: '/audio/guide-03.mp3',
    duration: '00:15',
    durationSeconds: 15,
    text:
      '再看枫溪通花瓷。它在瓷坯上雕出细密镂空，再贴上手捏的瓷花，入窑高温烧成。镂空之后胎体容易变形，所以刀工和火候都要很稳。',
    related: ['fengxi-tonghua'],
  },
  {
    id: 'xingshi',
    no: '04',
    kicker: '舞狮 · 广东醒狮',
    title: '两人一狮，锣鼓里的年节',
    summary: '不只是舞蹈，也是功夫与祈福。',
    audio: '/audio/guide-04.mp3',
    duration: '00:33',
    durationSeconds: 33,
    text:
      '最后是广东醒狮。醒狮属于南狮，两人合作，一人舞狮头，一人舞狮尾，配合锣鼓完成睁眼、洗须、采青和踩梅花桩。它不只是舞蹈，也带着武术和年节祈福的意味。展馆里还有广彩、潮州木雕、佛山剪纸、端砚、香云纱、榄雕、工夫茶、葵艺、雷州石狗和阳江漆器，你可以慢慢看。',
    related: ['xingshi'],
  },
]

export const guideTotalLabel = '04 节 · 约 01:26'
