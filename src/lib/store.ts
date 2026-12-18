import type { Episode, Series } from './types';

const SERIES_KEY = 'ass.series.v1';
const EPISODES_KEY = 'ass.episodes.v1';

export const starterSeries: Series[] = [
  { id: 'series-sample-1', title: 'Sample Anime Continuation', type: 'anime_continuation', description: 'A sample project showing how an anime-to-source continuation is organized.', sourceStatus: 'commentary_only', createdAt: new Date().toISOString() },
  { id: 'series-sample-2', title: 'Original Fantasy Webcomic', type: 'manga_manwha', description: 'A placeholder for a licensed, public-domain or original serialized story.', sourceStatus: 'original', createdAt: new Date().toISOString() },
];

export const starterEpisodes: Episode[] = [
  { id: 'episode-sample-1', seriesId: 'series-sample-1', title: 'Pilot: Finding the continuation point', arc: 'Orientation', chapterRange: 'Source references pending', targetMinutes: 17, approval: 'needs_review', updatedAt: new Date().toISOString(), scenes: [
    { id: 'scene-1', order: 1, heading: 'Opening and viewer context', narrationEn: 'The previous season brought this part of the journey to a close. In this episode, we will explain how to locate the continuation in the original story, what changes between adaptations, and which details viewers should keep in mind.', narrationHi: 'पिछले सीज़न में कहानी का यह हिस्सा समाप्त हुआ था। इस एपिसोड में हम समझेंगे कि मूल कहानी में आगे की शुरुआत कहाँ से होती है, रूपांतरण में क्या अंतर हैं और किन बातों को याद रखना ज़रूरी है।', visualPlan: 'Original title card, series timeline and adaptation-versus-source comparison graphic.', sourceNote: 'Add verified episode and chapter citations before approval.', approval: 'needs_review' },
    { id: 'scene-2', order: 2, heading: 'What the source adds', narrationEn: 'A good continuation should do more than list events. It should explain character motivations, consequences and the clues that make the next development meaningful.', narrationHi: 'एक अच्छी कहानी-समीक्षा केवल घटनाएँ नहीं गिनाती। उसे पात्रों की मंशा, परिणाम और उन संकेतों को भी समझाना चाहिए जो आगे की घटनाओं को अर्थपूर्ण बनाते हैं।', visualPlan: 'Original character relationship diagram and a spoiler-safe chronology graphic.', sourceNote: 'Use commentary and original graphics; do not reproduce full source pages.', approval: 'draft' },
  ] },
];

function read<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; }
  catch { return fallback; }
}
export function loadSeries(): Series[] { return read(SERIES_KEY, starterSeries); }
export function saveSeries(value: Series[]) { localStorage.setItem(SERIES_KEY, JSON.stringify(value)); }
export function loadEpisodes(): Episode[] { return read(EPISODES_KEY, starterEpisodes); }
export function saveEpisodes(value: Episode[]) { localStorage.setItem(EPISODES_KEY, JSON.stringify(value)); }
export function uid(prefix: string) { return `${prefix}-${crypto.randomUUID()}`; }
