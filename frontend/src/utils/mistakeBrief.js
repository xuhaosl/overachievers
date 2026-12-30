/**
 * 错题题干摘要：错题列表、打印、从错题集选取等展示共用的纯函数。
 * 有大题合并保存的（1）/（4）分小题行时优先展示小题，避免只看到大题说明。
 */
export function briefLines(stem) {
  const lines = String(stem || '')
    .split(/\n+/)
    .map((x) => x.trim())
    .filter(Boolean)
  if (!lines.length) return ['（仅截图）']
  const subLines = lines.filter((x) => /^[（(]\s*\d+\s*[）)]/.test(x))
  if (subLines.length) {
    return subLines.slice(0, 6).map((x) => x.replace(/^[（(]\s*(\d+)\s*[）)]\s*/, '$1. '))
  }
  return lines.slice(0, 2)
}
