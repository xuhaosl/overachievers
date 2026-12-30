import test from 'node:test'
import assert from 'node:assert/strict'

import { briefLines } from '../src/utils/mistakeBrief.js'

test('题干摘要：优先展示带小题号的行，并转成 1. 形式', () => {
  const stem = '阅读短文，完成下列各题。\n（1）What is in the park?\n（4）Where is the cat?'
  assert.deepEqual(briefLines(stem), ['1. What is in the park?', '4. Where is the cat?'])
})

test('题干摘要：没有小题号时取前两行', () => {
  const stem = 'There ______ some milk in the cup.\nA. is\nB. are'
  assert.deepEqual(briefLines(stem), ['There ______ some milk in the cup.', 'A. is'])
})

test('题干摘要：空题干返回仅截图提示', () => {
  assert.deepEqual(briefLines(''), ['（仅截图）'])
  assert.deepEqual(briefLines(null), ['（仅截图）'])
})

test('题干摘要：小题最多展示 6 行', () => {
  const stem = Array.from({ length: 9 }, (_, i) => `（${i + 1}）第${i + 1}题`).join('\n')
  const lines = briefLines(stem)
  assert.equal(lines.length, 6)
  assert.equal(lines[5], '6. 第6题')
})
