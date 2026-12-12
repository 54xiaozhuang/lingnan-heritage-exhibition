/** TailwindCSS 配置：新中式低饱和色板与字体层级 */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // 赭石：低饱和暖棕，用于强调、印章与按钮
        zheshi: {
          50: '#F6EFE6',
          100: '#EADBC8',
          200: '#D9C0A3',
          300: '#C2A17B',
          400: '#A98263',
          500: '#96704F', // 主色
          600: '#7E5C41',
          700: '#654A36',
          800: '#4C382A',
          900: '#36281F',
        },
        // 黛青：深蓝绿灰，用于深色背景与标题
        daiqing: {
          50: '#EEF1EF',
          100: '#DCE2DF',
          200: '#BFC9C5',
          300: '#99A7A3',
          400: '#72837F',
          500: '#556661',
          600: '#43514E',
          700: '#36403E',
          800: '#272F2D',
          900: '#1B211F',
          950: '#131816',
        },
        // 米白与浅灰：页面底色层次
        miwhite: {
          50: '#FBF9F4',
          100: '#F6F2E9',
          200: '#EFE9DC',
          300: '#E4DCCB',
          400: '#D2C8B6',
        },
        ink: {
          500: '#6E6B61', // 次级正文
          700: '#45443D',
          800: '#33332D',
          900: '#23241F', // 主正文
        },
        // 朱砂：只用于印章、编号与当前状态，全站克制使用
        zhusha: {
          50: '#FBF1ED',
          100: '#F3DDD5',
          200: '#E6BBAE',
          300: '#D0917F',
          400: '#BA6C58',
          500: '#A64B38', // 主印色
          600: '#8C3C2C',
          700: '#6F2F24',
          800: '#52231B',
        },
        // 描金：细线、纹样与分隔
        gold: {
          200: '#E3D2B0',
          300: '#D2B98A',
          400: '#C0A06B',
          500: '#B08D57',
        },
        // 中国红：仿中国非物质文化遗产网的导航下划线、表头与徽标
        ihred: {
          50: '#FDF3F2',
          100: '#FADDD9',
          200: '#F0B4AD',
          400: '#D9484A',
          500: '#C8161D',
          600: '#A81418',
          700: '#8E1B1B',
          800: '#6E1515',
        },
        // 清单页右侧竖排面板的深蓝
        ihblue: {
          700: '#33475F',
          800: '#2B3E55',
          900: '#1F2D40',
        },
        // 辅助丝线色（小游戏）
        silk: {
          lotus: '#B08D8B',
          jiang: '#8E4F45',
          indigo: '#41565C',
          gold: '#AD8B55',
        },
      },
      fontFamily: {
        // 标题：思源宋体
        serif: ['"Noto Serif SC"', '"Source Han Serif SC"', '"Songti SC"', 'SimSun', 'serif'],
        // 正文：思源黑体
        sans: ['"Noto Sans SC"', '"Source Han Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', 'sans-serif'],
      },
      letterSpacing: {
        museum: '0.18em',
        widecn: '0.08em',
      },
      boxShadow: {
        // 展柜柔光
        case: '0 24px 60px -30px rgba(27, 33, 31, 0.45)',
        lift: '0 18px 40px -24px rgba(27, 33, 31, 0.35)',
        // 卡片：贴地一层极淡的边 + 远一点的柔光
        card: '0 1px 1px rgba(35, 36, 31, 0.04), 0 16px 34px -24px rgba(27, 33, 31, 0.4)',
        // 装裱画框：外框一线 + 落在台面上的影子
        frame: '0 0 0 1px rgba(76, 56, 42, 0.26), 0 26px 60px -34px rgba(27, 33, 31, 0.55)',
      },
      maxWidth: {
        museum: '1240px',
      },
      transitionTimingFunction: {
        soft: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        breathe: {
          '0%, 100%': { opacity: '0.35' },
          '50%': { opacity: '0.75' },
        },
      },
      animation: {
        rise: 'rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both',
        breathe: 'breathe 4.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
