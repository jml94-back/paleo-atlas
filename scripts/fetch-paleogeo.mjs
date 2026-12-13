#!/usr/bin/env node
/**
 * 종마다 `age`(Ma) 시점의 옛 해안선과 화석 산지 위치를 GPlates Web Service로 복원해 저장합니다.
 *
 *   npm run paleogeo
 *
 * - 판 운동 모델: Merdith et al. 2021 (MERDITH2021), Earth-Science Reviews 214:103477
 * - 서비스: GPlates Web Service (https://gws.gplates.org), EarthByte
 * 결과는 src/data/paleogeo/ 에 커밋해 두고, 사이트 빌드는 네트워크 없이 이 파일만 씁니다.
 * 종을 더하거나 age 를 바꾸면 이 스크립트를 다시 돌리세요.
 */
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const MODEL = 'MERDITH2021';
const GWS = 'https://gws.gplates.org';
const ROOT = new URL('..', import.meta.url).pathname;
const SPECIES = join(ROOT, 'src/content/species');
const OUT = join(ROOT, 'src/data/paleogeo');

async function get(path) {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(GWS + path, { signal: AbortSignal.timeout(120_000) });
      if (!r.ok) throw new Error(`${r.status} ${path}`);
      return await r.json();
    } catch (e) {
      if (i === 3) throw e;
      await new Promise((ok) => setTimeout(ok, 2000 * 2 ** i));
    }
  }
}

/** 화면(960px 폭 세계지도)에 필요한 만큼만 남깁니다: 0.1° 반올림, 0.4°(약 1px) 안쪽 점 생략, 지름 0.8° 미만 섬 생략 */
const r = (v) => Math.round(v * 10) / 10;
function simplifyRing(ring) {
  const out = [];
  for (const [lon, lat] of ring) {
    const p = [r(lon), r(lat)];
    const q = out[out.length - 1];
    if (!q || Math.abs(p[0] - q[0]) >= 0.4 || Math.abs(p[1] - q[1]) >= 0.4) out.push(p);
  }
  if (out.length < 4) return null;
  const xs = out.map((p) => p[0]), ys = out.map((p) => p[1]);
  if (Math.max(...xs) - Math.min(...xs) < 0.8 && Math.max(...ys) - Math.min(...ys) < 0.8) return null;
  const [a, z] = [out[0], out[out.length - 1]];
  if (a[0] !== z[0] || a[1] !== z[1]) out.push([...a]);
  return out;
}
function simplify(fc) {
  const polys = [];
  for (const f of fc.features) {
    const g = f.geometry;
    const list = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const rings of list) {
      const kept = rings.map(simplifyRing).filter(Boolean);
      if (kept.length && kept[0]) polys.push(kept);
    }
  }
  return { type: 'MultiPolygon', coordinates: polys };
}

const files = (await readdir(SPECIES)).filter((f) => f.endsWith('.json')).sort();
const species = await Promise.all(files.map(async (f) => JSON.parse(await readFile(join(SPECIES, f), 'utf8'))));
await mkdir(OUT, { recursive: true });

const ages = [...new Set(species.map((d) => d.age))].sort((a, b) => a - b);
for (const age of ages) {
  const fc = await get(`/reconstruct/coastlines/?time=${age}&model=${MODEL}`);
  const geo = simplify(fc);
  await writeFile(join(OUT, `coast-${age}.json`), JSON.stringify(geo));
  console.log(`coastlines ${age} Ma: ${geo.coordinates.length} polygons`);
}

const sites = {};
for (const d of species) {
  if (!d.sites.length) continue;
  const pts = d.sites.map((s) => `${s.lon},${s.lat}`).join(',');
  const res = await get(`/reconstruct/reconstruct_points/?points=${pts}&time=${d.age}&model=${MODEL}&return_null_points`);
  sites[d.id] = { age: d.age, sites: res.coordinates.map((c) => (c ? [r(c[0]), r(c[1])] : null)) };
  console.log(`sites ${d.id} @ ${d.age} Ma`);
}
await writeFile(
  join(OUT, 'sites.json'),
  JSON.stringify({ model: MODEL, source: GWS, fetched: new Date().toISOString().slice(0, 10), sites }, null, 1) + '\n',
);
