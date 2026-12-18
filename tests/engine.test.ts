import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { examplesOf, guess, usable } from '../src/columns'
import { build, cutFor, features, nearest, predict, top, vector } from '../src/engine/learn'
import { parseTable } from '../src/table'

const table = parseTable(readFileSync('public/tickets.csv', 'utf8'), 'tickets.csv'), examples = examplesOf(table, guess(table)), router = build(examples)
const ask = (text: string) => { const p = predict(router.model, vector(features(text), router.model.idf)), k = top(p); return { label: router.model.labels[k], sure: p[k]!, sum: p.reduce((a, b) => a + b, 0) } }

describe('router', () => {
  test.each([['Tai nghe của mình sạc hoài không lên', 'Bảo hành'], ['bao giờ giao tới Huế vậy', 'Giao hàng'], ['quên mật khẩu rồi', 'Tài khoản'], ['mã giảm giá không dùng được', 'Khuyến mãi']])('%s', (text, want) => expect(ask(text).label).toBe(want))
  test('probabilities add up, also for nothing and for nonsense', () => { for (const x of ['', '!!!', 'zzz qqq xxx', 'Đổi size']) { const a = ask(x); expect(a.sum).toBeCloseTo(1, 4); expect(Number.isFinite(a.sure)).toBe(true) } })
  test('nonsense is not certain enough at 95%', () => expect(ask('zzz qqq xxx').sure).toBeLessThan(cutFor(router.trials, 0.95).cut))
  test('every example was tested once on a model that had not seen it', () => expect(router.trials).toHaveLength(examples.length))
  test('the same file gives the same model', () => { const again = build(examples); expect(again.model.weights.every((w, i) => w === router.model.weights[i])).toBe(true) })
  test('the nearest example of a known text is itself', () => { const n = nearest(router, router.vectors[7]!, 1)[0]!; expect(n.row).toBe(7); expect(n.score).toBeCloseTo(1, 4) })
})
test('composed and decomposed accents are the same text', () => expect(features('mất thẻ'.normalize('NFD'))).toEqual(features('mất thẻ')))
describe('how sure is sure enough', () => {
  const trials = [0.9, 0.8, 0.7, 0.6, 0.5].map((sure, i) => ({ sure, right: i !== 2 }))
  test('the lowest mark that still reaches the wanted share', () => { expect(cutFor(trials, 0.75)).toEqual({ cut: 0.5, share: 1 }); expect(cutFor(trials, 0.9)).toEqual({ cut: 0.8, share: 0.4 }) })
  test('equal certainty is never split', () => expect(cutFor([{ sure: 0.9, right: true }, { sure: 0.9, right: false }], 0.9).share).toBe(0))
  test('no trials, nothing is sure', () => expect(cutFor([], 0.9)).toEqual({ cut: 1.01, share: 0 }))
})
test('files that cannot be learned', () => { expect(usable(examples)).toBe(true); expect(usable(examples.slice(0, 5))).toBe(false); expect(usable(examples.map((e) => ({ ...e, label: 'x' })))).toBe(false) })
