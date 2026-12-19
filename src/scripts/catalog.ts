/**
 * 홈 도감: 조건이 없으면 무리별·시대별·계통수 둘러보기를, 조건이 있으면 맞는 항목만 카드로 그린다.
 * 카드 자료는 /catalog.json 에서 처음 필요할 때 한 번 받는다. 지도 점(data-id)도 같은 조건으로 숨긴다.
 */
type Tag = [string, string, number];
type Item = {
  id: string; ko: string; sci: string; era: string; grp: string; sil: string; art: number; big: string; sub: string; c: string[];
  kid: string; ma: string; loc: string; size: string; tier: number; np: number; tags: Tag[]; note: string; t: string;
};
type Ctx = { src: string; sp: string; art: string; eras: Record<string, [string, string]>; bigs: [string, string, [string, string][], string][]; tier: string[] };

const PAGE = 60;

export function initCatalog() {
  const ctx: Ctx = JSON.parse(document.getElementById('cat-ctx')!.textContent || '{}');
  const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
  const params = new URLSearchParams(location.search);
  const st = { era: '', q: '', b: params.get('g') ?? '', sub: '', s: '', view: 'grp', shown: PAGE };
  const tags = new Set<string>(params.getAll('tag'));
  try { const v = localStorage.getItem('paleo-view2'); if (v === 'grp' || v === 'era' || v === 'tree') st.view = v; } catch (e) {}

  let items: Item[] | null = null;
  let loading: Promise<Item[]> | null = null;
  const load = () => (loading ??= fetch(ctx.src).then((r) => r.json()).then((x: Item[]) => (items = x)));

  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
  const active = () => !!(st.era || st.q || st.b || st.s || tags.size);

  const tagOk = (have: Tag[]) => {
    const byGroup = new Map<string, string[]>();
    tags.forEach((t) => { const g = t.split(':')[0]; byGroup.set(g, [...(byGroup.get(g) ?? []), t]); });
    const hv = have.map(([k, v]) => `${k}:${v}`);
    return [...byGroup.values()].every((want) => want.some((t) => hv.includes(t)));
  };
  const match = (d: Item) =>
    (!st.era || d.era === st.era) &&
    (!st.b || d.big === st.b) &&
    (!st.sub || (st.sub === '-' ? !d.sub : d.sub === st.sub)) &&
    (!st.s || String(d.tier) === st.s) &&
    (!tags.size || tagOk(d.tags)) &&
    (!st.q || d.t.includes(st.q.toLowerCase()));

  const card = (d: Item) => {
    const [en, ec] = ctx.eras[d.era];
    const tt = d.tags.map(([, v, dis]) => `<span class="${dis ? 'tt dis' : 'tt'}"${dis ? ` title="${esc(d.note)}"` : ''}>#${esc(v)}${dis ? '?' : ''}</span>`).join('');
    return `<a class="card" href="${ctx.sp}${d.id}/" data-id="${d.id}">
      <div class="pic" style="background:${ec}">${d.art ? `<img src="${ctx.art}${d.id}.svg" alt="" loading="lazy" decoding="async" width="200" height="100">` : `<svg viewBox="0 0 200 100" aria-hidden="true"><use href="#sil-${d.sil}"></use></svg>`}</div>
      <div class="tx"><h3>${esc(d.ko)}</h3><div class="sub"><i class="sci">${esc(d.sci)}</i></div>
        <p class="kidonly">${esc(d.kid)}</p><p class="proonly">${esc(d.ma)} · ${esc(d.loc)}</p>
        <div class="tags"><span class="tag">${en}</span><span class="tag">${esc(d.grp)}</span>${d.size ? `<span class="tag">${esc(d.size)}</span>` : ''}${d.tier ? `<span class="tag">표본 ${ctx.tier[d.tier]}</span>` : ''}<span class="tag proonly">논문 ${d.np}편</span></div>
        <div class="tags ttags">${tt}</div></div></a>`;
  };

  /** 세부 무리 목록을 고른 큰 무리에 맞춘다 */
  const fillSubs = () => {
    const sel = $<HTMLSelectElement>('#fsub');
    const b = ctx.bigs.find(([k]) => k === st.b);
    sel.hidden = !b || !b[2].length;
    if (!b) { st.sub = ''; return; }
    const counts = new Map<string, number>();
    items?.forEach((d) => d.big === st.b && counts.set(d.sub || '-', (counts.get(d.sub || '-') ?? 0) + 1));
    const opts = [...b[2], ['-', b[3]] as [string, string]].filter(([k]) => !items || counts.get(k));
    sel.replaceChildren(new Option('세부 무리 전체', ''), ...opts.map(([k, n]) => new Option(items ? `${n} (${counts.get(k)})` : n, k)));
    if (!opts.some(([k]) => k === st.sub)) st.sub = '';
    sel.value = st.sub;
  };

  const chips = () => {
    const out: [string, string][] = [];
    if (st.era) out.push(['era', ctx.eras[st.era][0]]);
    if (st.b) out.push(['b', ctx.bigs.find(([k]) => k === st.b)![1]]);
    if (st.sub) out.push(['sub', $<HTMLSelectElement>('#fsub').selectedOptions[0]?.text.replace(/ \(\d+\)$/, '') ?? '']);
    tags.forEach((t) => out.push(['tag:' + t, '#' + t.split(':')[1]]));
    if (st.s) out.push(['s', '표본 ' + ctx.tier[+st.s]]);
    if (st.q) out.push(['q', `"${st.q}"`]);
    $('#af').replaceChildren(...out.map(([k, l]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.clear = k; b.textContent = `${l} ✕`; b.setAttribute('aria-label', `${l} 필터 지우기`);
      return b;
    }));
    document.querySelectorAll<HTMLButtonElement>('#tagbar [data-tag]').forEach((b) => b.setAttribute('aria-pressed', String(tags.has(b.dataset.tag!))));
    document.querySelectorAll<HTMLButtonElement>('#tl button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.era === st.era)));
    $<HTMLSelectElement>('#fe').value = st.era;
    $<HTMLSelectElement>('#fb').value = st.b;
  };

  const render = () => {
    chips();
    document.querySelectorAll<HTMLButtonElement>('#browse .tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === st.view)));
    document.querySelectorAll<HTMLElement>('#browse [data-view]').forEach((v) => (v.hidden = v.dataset.view !== st.view));
    const on = active();
    const inTree = on && st.view === 'tree';
    $('#browse').classList.toggle('filtered', inTree);
    // 계통수 보기에서는 조건이 있어도 나무에 숫자로 보여 준다
    $('#results').hidden = !on || inTree;
    $('#browse').hidden = on && !inTree;
    if (!on) {
      $('#empty').hidden = true;
      document.querySelectorAll<SVGElement>('.wmap .dot[data-id]').forEach((p) => p.removeAttribute('hidden'));
      document.querySelectorAll<HTMLElement>('[data-era-key]').forEach((s) => (s.hidden = false));
      treeCounts(null);
      return;
    }
    if (!items) { $('#rcount').textContent = '불러오는 중…'; $('#results').hidden = false; load().then(() => { fillSubs(); render(); }); return; }
    const ok = items.filter(match);
    const okIds = new Set(ok.map((d) => d.id));
    treeCounts(inTree ? ok : null);
    $('#empty').hidden = ok.length > 0 || inTree;
    $('#rcount').textContent = `${ok.length}종${ok.length > st.shown ? ` 가운데 ${st.shown}종을 보여 줘요` : ''}`;
    $('#rgrid').innerHTML = ok.slice(0, st.shown).map(card).join('');
    $('#rmore').hidden = ok.length <= st.shown;
    $('#rmore').textContent = `더 보기 (${Math.min(PAGE, ok.length - st.shown)}종 더)`;
    document.querySelectorAll<SVGElement>('.wmap .dot[data-id]').forEach((p) => p.toggleAttribute('hidden', !okIds.has(p.dataset.id!)));
    const eraOn = new Set(ok.map((d) => d.era));
    document.querySelectorAll<HTMLElement>('[data-era-key]').forEach((s) => (s.hidden = !eraOn.has(s.dataset.eraKey!)));
  };

  /** 계통수 가지 옆 종 수. list 가 없으면 처음 숫자로 되돌린다 */
  const treeCounts = (list: Item[] | null) => {
    document.querySelectorAll<HTMLElement>('.node[data-clade]').forEach((n) => {
      const span = n.querySelector('.cnt span')!;
      n.dataset.total ??= span.textContent!;
      const c = list ? list.filter((d) => d.c.includes(n.dataset.clade!)).length : +n.dataset.total;
      span.textContent = String(c);
      n.classList.toggle('dim', c === 0);
    });
  };

  const reset = () => { st.shown = PAGE; render(); };
  $('#tl').addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    st.era = st.era === b.dataset.era ? '' : b.dataset.era!;
    reset();
    $('#catalog').scrollIntoView();
  });
  $('#browse .tabs').addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    st.view = b.dataset.v!;
    try { localStorage.setItem('paleo-view2', st.view); } catch (e) {}
    render();
  });
  $('#browse').addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-era-pick]');
    if (!b) return;
    st.era = b.dataset.eraPick!;
    reset();
  });
  let qt = 0;
  $<HTMLInputElement>('#q').addEventListener('input', (e) => {
    clearTimeout(qt);
    qt = window.setTimeout(() => { st.q = (e.target as HTMLInputElement).value.trim(); reset(); }, 150);
  });
  $<HTMLInputElement>('#q').addEventListener('focus', () => load(), { once: true });
  $<HTMLSelectElement>('#fe').addEventListener('change', (e) => { st.era = (e.target as HTMLSelectElement).value; reset(); });
  $<HTMLSelectElement>('#fb').addEventListener('change', (e) => { st.b = (e.target as HTMLSelectElement).value; st.sub = ''; fillSubs(); reset(); });
  $<HTMLSelectElement>('#fsub').addEventListener('change', (e) => { st.sub = (e.target as HTMLSelectElement).value; reset(); });
  $<HTMLSelectElement>('#fs').addEventListener('change', (e) => { st.s = (e.target as HTMLSelectElement).value; reset(); });
  $('#tagbar').addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-tag]');
    if (!b) return;
    const t = b.dataset.tag!;
    if (tags.has(t)) tags.delete(t); else tags.add(t);
    reset();
  });
  $('#rmore').addEventListener('click', () => { st.shown += PAGE; render(); });
  $('#af').addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    const c = b.dataset.clear!;
    if (c.startsWith('tag:')) tags.delete(c.slice(4));
    else if (c === 'b') { st.b = ''; st.sub = ''; fillSubs(); }
    else if (c === 'sub') { st.sub = ''; $<HTMLSelectElement>('#fsub').value = ''; }
    else if (c === 'q') { st.q = ''; $<HTMLInputElement>('#q').value = ''; }
    else if (c === 'era') st.era = '';
    else if (c === 's') { st.s = ''; $<HTMLSelectElement>('#fs').value = ''; }
    reset();
  });
  fillSubs();
  render();
  if (tags.size || st.b) { $<HTMLDetailsElement>('.tagbox').open = tags.size > 0; $('#catalog').scrollIntoView(); }
}
