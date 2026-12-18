import type { Example } from './engine/learn'
import type { Table } from './table'
export interface Columns { text: string; label: string }
export function guess(t: Table): Columns {
  const look = t.columns.map((name, i) => { const v = t.rows.slice(0, 2000).map((r) => r[i]!); return { name, length: v.reduce((n, x) => n + x.length, 0) / v.length, kinds: new Set(v).size, n: v.length } }), text = [...look].sort((a, b) => b.length - a.length)[0]!.name, rest = look.filter((c) => c.name !== text && c.kinds > 1 && c.kinds < Math.max(3, c.n / 3))
  return { text, label: rest.find((c) => /(?:label|intent|category|class|topic|nhãn|loại|chủ đề|phòng)/i.test(c.name))?.name ?? rest[0]?.name ?? '' }
}
export function examplesOf(t: Table, c: Columns): Example[] { const a = t.columns.indexOf(c.text), b = t.columns.indexOf(c.label); return b < 0 ? [] : t.rows.map((r) => ({ text: r[a]!.trim(), label: r[b]!.trim() })).filter((e) => e.text && e.label) }
/** What keeps a file from being learned: too few labels, too many, or too few examples. */
export function usable(list: Example[]): boolean { const n = new Map<string, number>(); for (const e of list) n.set(e.label, (n.get(e.label) ?? 0) + 1); return n.size >= 2 && n.size <= 300 && list.length >= 20 && list.length <= 60000 && [...n.values()].filter((x) => x >= 2).length >= 2 }
