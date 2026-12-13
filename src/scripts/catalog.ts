/** 홈 도감: 검색·필터·보기 전환. 서버에서 그린 카드/계통수/지도 점을 data-id로 숨기거나 흐리게 한다 */
type Entry = { era: string; grp: string; tier: number; tags: string[]; text: string };
const ERA_NAMES: Record<string, string> = {};
const TIER = ['', '단 1점', '몇~십여 점', '수십~수백 점', '수천 점 이상'];

export function initCatalog() {
  const idx: Record<string, Entry> = JSON.parse(document.getElementById('search-index')!.textContent || '{}');
  document.querySelectorAll<HTMLButtonElement>('#tl button').forEach((b) => (ERA_NAMES[b.dataset.era!] = b.querySelector('.nm')!.textContent || ''));
  const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
  const st = { era: '', q: '', g: '', s: '', view: 'era' };
  /** 고른 태그 "묶음:값". 묶음 안은 또는, 묶음끼리는 그리고 */
  const tags = new Set<string>(new URLSearchParams(location.search).getAll('tag'));
  try { const v = localStorage.getItem('paleo-view'); if (v === 'era' || v === 'tree' || v === 'all') st.view = v; } catch (e) {}

  const tagOk = (have: string[]) => {
    const byGroup = new Map<string, string[]>();
    tags.forEach((t) => { const g = t.split(':')[0]; byGroup.set(g, [...(byGroup.get(g) ?? []), t]); });
    return [...byGroup.values()].every((want) => want.some((t) => have.includes(t)));
  };
  const match = (id: string) => {
    const d = idx[id];
    if (!d) return false;
    if (st.era && d.era !== st.era) return false;
    if (st.g && d.grp !== st.g) return false;
    if (tags.size && !tagOk(d.tags)) return false;
    if (st.s && String(d.tier) !== st.s) return false;
    if (st.q && !d.text.includes(st.q.toLowerCase())) return false;
    return true;
  };

  const render = () => {
    const ok = new Set(Object.keys(idx).filter(match));
    document.querySelectorAll<HTMLButtonElement>('#tl button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.era === st.era)));
    document.querySelectorAll<HTMLButtonElement>('.tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === st.view)));
    document.querySelectorAll<HTMLElement>('[data-view]').forEach((v) => (v.hidden = v.dataset.view !== st.view));
    document.querySelectorAll<HTMLElement>('.card[data-id]').forEach((c) => (c.hidden = !ok.has(c.dataset.id!)));
    document.querySelectorAll<HTMLElement>('[data-era-block]').forEach((b) => (b.hidden = !b.querySelector('.card:not([hidden])')));
    document.querySelectorAll<HTMLElement>('.leaf[data-id]').forEach((l) => l.classList.toggle('dim', !ok.has(l.dataset.id!)));
    document.querySelectorAll<SVGElement>('.wmap .dot[data-id]').forEach((p) => p.toggleAttribute('hidden', !ok.has(p.dataset.id!)));
    document.querySelectorAll<HTMLElement>('[data-era-key]').forEach((s) => (s.hidden = ![...ok].some((id) => idx[id].era === s.dataset.eraKey)));
    $('#empty').hidden = ok.size > 0 || st.view === 'tree';
    if (!ok.size && st.era && !Object.values(idx).some((d) => d.era === st.era)) $('#empty').textContent = '이 시대 항목은 다음 업데이트에서 추가할 예정이에요.';
    else $('#empty').textContent = '조건에 맞는 항목이 없어요. 필터를 지워 보세요.';
    const chips: [string, string][] = [];
    if (st.era) chips.push(['era', ERA_NAMES[st.era]]);
    if (st.g) chips.push(['g', st.g]);
    tags.forEach((t) => chips.push(['tag:' + t, '#' + t.split(':')[1]]));
    document.querySelectorAll<HTMLButtonElement>('#tagbar [data-tag]').forEach((b) => b.setAttribute('aria-pressed', String(tags.has(b.dataset.tag!))));
    if (st.s) chips.push(['s', '표본 ' + TIER[+st.s]]);
    if (st.q) chips.push(['q', `"${st.q}"`]);
    const af = $('#af');
    af.replaceChildren(...chips.map(([k, l]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.clear = k; b.textContent = `${l} ✕`; b.setAttribute('aria-label', `${l} 필터 지우기`);
      return b;
    }));
  };

  $('#tl').addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    st.era = st.era === b.dataset.era ? '' : b.dataset.era!;
    render();
    $('#catalog').scrollIntoView();
  });
  $('.tabs').addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    st.view = b.dataset.v!;
    try { localStorage.setItem('paleo-view', st.view); } catch (e) {}
    render();
  });
  $<HTMLInputElement>('#q').addEventListener('input', (e) => { st.q = (e.target as HTMLInputElement).value.trim(); render(); });
  $<HTMLSelectElement>('#fg').addEventListener('change', (e) => { st.g = (e.target as HTMLSelectElement).value; render(); });
  $('#tagbar').addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-tag]');
    if (!b) return;
    const t = b.dataset.tag!;
    if (tags.has(t)) tags.delete(t); else tags.add(t);
    render();
  });
  $<HTMLSelectElement>('#fs').addEventListener('change', (e) => { st.s = (e.target as HTMLSelectElement).value; render(); });
  $('#af').addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    const c = b.dataset.clear!;
    if (c.startsWith('tag:')) { tags.delete(c.slice(4)); render(); return; }
    const k = c as keyof typeof st;
    st[k] = '';
    const field = { q: '#q', g: '#fg', s: '#fs' }[k as string];
    if (field) $<HTMLInputElement>(field).value = '';
    render();
  });
  render();
  if (tags.size) $('#catalog').scrollIntoView();
}
