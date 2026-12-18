import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { landPath, project } from '../../lib/map';
import data from '../../data/paleogeo/sites.json';

/** 옛 지도 한 장: 해안선 경로와 그 시점으로 복원한 산지 좌표(화면 좌표). 지도를 켤 때만 받아 옵니다. */
const coasts = import.meta.glob<{ coordinates: number[][][][] }>('../../data/paleogeo/coast-*.json', { import: 'default' });
const sites = data.sites as Record<string, { age: number; sites: (number[] | null)[] }>;

export const getStaticPaths = (async () => {
  const species = await getCollection('species');
  const ages = [...new Set(species.map((d) => d.data.age))];
  return ages.map((age) => ({
    params: { age: String(age) },
    props: { age, species: species.filter((d) => d.data.age === age).map((d) => d.data) },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { age, species } = props as { age: number; species: { id: string; sites: { name: string }[] }[] };
  const load = coasts[`../../data/paleogeo/coast-${age}.json`];
  if (!load) throw new Error(`coast-${age}.json 이 없습니다. npm run paleogeo 를 돌리세요.`);
  const out = {
    age,
    land: landPath(await load()),
    dots: species.flatMap((d) => {
      if (!d.sites.length) return []; // 산지 불명인 종은 sites.json 에도 없습니다
      const rec = sites[d.id];
      if (!rec || rec.age !== age || rec.sites.length !== d.sites.length)
        throw new Error(`${d.id}: sites.json 이 종 데이터와 맞지 않습니다. npm run paleogeo 를 돌리세요.`);
      return d.sites.map((s, i) => {
        const p = rec.sites[i];
        return { id: d.id, name: s.name, xy: p ? project(p[0], p[1]) : null };
      });
    }),
  };
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json' } });
};
