#!/usr/bin/env node
/**
 * Paleobiology Database(PBDB)에서 멸종한 동물 종 전체를 받아, 근거 문헌이 2편 이상인 종만
 * public/pbdb/ 에 사이트용 JSON으로 저장합니다.
 *
 *   npm run pbdb            # 내려받기 + 변환
 *   npm run pbdb -- --cache # 이미 받은 원본(.cache/pbdb)으로 변환만
 *
 * - 데이터: The Paleobiology Database (https://paleobiodb.org), CC BY 4.0
 * - 대상: Metazoa 아래 종 단위, 유효 학명(동의어는 유효 학명으로 합침), 멸종 종
 * - 문헌 수: 그 종(과 동의어)에 대해 명명·분류 의견·산출 기록을 낸 문헌의 서로 다른 개수
 */
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const CACHE = join(ROOT, '.cache/pbdb');
const OUT = join(ROOT, 'public/pbdb');
const API = 'https://paleobiodb.org/data1.2';
const MIN_REFS = 2;
/** 한 파일이 너무 커지지 않도록, 이보다 많은 문(phylum)은 강(class) 단위로 나눈다 */
const SPLIT_OVER = 6000;

async function download(name, url) {
  const file = join(CACHE, name);
  if (process.argv.includes('--cache') && existsSync(file)) return JSON.parse(await readFile(file, 'utf8'));
  for (let i = 0; i < 4; i++) {
    try {
      console.log('GET', url);
      const r = await fetch(url, { signal: AbortSignal.timeout(900_000) });
      if (!r.ok) throw new Error(`${r.status}`);
      const text = await r.text();
      await writeFile(file, text);
      return JSON.parse(text);
    } catch (e) {
      if (i === 3) throw e;
      await new Promise((ok) => setTimeout(ok, 5000 * 2 ** i));
    }
  }
}

await mkdir(CACHE, { recursive: true });
const taxa = (await download('taxa.json', `${API}/taxa/list.json?base_name=Metazoa&rank=species&taxon_status=all&show=class,app,attr`)).records;
const byref = (await download('byref.json', `${API}/taxa/byref.json?base_name=Metazoa&rank=species&select=taxonomy,occs&taxon_status=all`)).records;
const fetched = new Date().toISOString().slice(0, 10);

// 동의어 → 유효 학명
const num = (oid) => Number(String(oid).replace(/^txn:/, ''));
const acc = new Map();
const valid = new Map();
for (const t of taxa) {
  const id = num(t.oid);
  if (t.acc) acc.set(id, num(t.acc));
  else valid.set(id, t);
}
const accepted = (id) => {
  let x = id;
  for (let i = 0; i < 10 && acc.has(x); i++) x = acc.get(x);
  return x;
};

// 유효 학명마다 서로 다른 문헌 모으기
const refs = new Map();
for (const r of byref) {
  const id = accepted(num(r.tid));
  if (!valid.has(id)) continue;
  if (!refs.has(id)) refs.set(id, new Set());
  refs.get(id).add(r.rid);
}

const clean = (s) => (!s || /^NO_|^$/.test(s) ? '' : s);
const rows = [];
for (const [id, t] of valid) {
  if (t.ext !== '0' && t.ext !== 0) continue; // 멸종 종만
  if (!/^[A-Z][a-z-]+ [a-z-]+$/.test(t.nam)) continue; // 아종·불완전 이름 제외
  const n = refs.get(id)?.size ?? 0;
  if (n < MIN_REFS) continue;
  rows.push({
    id, name: t.nam, att: t.att ?? '',
    phl: clean(t.phl), cll: clean(t.cll), odl: clean(t.odl), fml: clean(t.fml),
    tei: t.tei ?? '', tli: t.tli ?? '', fea: t.fea ?? null, lla: t.lla ?? null,
    noc: t.noc ?? 0, nref: n,
  });
}
rows.sort((a, b) => a.name.localeCompare(b.name));

// 묶음(파일) 나누기: 문 단위, 큰 문은 강 단위
const byPhl = new Map();
for (const r of rows) {
  const k = r.phl || '분류 미상';
  if (!byPhl.has(k)) byPhl.set(k, []);
  byPhl.get(k).push(r);
}
const groups = [];
for (const [phl, list] of byPhl) {
  if (list.length <= SPLIT_OVER) { groups.push({ phl, cll: '', list }); continue; }
  const byC = new Map();
  for (const r of list) {
    const k = r.cll || '';
    if (!byC.has(k)) byC.set(k, []);
    byC.get(k).push(r);
  }
  for (const [cll, l] of byC) groups.push({ phl, cll, list: l });
}
groups.sort((a, b) => b.list.length - a.list.length);

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
// 열 순서: [id, 학명, 명명자, 강, 목, 과, 처음 시기, 마지막 시기, 처음(Ma), 마지막(Ma), 산출 기록 수, 문헌 수]
const COLS = ['id', 'name', 'att', 'cll', 'odl', 'fml', 'tei', 'tli', 'fea', 'lla', 'noc', 'nref'];
const manifest = { source: 'The Paleobiology Database (paleobiodb.org)', license: 'CC BY 4.0', fetched, minRefs: MIN_REFS, total: rows.length, cols: COLS, groups: [] };
const names = [];
await Promise.all(groups.map((g, i) => {
  const file = `g${i}.json`;
  manifest.groups.push({ file, phl: g.phl, cll: g.cll, n: g.list.length });
  for (const r of g.list) names.push([r.id, r.name, i]);
  return writeFile(join(OUT, file), JSON.stringify(g.list.map((r) => COLS.map((c) => r[c]))));
}));
await writeFile(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1));
// 검색용: [id, 학명, 묶음 번호]
await writeFile(join(OUT, 'names.json'), JSON.stringify(names));
console.log(`species kept: ${rows.length} (of ${valid.size} valid), groups: ${groups.length}`);
