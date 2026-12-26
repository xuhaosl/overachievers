import test from 'node:test'
import assert from 'node:assert/strict'

import { mockSequences } from '../src/utils/mockExam.js'

test('摸底次数：同学科同学期按日期升序编号', () => {
  const items = [
    { id: 3, child_id: 1, subject_id: 2, term: '五上', date: '2026-12-10' },
    { id: 1, child_id: 1, subject_id: 2, term: '五上', date: '2026-11-01' },
    { id: 2, child_id: 1, subject_id: 2, term: '五上', date: '2026-11-20' },
  ]
  const seq = mockSequences(items)
  assert.equal(seq.get(1), 1)
  assert.equal(seq.get(2), 2)
  assert.equal(seq.get(3), 3)
})

test('摸底次数：不同学科、学期、孩子分别从 1 开始', () => {
  const items = [
    { id: 1, child_id: 1, subject_id: 2, term: '五上', date: '2026-11-01' },
    { id: 2, child_id: 1, subject_id: 3, term: '五上', date: '2026-11-02' },
    { id: 3, child_id: 1, subject_id: 2, term: '五下', date: '2026-11-03' },
    { id: 4, child_id: 2, subject_id: 2, term: '五上', date: '2026-11-04' },
    { id: 5, child_id: 1, subject_id: 2, term: '五上', date: '2026-11-05' },
  ]
  const seq = mockSequences(items)
  assert.equal(seq.get(1), 1)
  assert.equal(seq.get(2), 1)
  assert.equal(seq.get(3), 1)
  assert.equal(seq.get(4), 1)
  assert.equal(seq.get(5), 2)
})

test('摸底次数：同一天按 id 排序，不因输入顺序改变', () => {
  const items = [
    { id: 9, child_id: 1, subject_id: 2, term: '五上', date: '2026-12-01' },
    { id: 7, child_id: 1, subject_id: 2, term: '五上', date: '2026-12-01' },
  ]
  const seq = mockSequences(items)
  assert.equal(seq.get(7), 1)
  assert.equal(seq.get(9), 2)
})

test('摸底次数：空列表返回空 Map', () => {
  assert.equal(mockSequences([]).size, 0)
  assert.equal(mockSequences().size, 0)
})
