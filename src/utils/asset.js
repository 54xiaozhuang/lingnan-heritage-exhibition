// 静态图片路径：统一拼接 BASE_URL，避免在各数据文件里重复定义
export const asset = (name) => `${import.meta.env.BASE_URL}images/${name}`
