/**
 * 摸底考试相关纯函数（不依赖 Vue，便于单元测试）。
 */

/**
 * 摸底考试「第几次」：同一孩子、同学科、同学期内按日期（同日按 id）升序编号。
 * 返回 Map<成绩 id, 序号>；不在列表里的成绩不返回。
 */
export function mockSequences(items = []) {
  const groups = new Map()
  for (const s of items) {
    const key = `${s.child_id}|${s.subject_id}|${s.term || ''}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(s)
  }
  const seq = new Map()
  for (const arr of groups.values()) {
    arr
      .slice()
      .sort((a, b) => (a.date === b.date ? (a.id || 0) - (b.id || 0) : a.date < b.date ? -1 : 1))
      .forEach((s, i) => seq.set(s.id, i + 1))
  }
  return seq
}
