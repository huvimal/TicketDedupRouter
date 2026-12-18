/** A text classifier small enough to train in the page: softmax regression on words, word pairs and letter groups. */
export interface Example { text: string; label: string }
export interface Vector { at: Int32Array; value: Float32Array }
export interface Model { labels: string[]; weights: Float32Array; bias: Float32Array; idf: Float32Array }

const BITS = 17, SIZE = 1 << BITS
const hash = (s: string) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) } return (h ^ (h >>> 15)) & (SIZE - 1) }
export const clean = (text: string) => text.normalize('NFC').toLowerCase().replace(/\d+/g, '0').match(/[\p{L}\p{N}']+|\?/gu) ?? []

/** Counts of hashed features. Letter groups of three and four catch typos and word endings. */
export function features(text: string): Map<number, number> {
  const words = clean(text), out = new Map<number, number>(), add = (s: string) => { const h = hash(s); out.set(h, (out.get(h) ?? 0) + 1) }
  words.forEach((w, i) => {
    add(`w ${w}`)
    if (i) add(`p ${words[i - 1]} ${w}`)
    const t = ` ${w} `
    for (const n of [3, 4]) for (let k = 0; k + n <= t.length; k++) add(`c ${t.slice(k, k + n)}`)
  })
  return out
}
export function rarity(rows: Map<number, number>[]): Float32Array {
  const seen = new Uint32Array(SIZE)
  for (const r of rows) for (const f of r.keys()) seen[f]!++
  return Float32Array.from(seen, (n) => (n ? Math.log((1 + rows.length) / (1 + n)) + 1 : 0))
}
export function vector(counts: Map<number, number>, idf: Float32Array): Vector {
  const at: number[] = [], value: number[] = []
  let sum = 0
  for (const [f, n] of counts) if (idf[f]) { const v = (1 + Math.log(n)) * idf[f]!; at.push(f); value.push(v); sum += v * v }
  const size = Math.sqrt(sum) || 1
  return { at: Int32Array.from(at), value: Float32Array.from(value, (v) => v / size) }
}

/** Probability of every label. */
export function predict(m: Model, x: Vector): Float32Array {
  const K = m.labels.length, out = Float32Array.from(m.bias)
  for (let i = 0; i < x.at.length; i++) { const row = x.at[i]! * K, v = x.value[i]!; for (let k = 0; k < K; k++) out[k]! += m.weights[row + k]! * v }
  let most = -Infinity, sum = 0
  for (const s of out) if (s > most) most = s
  for (let k = 0; k < K; k++) sum += out[k] = Math.exp(out[k]! - most)
  for (let k = 0; k < K; k++) out[k]! /= sum
  return out
}
export const top = (p: Float32Array) => { let k = 0; for (let i = 1; i < p.length; i++) if (p[i]! > p[k]!) k = i; return k }

/** AdaGrad over the examples in a shuffled order that is always the same, so the same file gives the same model. */
export function train(rows: Vector[], y: number[], labels: string[], idf: Float32Array, passes: number, onPass?: (done: number) => void): Model {
  const K = labels.length, m: Model = { labels, weights: new Float32Array(SIZE * K), bias: new Float32Array(K), idf }, g = new Float32Array(SIZE * K).fill(1e-6), gb = new Float32Array(K).fill(1e-6), order = rows.map((_, i) => i)
  let seed = 1
  for (let pass = 0; pass < passes; pass++) {
    for (let i = order.length - 1; i > 0; i--) { seed = (seed * 48271) % 2147483647; const j = seed % (i + 1); [order[i], order[j]] = [order[j]!, order[i]!] }
    for (const r of order) {
      const x = rows[r]!, p = predict(m, x)
      p[y[r]!]! -= 1
      for (let k = 0; k < K; k++) {
        const e = p[k]!
        if (Math.abs(e) < 1e-4) continue
        gb[k]! += e * e; m.bias[k]! -= (0.1 * e) / Math.sqrt(gb[k]!)
        for (let i = 0; i < x.at.length; i++) { const at = x.at[i]! * K + k, d = e * x.value[i]!; g[at]! += d * d; m.weights[at]! -= (0.5 * d) / Math.sqrt(g[at]!) }
      }
    }
    onPass?.(pass + 1)
  }
  return m
}

export interface Trial { sure: number; right: boolean }
/** The lowest certainty at which past guesses were right often enough. 1.01 means nothing is certain enough. */
export function cutFor(trials: Trial[], wanted: number): { cut: number; share: number } {
  const sorted = [...trials].sort((a, b) => b.sure - a.sure)
  let right = 0, best = { cut: 1.01, share: 0 }
  sorted.forEach((t, i) => { right += +t.right; if (right / (i + 1) >= wanted && sorted[i + 1]?.sure !== t.sure) best = { cut: t.sure, share: (i + 1) / sorted.length } })
  return best
}

export interface Router { model: Model; trials: Trial[]; vectors: Vector[]; labelAt: number[]; confusions: { from: string; to: string; n: number }[] }
const PASSES = 12
/** Trains on all examples, after trying itself on parts it has not seen to learn how far it can be trusted. */
export function build(examples: Example[], onStep?: (share: number) => void): Router {
  const labels = [...new Set(examples.map((e) => e.label))].sort(), y = examples.map((e) => labels.indexOf(e.label)), counts = examples.map((e) => features(e.text))
  const FOLDS = 5, rounds = examples.length > 6000 ? 2 : FOLDS, total = (rounds + 1) * PASSES, trials: Trial[] = [], mixed = new Map<string, number>()
  // Examples of one label are spread over the folds in turn.
  const turn = new Array<number>(labels.length).fill(0), fold = y.map((k) => turn[k]!++ % FOLDS)
  for (let f = 0; f < rounds; f++) {
    const inside = counts.filter((_, i) => fold[i] !== f), idf = rarity(inside), m = train(inside.map((c) => vector(c, idf)), y.filter((_, i) => fold[i] !== f), labels, idf, PASSES, (d) => onStep?.((f * PASSES + d) / total))
    counts.forEach((c, i) => { if (fold[i] !== f) return; const p = predict(m, vector(c, idf)), k = top(p); trials.push({ sure: p[k]!, right: k === y[i] }); if (k !== y[i]) { const key = `${y[i]} ${k}`; mixed.set(key, (mixed.get(key) ?? 0) + 1) } })
  }
  const idf = rarity(counts), vectors = counts.map((c) => vector(c, idf)), model = train(vectors, y, labels, idf, PASSES, (d) => onStep?.((rounds * PASSES + d) / total))
  return { model, trials, vectors, labelAt: y, confusions: [...mixed].map(([key, n]) => { const [a, b] = key.split(' ').map(Number) as [number, number]; return { from: labels[a]!, to: labels[b]!, n } }).sort((a, b) => b.n - a.n) }
}

/** The examples closest to a new text, by shared features. */
export function nearest(r: Router, x: Vector, limit: number): { row: number; score: number }[] {
  const dense = new Float32Array(SIZE)
  x.at.forEach((f, i) => { dense[f] = x.value[i]! })
  return r.vectors.map((v, row) => { let s = 0; for (let i = 0; i < v.at.length; i++) s += dense[v.at[i]!]! * v.value[i]!; return { row, score: s } }).sort((a, b) => b.score - a.score).slice(0, limit)
}
