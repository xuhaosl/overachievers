import test from 'node:test'
import assert from 'node:assert/strict'

import { buildUnitCascader, pruneUnitIds, termRank, unitLabel } from '../src/utils/unitCascader.js'

test('学期排序：四上 < 四下 < 五上，初中排在小学之后', () => {
  assert.ok(termRank('四上') < termRank('四下'))
  assert.ok(termRank('四下') < termRank('五上'))
  assert.ok(termRank('六下') < termRank('初一下'))
  assert.ok(termRank('初一下') < termRank('高一上'))
  assert.equal(termRank(''), Number.POSITIVE_INFINITY)
})

test('单元文字：有名称带括号，没有名称只显示第几单元', () => {
  assert.equal(unitLabel({ sort_no: 3, name: '小数的意义' }), '第3单元（小数的意义）')
  assert.equal(unitLabel({ sort_no: 2 }), '第2单元')
})

test('级联：多学期按科目、学期、单元三层展开', () => {
  const options = buildUnitCascader([
    {
      subject_id: 1,
      subject_name: '数学',
      units: [
        { id: 11, sort_no: 1, name: '大数', term: '五上' },
        { id: 12, sort_no: 2, name: '小数', term: '五上' },
        { id: 21, sort_no: 1, name: '四则运算', term: '四下' },
      ],
    },
  ])
  assert.equal(options.length, 1)
  assert.equal(options[0].label, '数学')
  assert.deepEqual(
    options[0].children.map((t) => t.label),
    ['四下', '五上'],
  )
  assert.deepEqual(
    options[0].children[1].children.map((u) => u.value),
    [11, 12],
  )
  assert.equal(options[0].children[1].children[0].label, '第1单元（大数）')
})

test('级联：科目只有一种学期时省略学期层', () => {
  const options = buildUnitCascader([
    { subject_id: 2, subject_name: '语文', units: [{ id: 31, sort_no: 1, name: '古诗', term: '五上' }] },
  ])
  assert.deepEqual(options[0].children, [{ value: 31, label: '第1单元（古诗）' }])
})

test('级联：没填学期的单元归到「未分学期」并排最后', () => {
  const options = buildUnitCascader([
    {
      subject_id: 3,
      subject_name: '英语',
      units: [
        { id: 41, sort_no: 1, name: 'Hello', term: '' },
        { id: 42, sort_no: 2, name: 'Colours', term: '五上' },
      ],
    },
  ])
  assert.deepEqual(
    options[0].children.map((t) => t.label),
    ['五上', '未分学期'],
  )
})

test('级联：没有单元的科目不显示', () => {
  const options = buildUnitCascader([
    { subject_id: 4, subject_name: '科学', units: [] },
    { subject_id: 5, subject_name: '数学', units: [{ id: 51, sort_no: 1, term: '五上' }] },
  ])
  assert.deepEqual(options.map((o) => o.label), ['数学'])
})

test('悬空单元引用：单元被删后从选中值里剔除，未变化时返回 null', () => {
  const groups = [{ subject_id: 1, units: [{ id: 11, sort_no: 1, term: '五上' }] }]
  assert.equal(pruneUnitIds([11], groups), null)
  assert.deepEqual(pruneUnitIds([11, 99], groups), [11])
  assert.deepEqual(pruneUnitIds([99], groups), [])
})
