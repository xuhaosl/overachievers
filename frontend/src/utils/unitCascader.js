/**
 * 知识点拾取的级联数据：科目 → 学期 → 单元。
 * 单元会随学期不断累积，摊平成一个下拉后越拉越长；
 * 按学期分组后每层只有几项，同时半学期的单元也能区分开。
 */

const CN_NUM = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 }

/** 学期短名（四上/初一下）的时间排序值；解析不出来排到最后。 */
export function termRank(term) {
  const text = String(term || '').trim()
  const match = text.match(/^(初|高)?([一二三四五六七八九])([上下])$/)
  if (!match) return Number.POSITIVE_INFINITY
  const stage = match[1] === '初' ? 1 : match[1] === '高' ? 2 : 0
  const semester = match[3] === '上' ? 0 : 1
  return stage * 100 + CN_NUM[match[2]] * 2 + semester
}

/** 单元节点的文字：第3单元（小数的意义）。 */
export function unitLabel(unit = {}) {
  const name = String(unit.name || '').trim()
  return `第${unit.sort_no}单元${name ? `（${name}）` : ''}`
}

/**
 * 把 /mistakes/units 的返回转成级联选项。
 * 科目下只有一种学期（或都没填学期）时省略学期层，少点一次。
 */
export function buildUnitCascader(groups = []) {
  const options = []
  for (const group of groups || []) {
    const terms = []
    const byTerm = new Map()
    const unitNode = (u) => ({ value: u.id, label: unitLabel(u) })
    for (const unit of group.units || []) {
      const term = String(unit.term || '').trim()
      if (!byTerm.has(term)) {
        const node = {
          value: `term-${group.subject_id}-${term || 'none'}`,
          label: term || '未分学期',
          rank: termRank(term),
          units: [],
        }
        byTerm.set(term, node)
        terms.push(node)
      }
      byTerm.get(term).units.push(unit)
    }
    terms.sort((a, b) => (a.rank === b.rank ? 0 : a.rank < b.rank ? -1 : 1))
    // 始终保留学期层：历史数据和新数据看到的结构必须一致
    const children = terms.map((t) => ({
      value: t.value,
      label: t.label,
      children: t.units.map(unitNode),
    }))
    if (!children.length) continue
    options.push({ value: `subject-${group.subject_id}`, label: group.subject_name, children })
  }
  return options
}

/**
 * 把当前单元列表里找不到的历史引用补成一个分组，保证已选内容不会显示为空白。
 * 只做展示兜底，绝不自动删除这些 id —— 历史数据由用户自己决定是否清理。
 */
export function withUnknownUnits(options = [], ids = [], groups = []) {
  const alive = new Set()
  for (const group of groups || []) {
    for (const unit of group.units || []) alive.add(unit.id)
  }
  const unknown = []
  for (const id of ids || []) {
    if (!alive.has(id) && !unknown.includes(id)) unknown.push(id)
  }
  if (!unknown.length) return options
  return [
    ...options,
    {
      value: 'subject-unknown',
      label: '历史单元（未匹配）',
      children: unknown.map((id) => ({ value: id, label: `单元 #${id}` })),
    },
  ]
}

