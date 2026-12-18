import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Example } from '../src/engine/learn'
import { parseTable } from '../src/table'

const root = process.env.DATASETS ?? join(import.meta.dirname, 'cache')
const get = (repo: string, file: string) => {
  const dir = join(root, repo.split('/')[1]!)
  if (!existsSync(dir)) execFileSync('git', ['clone', '-q', '--depth', '1', `https://github.com/${repo}`, dir], { stdio: 'inherit' })
  return readFileSync(join(dir, file), 'utf8').replace(/\r/g, '').trim()
}
/** 77 reasons to write to a bank (Casanueva et al., 2020). */
export const banking = (part: 'train' | 'test'): Example[] => parseTable(get('PolyAI-LDN/task-specific-datasets', `banking_data/${part}.csv`), 'x.csv').rows.map(([text, label]) => ({ text: text!, label: label! }))
const clincFile = () => JSON.parse(get('clinc/oos-eval', 'data/data_full.json')) as Record<string, [string, string][]>
/** 150 requests to a voice assistant, and questions that fit none of them (Larson et al., 2019). */
export const clinc = (part: 'train' | 'test' | 'oos_test'): Example[] => clincFile()[part]!.map(([text, label]) => ({ text, label }))
/** Vietnamese flight questions (Dao et al., 2021). */
export const phoatis = (part: 'train' | 'test'): Example[] => { const label = get('VinAIResearch/JointIDSF', `PhoATIS/syllable-level/${part}/label`).split('\n'); return get('VinAIResearch/JointIDSF', `PhoATIS/syllable-level/${part}/seq.in`).split('\n').map((text, i) => ({ text, label: label[i]! })) }
