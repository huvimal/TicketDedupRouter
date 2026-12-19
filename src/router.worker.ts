import { build, features, nearest, predict, top, vector, type Example, type Router, type Trial, type Vector } from './engine/learn'

export type Ask = { id: number } & ({ kind: 'train'; examples: Example[] } | { kind: 'route'; text: string } | { kind: 'file'; texts: string[] })
export interface Routed { scores: [label: string, sure: number][]; near: { text: string; label: string; score: number }[] }
export interface Row { label: string; sure: number; twin: number }
export type Answer = { id: number } & ({ kind: 'step'; share: number } | { kind: 'trained'; trials: Trial[]; labels: string[]; confusions: Router['confusions']; seconds: number } | { kind: 'routed'; result: Routed } | { kind: 'file'; rows: Row[] })

let router: Router | null = null, examples: Example[] = []
const say = (a: Answer) => postMessage(a)
onmessage = ({ data }: MessageEvent<Ask>) => {
  const { id } = data
  if (data.kind === 'train') {
    const start = performance.now(); examples = data.examples
    router = build(examples, (share) => say({ id, kind: 'step', share }))
    say({ id, kind: 'trained', trials: router.trials, labels: router.model.labels, confusions: router.confusions, seconds: (performance.now() - start) / 1000 })
  } else if (router && data.kind === 'route') {
    const x = vector(features(data.text), router.model.idf), p = predict(router.model, x)
    say({ id, kind: 'routed', result: { scores: router.model.labels.map((l, k): [string, number] => [l, p[k]!]).sort((a, b) => b[1] - a[1]), near: nearest(router, x, 3).filter((n) => n.score > 0.05).map((n) => ({ ...examples[n.row]!, score: n.score })) } })
  } else if (router && data.kind === 'file') {
    const r = router, seen: Vector[] = []
    say({ id, kind: 'file', rows: data.texts.map((t, i) => { const x = vector(features(t), r.model.idf), p = predict(r.model, x), k = top(p), twin = i < 5000 ? twinOf(seen, x) : -1; seen.push(x); return { label: r.model.labels[k]!, sure: p[k]!, twin } }) })
  }
}
/** An earlier ticket that says nearly the same. */
function twinOf(seen: Vector[], x: Vector): number {
  const m = new Map<number, number>(); x.at.forEach((f, i) => m.set(f, x.value[i]!))
  let best = -1, most = 0.85
  seen.forEach((v, n) => { let s = 0; for (let i = 0; i < v.at.length; i++) { const w = m.get(v.at[i]!); if (w) s += w * v.value[i]! } if (s > most) { most = s; best = n } })
  return best
}
