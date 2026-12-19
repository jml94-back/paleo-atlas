import { getCollection } from 'astro:content';
import { tagList, TAG_SYNONYMS } from '../data/tags';
import { bigOf, subOf } from '../data/browse';
import { fmtSize } from '../lib/util';
import { hasArt } from '../lib/species-art';

/**
 * 홈 도감의 검색·필터용 목록. 카드를 홈에 모두 그리지 않고, 고른 조건에 맞는 것만 브라우저에서 그린다.
 * 각 항목: 카드에 쓰는 값 + 찾기용 소문자 텍스트(t)
 */
export async function GET() {
  const species = (await getCollection('species')).map((s) => s.data).sort((a, b) => a.order - b.order);
  const papers = (await getCollection('papers')).map((p) => p.data);
  const byS = new Map<string, string[]>();
  for (const p of papers) for (const id of p.species) byS.set(id, [...(byS.get(id) ?? []), `${p.authors} ${p.title} ${p.journal}`]);
  const items = species.map((d) => ({
    id: d.id, ko: d.ko, sci: d.sci, era: d.era, grp: d.grp, sil: d.silhouette, art: hasArt(d.clade) ? 1 : 0,
    big: bigOf(d.clade), sub: subOf(d.clade), c: d.clade,
    kid: d.kid.split('. ')[0].replace(/\.$/, '') + '.',
    ma: d.ma, loc: d.loc,
    size: d.size > 0 ? `${d.sizeLabel} ${fmtSize(d.size)}` : '',
    tier: d.specimens?.tier ?? 0, np: d.papers.length,
    tags: tagList(d.tags).map(([k, v]) => [k, v, d.tags.disputed.includes(k) ? 1 : 0]),
    note: d.tags.note ?? '',
    t: [d.ko, d.sci, d.mean, d.loc, d.grp, d.diet, d.kid, d.pro, ...tagList(d.tags).map(([, v]) => TAG_SYNONYMS[v] ?? v), ...(byS.get(d.id) ?? [])].join(' ').toLowerCase(),
  }));
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
}
