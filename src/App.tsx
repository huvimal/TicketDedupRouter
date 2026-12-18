import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { examplesOf, guess, usable, type Columns } from './columns'
import { cutFor } from './engine/learn'
import { texts, type Lang, type T } from './i18n'
import type { Answer, Ask, Routed, Row } from './router.worker'
import { parseTable, save, type Table } from './table'

type Trained = Extract<Answer, { kind: 'trained' }>
const firstLang = (): Lang => ((new URLSearchParams(location.search).get('lang') ?? navigator.language).startsWith('en') ? 'en' : 'vi')

export default function App() {
  const [lang, setLang] = useState(firstLang), t = texts[lang]
  const [table, setTable] = useState<Table | null>(null), [columns, setColumns] = useState<Columns>({ text: '', label: '' }), [count, setCount] = useState(0)
  const [trained, setTrained] = useState<Trained | null>(null), [share, setShare] = useState(0), [problem, setProblem] = useState<'bad' | 'unread' | null>(null)
  const [text, setText] = useState(t.first), [routed, setRouted] = useState<Routed | null>(null), [wanted, setWanted] = useState(0.95)
  const [batch, setBatch] = useState<{ table: Table; rows: Row[] } | null>(null)
  const worker = useRef<Worker | null>(null), ids = useRef({ next: 1, route: 0, file: 0 }), waiting = useRef<Table | null>(null), past = useRef<HTMLInputElement>(null), fresh = useRef<HTMLInputElement>(null)
  useEffect(() => { document.documentElement.lang = lang; document.title = `TicketRouter: ${t.title}` }, [lang, t])

  const learn = useCallback((next: Table, c: Columns) => {
    const examples = examplesOf(next, c)
    setTable(next); setColumns(c)
    if (!usable(examples)) { setProblem('bad'); return }
    setCount(examples.length); setProblem(null); setTrained(null); setRouted(null); setBatch(null); setShare(0)
    // A new worker drops training that is still running on an older file.
    worker.current?.terminate()
    const w = new Worker(new URL('./router.worker.ts', import.meta.url), { type: 'module' })
    w.onmessage = ({ data }: MessageEvent<Answer>) => {
      if (data.kind === 'step') setShare(data.share)
      else if (data.kind === 'trained') setTrained(data)
      else if (data.kind === 'routed') { if (data.id === ids.current.route) setRouted(data.result) }
      else if (data.id === ids.current.file) setBatch({ table: waiting.current!, rows: data.rows })
    }
    worker.current = w
    w.postMessage({ id: ids.current.next++, kind: 'train', examples } satisfies Ask)
  }, [])
  const load = useCallback(async () => { const next = parseTable(await (await fetch('./tickets.csv')).text(), 'tickets.csv'); learn(next, guess(next)) }, [learn])
  const started = useRef(false)
  useEffect(() => { if (!started.current) { started.current = true; void load().catch(() => setProblem('unread')) } }, [load])
  useEffect(() => {
    if (!trained) return
    if (!text.trim()) { setRouted(null); return }
    ids.current.route = ids.current.next++
    worker.current!.postMessage({ id: ids.current.route, kind: 'route', text } satisfies Ask)
  }, [text, trained])

  const read = async (file: File | undefined, use: (next: Table) => void) => {
    if (!file) return
    try { if (file.size > 30e6) throw new Error(); const next = parseTable(await file.text(), file.name); setProblem(null); use(next) } catch { setProblem('unread') }
  }
  const route = (b: Table) => {
    const at = b.columns.indexOf(guess(b).text)
    waiting.current = b; ids.current.file = ids.current.next++
    worker.current!.postMessage({ id: ids.current.file, kind: 'file', texts: b.rows.map((r) => r[at]!) } satisfies Ask)
  }
  const { cut, share: auto } = useMemo(() => cutFor(trained?.trials ?? [], wanted), [trained, wanted])
  const sure = !!routed && routed.scores[0]![1] >= cut, [w1, w2, w3] = t.wantText(t.p(auto))
  const csv = (b: { table: Table; rows: Row[] }) => save(`${b.table.name}-routed.csv`, [[...b.table.columns, 'route_to', 'best_label', 'sureness', 'repeats_row'], ...b.table.rows.map((r, i) => { const x = b.rows[i]!; return [...r, x.sure >= cut ? x.label : t.person, x.label, x.sure.toFixed(3), x.twin < 0 ? '' : x.twin + 1] })])

  return (
    <div>
      <header><div className="bar"><strong>TicketRouter</strong><button className="link" lang={t.switchTo} onClick={() => setLang(t.switchTo)}>{t.switch}</button></div><h1>{t.title}</h1></header>
      <section className="yard">
        <div className="write">
          <label htmlFor="ticket">{t.type}</label><textarea id="ticket" rows={4} value={text} onChange={(e) => setText(e.target.value)} />
          <p className="state" role="status">{trained ? t.learned(t.n(count), t.n(trained.labels.length), t.s(trained.seconds)) : t.learning(t.p(share))}</p>
          {!trained && <progress value={share} aria-label={t.learning('')} />}
        </div>
        <Tracks routed={routed} sure={sure} t={t} labels={trained?.labels ?? []} />
      </section>
      <main>
        {problem && <p role="alert" className="problem">{t[problem]}</p>}
        {routed && <section><h2>{t.near}</h2>{routed.near.length ? <ul className="near">{routed.near.map((n, i) => <li key={i}><p>{n.text}</p><b>{n.label}</b></li>)}</ul> : <p className="quiet">{t.nothing}</p>}</section>}
        {trained && <section className="pair">
          <div><h2><label htmlFor="wanted">{t.want} <output>{t.p(wanted)}</output></label></h2><input id="wanted" type="range" min="0.8" max="0.99" step="0.01" value={wanted} onChange={(e) => setWanted(+e.target.value)} />
            <p className="auto">{auto ? <>{w1}<b>{w2}</b>{w3}</> : t.wantNone}</p><p className="quiet">{t.wantHint}</p></div>
          <div><h2>{t.mixed}</h2>{trained.confusions.length ? <ul className="mixed">{trained.confusions.slice(0, 5).map((c) => <li key={c.from + c.to}><b>{c.from}</b><span aria-hidden="true">⇢</span><b>{c.to}</b><small>{t.times(t.n(c.n))}</small></li>)}</ul> : <p className="quiet">{t.noMix}</p>}</div>
        </section>}
        <section className="pair">
          <div><h2>{t.teach}</h2><p className="quiet">{t.teachHint}</p>
            <p className="acts"><button onClick={() => past.current!.click()}>{t.open}</button><button className="link" onClick={() => void load()}>{t.sample}</button></p>
            {table && <p className="cols">{(['text', 'label'] as const).map((k) => <label key={k}>{t[k]}<select value={columns[k]} onChange={(e) => learn(table, { ...columns, [k]: e.target.value })}>{!columns[k] && <option value="">{t.none}</option>}{table.columns.map((c) => <option key={c}>{c}</option>)}</select></label>)}</p>}
            <input ref={past} data-testid="past" type="file" hidden accept=".csv,.tsv,.json,.jsonl" onChange={(e) => { void read(e.target.files?.[0], (n) => learn(n, guess(n))); e.target.value = '' }} /></div>
          <div><h2>{t.batch}</h2><p className="quiet">{t.batchHint}</p><p className="acts"><button disabled={!trained} onClick={() => fresh.current!.click()}>{t.batchOpen}</button></p>
            {batch && <><p className="auto">{t.batchDone(t.n(batch.rows.length), t.n(batch.rows.filter((r) => r.sure >= cut).length), t.n(batch.rows.filter((r) => r.twin >= 0).length))}</p><button className="solid" onClick={() => csv(batch)}>{t.save}</button></>}
            <input ref={fresh} data-testid="fresh" type="file" hidden accept=".csv,.tsv,.json,.jsonl,.txt" onChange={(e) => { void read(e.target.files?.[0], route); e.target.value = '' }} /></div>
        </section>
        <footer><p>{t.private}</p><a href="https://github.com/huvimal/TicketDedupRouter">{t.code}</a></footer>
      </main>
    </div>
  )
}

/** A yard of tracks: the ticket enters on the left and takes one of them. The last track leads to a person. */
function Tracks({ routed, sure, t, labels }: { routed: Routed | null; sure: boolean; t: T; labels: string[] }) {
  const shown: [string, number][] = routed ? routed.scores.slice(0, 5) : labels.slice(0, 5).map((l) => [l, 0]), H = 52, ends = shown.length + 1, height = ends * H, mid = height / 2
  const path = (i: number) => { const y = i * H + H / 2; return `M0 ${mid}H30C80 ${mid} 90 ${y} 150 ${y}H200` }, go = routed ? (sure ? 0 : ends - 1) : -1
  return (
    <div className="tracks" aria-live="polite" style={{ height }}>
      <svg viewBox={`0 0 200 ${height}`} preserveAspectRatio="none" aria-hidden="true">{Array.from({ length: ends }, (_, i) => <path key={i} d={path(i)} />)}{go >= 0 && <path key={`go${go}`} className={sure ? 'go' : 'go stop'} d={path(go)} />}</svg>
      <ol>{shown.map(([l, p], i) => <li key={l} className={go === i ? 'on' : ''}><b>{l}</b>{routed && <span>{t.p(p)}</span>}</li>)}<li className={go === ends - 1 ? 'on stop' : ''}><b>{go === ends - 1 ? t.human : t.person}</b></li></ol>
    </div>
  )
}
