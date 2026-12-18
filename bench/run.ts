/** Trains on the official training part of three public datasets and scores the official test part once. */
import { writeFileSync } from 'node:fs'
import { build, cutFor, features, predict, top, vector, type Example } from '../src/engine/learn'
import { banking, clinc, phoatis } from './data'

const sets: [string, Example[], Example[], Example[]?][] = [['Banking77', banking('train'), banking('test')], ['CLINC150', clinc('train'), clinc('test'), clinc('oos_test')], ['PhoATIS (Vietnamese)', phoatis('train'), phoatis('test')]]
const pc = (x: number) => `${(100 * x).toFixed(1)}%`, whole: string[] = [], trust: string[] = [], strange: string[] = []
for (const [name, train, test, outside] of sets) {
  const start = performance.now(), r = build(train), took = (performance.now() - start) / 1000
  const say = (text: string) => { const p = predict(r.model, vector(features(text), r.model.idf)), k = top(p); return { label: r.model.labels[k]!, sure: p[k]! } }
  const said = test.map((e) => { const s = say(e.text); return { ...s, right: s.label === e.label } }), t0 = performance.now()
  test.forEach((e) => say(e.text))
  whole.push(`| ${name} | ${train.length.toLocaleString('en')} | ${r.model.labels.length} | ${test.length.toLocaleString('en')} | **${pc(said.filter((s) => s.right).length / said.length)}** | ${took.toFixed(0)} s | ${((performance.now() - t0) / test.length).toFixed(2)} ms |`)
  for (const wanted of [0.9, 0.95, 0.98]) {
    const { cut } = cutFor(r.trials, wanted), auto = said.filter((s) => s.sure >= cut)
    trust.push(`| ${name} | ${wanted * 100}% | ${pc(auto.length / said.length)} | ${pc(auto.filter((s) => s.right).length / auto.length)} |`)
    if (outside) strange.push(`| ${wanted * 100}% | ${pc(outside.filter((e) => say(e.text).sure < cut).length / outside.length)} |`)
  }
}
const report = `# Results

## Every ticket routed

| Dataset | Training examples | Labels | Test examples | Right label | Training, with self-test | A ticket |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
${whole.join('\n')}

## Only tickets it is sure about

You name the accuracy you want. The app works out how sure it must be from its self-test on the training examples, and sends the rest to a person. The last two columns show what then happened on the test examples.

| Dataset | Wanted | Routed by the app | Right among those |
| --- | ---: | ---: | ---: |
${trust.join('\n')}

## Questions that fit no label

CLINC150 holds 1,000 questions outside its 150 topics. Share of them sent to a person:

| Wanted | Sent to a person |
| ---: | ---: |
${strange.join('\n')}
`
console.log(report)
if (process.argv.includes('--save')) writeFileSync(new URL('../reports/benchmark.md', import.meta.url), report)
