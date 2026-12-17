// NEWS area: TOP, MY, CO, MACRO, FIL, THEME (DESIGN_DASHBOARD_UI.md §4.2). Sources: server/sources/news.yml.
import { L, type Screen, type WidgetEntry } from '@/screens/types'
import {
  NewsAlerts,
  NewsAwaited,
  NewsByType,
  NewsCompanies,
  NewsCompany,
  NewsFeed,
  NewsFilter,
  NewsHowRank,
  NewsHowRead,
  NewsItem,
  NewsMacro,
  NewsMyFeed,
  NewsMyNames,
  NewsRank,
  NewsStories,
  NewsTopics,
} from './widgets'

const LIST = 'invest disclosures list'
const RANK = 'invest disclosures rank'

export const widgets: WidgetEntry[] = [
  { id: 'news.filter', name: 'Feed filter', shows: 'kind, type, source, text', params: '–', fedBy: LIST, home: 'NEWS TOP', C: NewsFilter },
  { id: 'news.feed', name: 'Feed', shows: 'open filings and headlines, newest first', params: '–', fedBy: LIST, home: 'NEWS TOP', C: NewsFeed },
  { id: 'news.item', name: 'Feed item', shows: 'one item: type, severity, flags, sources, link', params: 'id', fedBy: 'invest disclosures show', home: 'NEWS TOP', C: NewsItem },
  { id: 'news.topics', name: 'Headline topics', shows: 'market headlines by topic', params: '–', fedBy: LIST, home: 'NEWS THEME', C: NewsTopics },
  { id: 'news.macro', name: 'Market and macro headlines', shows: 'the feed’s market rows', params: '–', fedBy: LIST, home: 'NEWS MACRO', C: NewsMacro },
  { id: 'news.mynames', name: 'My names', shows: 'holdings and deals, weight, deal status, feed items', params: '–', fedBy: `invest book, deals watch, ${RANK}`, home: 'NEWS MY', C: NewsMyNames },
  { id: 'news.alerts', name: 'Alerts on my book', shows: 'health checks, failing first', params: '–', fedBy: 'invest health', home: 'NEWS MY', C: NewsAlerts },
  { id: 'news.myfeed', name: 'News on my names', shows: 'ranked items on holdings and deals', params: '–', fedBy: RANK, home: 'NEWS MY', C: NewsMyFeed },
  { id: 'news.awaited', name: 'Awaited', shows: 'what the filings watch waits for', params: '–', fedBy: 'invest disclosures registry', home: 'NEWS MY', C: NewsAwaited },
  { id: 'news.companies', name: 'Companies in the feed', shows: 'names with open items, by type', params: '–', fedBy: LIST, home: 'NEWS CO', C: NewsCompanies },
  { id: 'news.company', name: 'Company news', shows: 'one company’s open items', params: 'symbol', fedBy: `${LIST} --sym`, home: 'NEWS CO', C: NewsCompany },
  { id: 'news.rank', name: 'Filings by importance', shows: 'P, score, tier, why', params: '–', fedBy: RANK, home: 'NEWS FIL', C: NewsRank },
  { id: 'news.bytype', name: 'Feed by type', shows: 'open items grouped by type', params: '–', fedBy: LIST, home: 'NEWS FIL', C: NewsByType },
  { id: 'news.howrank', name: 'How the rank works', shows: 'the scoring rule', params: '–', fedBy: 'disclosures.py', home: 'NEWS FIL', C: NewsHowRank },
  { id: 'news.stories', name: 'Market stories', shows: 'belief in each market story (not available yet)', params: '–', fedBy: 'invest flowstory market', home: 'NEWS THEME', C: NewsStories },
  { id: 'news.howread', name: 'How to read themes', shows: 'headlines and stories, explained', params: '–', fedBy: 'docs', home: 'NEWS THEME', C: NewsHowRead },
]

export const screens: Record<string, Screen> = {
  'NEWS TOP': {
    src: `${LIST} · invest disclosures show`,
    cells: () => [
      L('news.filter', '1 / 4', '1 / 4'),
      L('news.topics', '1 / 4', '4 / 7'),
      L('news.feed', '4 / 10', '1 / 7'),
      L('news.item', '10 / 13', '1 / 7'),
    ],
  },
  'NEWS MY': {
    src: `invest book · invest health · invest deals watch · ${RANK} · invest disclosures registry`,
    cells: () => [
      L('news.mynames', '1 / 5', '1 / 4'),
      L('news.alerts', '1 / 5', '4 / 7'),
      L('news.myfeed', '5 / 10', '1 / 7'),
      L('news.awaited', '10 / 13', '1 / 7'),
    ],
  },
  'NEWS CO': {
    src: `${LIST} [--sym]`,
    cells: () => [L('news.companies', '1 / 4', '1 / 7'), L('news.company', '4 / 10', '1 / 7'), L('news.item', '10 / 13', '1 / 7')],
  },
  'NEWS MACRO': {
    src: `${LIST} · invest policy register`,
    cells: () => [L('news.macro', '1 / 7', '1 / 7'), L('cal.register', '7 / 13', '1 / 4'), L('news.topics', '7 / 10', '4 / 7'), L('news.item', '10 / 13', '4 / 7')],
  },
  'NEWS FIL': {
    src: `${RANK} · ${LIST}`,
    cells: () => [L('news.rank', '1 / 9', '1 / 7'), L('news.bytype', '9 / 13', '1 / 3'), L('news.item', '9 / 13', '3 / 5'), L('news.howrank', '9 / 13', '5 / 7')],
  },
  'NEWS THEME': {
    src: `${LIST} · invest flowstory market (not available)`,
    cells: () => [L('news.topics', '1 / 6', '1 / 7'), L('news.stories', '6 / 13', '1 / 4'), L('news.howread', '6 / 13', '4 / 7')],
  },
}
