// RES: the research area. Read-only views of the pipeline, theses, playbooks, knowledge base, cases and inbox.
import { L, type Screen, type WidgetEntry } from '@/screens/types'
import * as W from './widgets'

const e = (id: string, name: string, shows: string, fedBy: string, home: string, C: WidgetEntry['C'], params = '–'): WidgetEntry => ({
  id,
  name,
  shows,
  params,
  fedBy,
  home,
  C,
})

export const widgets: WidgetEntry[] = [
  e('res.pipe', 'Pipeline', 'one column per stage, event → watching; open a card for its history', 'invest pipeline board', 'RES PIPE', W.ResPipe, 'with (closed = add closed and dropped)'),
  e('res.funnel', 'Idea pipeline', 'stage-to-stage conversion, by source, drop reasons', 'invest pipeline review', 'RES PIPE', W.ResFunnel),
  e('res.theses', 'Thesis summary', 'every thesis: status, tier, entry zone, review line and date', 'invest thesis list', 'RES THS', W.ResTheses),
  e('res.thsabout', 'What a thesis is', 'the rules a thesis carries', 'CLAUDE.md', 'RES THS', W.ResThsAbout),
  e('res.kb', 'Knowledge list', 'studies, hypotheses, facts or lessons with status, and the note', 'invest kb list KIND, vault', 'RES STUDY', W.ResKb, 'kind, reader (no = list only)'),
  e('res.kbcounts', 'Counts', 'notes by status and by area / basis', 'invest kb list KIND', 'RES STUDY', W.ResKbCounts, 'kind'),
  e('res.kbnext', 'Next', 'facts next to recheck; studies and hypotheses still open', 'invest kb list KIND', 'RES FACT', W.ResKbNext, 'kind'),
  e('res.kbrule', 'The rule', 'what a note of this kind is and its statuses', 'desk/equity/kb.py', 'RES STUDY', W.ResKbRule, 'kind'),
  e('res.vault', 'Vault folder', 'a knowledge/ folder with its index and reader', 'knowledge/cases, knowledge/playbooks', 'RES CASE', W.ResVault, 'folder, index'),
  e('res.pbnote', 'Playbook note', 'one playbook’s registry entry: edge, trigger, pricing, entry, exit, kill, evidence', 'invest playbook list', 'RES PB', W.ResPbNote),
  e('res.items', 'Open items', 'tabs: Inbox, Agenda (research), Human channel', 'invest inbox list, agenda --loop research, human list', 'RES INBOX', W.ResItems),
  e('res.bykind', 'By kind', 'inbox by kind and source, agenda by priority', 'invest inbox list, agenda --loop research', 'RES INBOX', W.ResByKind),
  e('res.outbox', 'Operator outbox', 'requests waiting for the operator, read-only', 'invest outbox list [--all]', 'RES INBOX', W.ResOutbox),
  e('res.howto', 'How it works', 'inbox, agenda, human channel, outbox', 'CLAUDE.md', 'RES INBOX', W.ResHowTo),
]

const kbScreen = (kind: string, src: string): Screen => ({
  src,
  cells: () => [
    L('res.kb', '1 / 10', '1 / 7', { kind }),
    L('res.kbcounts', '10 / 13', '1 / 3', { kind }),
    L('res.kbnext', '10 / 13', '3 / 6', { kind }),
    L('res.kbrule', '10 / 13', '6 / 7', { kind }),
  ],
})

export const screens: Record<string, Screen> = {
  'RES PIPE': {
    src: 'invest pipeline board|review',
    cells: () => [L('res.pipe', '1 / 10', '1 / 7'), L('res.funnel', '10 / 13', '1 / 7')],
  },
  'RES THS': {
    src: 'invest rank, thesis list',
    cells: () => [
      L('res.ev', '1 / 8', '1 / 5', { n: '30' }),
      L('res.theses', '8 / 13', '1 / 5'),
      L('res.thsabout', '1 / 13', '5 / 7'),
    ],
  },
  'RES PB': {
    src: 'invest playbook board|list, kb list fact|hypothesis, knowledge/playbooks',
    cells: () => [
      L('port.pbuse', '1 / 6', '1 / 4', { all: 'yes' }),
      L('res.vault', '6 / 13', '1 / 5', { folder: 'playbooks' }),
      L('res.pbnote', '1 / 6', '4 / 7'),
      L('res.kb', '6 / 10', '5 / 7', { kind: 'fact', reader: 'no' }),
      L('res.kb', '10 / 13', '5 / 7', { kind: 'hypothesis', reader: 'no' }),
    ],
  },
  'RES STUDY': kbScreen('study', 'invest kb list study'),
  'RES HYP': kbScreen('hypothesis', 'invest kb list hypothesis'),
  'RES FACT': kbScreen('fact', 'invest kb list fact'),
  'RES CASE': {
    src: 'knowledge/cases/',
    cells: () => [L('res.vault', '1 / 13', '1 / 7', { folder: 'cases' })],
  },
  'RES INBOX': {
    src: 'invest inbox list, agenda --loop research, human list, outbox list',
    cells: () => [
      L('res.items', '1 / 7', '1 / 7'),
      L('res.bykind', '7 / 13', '1 / 3'),
      L('res.outbox', '7 / 13', '3 / 6'),
      L('res.howto', '7 / 13', '6 / 7'),
    ],
  },
}
