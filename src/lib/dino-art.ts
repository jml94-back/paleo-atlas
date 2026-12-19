/**
 * 공룡 그림 엔진. 몸의 비율(다리, 몸통, 목, 꼬리)과 머리 모양, 장식(볏·뿔·프릴·골판·돛·곤봉·깃털)을
 * 조합해 200x100 viewBox 옆모습 그림을 만든다. 복원도가 아니라 종의 특징을 살린 단순화 그림이다.
 * 모델 좌표는 y가 위로(땅 y=0), 머리는 오른쪽. 마지막에 화면 좌표로 뒤집어 맞춘다.
 */

type V = [number, number];
type Pt = [number, number, number?]; // 세 번째 값 1 = 뾰족한 꼭짓점

export type HeadKind =
  | 'thero' | 'tyran' | 'abeli' | 'slim' | 'spino' | 'drom' | 'beak' | 'ovi' | 'sauro' | 'brachio' | 'diplo'
  | 'niger' | 'titan' | 'box' | 'orni' | 'iguan' | 'duck' | 'dome' | 'cera' | 'psitta' | 'ankylo' | 'stego' | 'deino';

type Sail = { t0: number; t1: number; h: number; shape?: 'arc' | 'm' | 'flat' | 'hump' | 'front' };
export type Orn = {
  // 머리
  crest?: { t: 'tube' | 'helmet' | 'hatchet' | 'spike' | 'twin' | 'nasal' | 'cockatoo' | 'fan' | 'comb' | 'bump'; h?: number; len?: number; x0?: number; x1?: number };
  brow?: number; // 눈 위 뿔 길이 (머리 길이 비)
  browA?: number; // 눈 위 뿔 각도(도, 0=앞, 90=위)
  nose?: number; // 코뿔 길이
  noseA?: number;
  noseW?: number;
  frill?: { s: number; shape?: 'round' | 'long' | 'short' | 'square'; spikes?: number; spikeL?: number; hooks?: boolean; rim?: boolean };
  knobs?: number; // 박치기공룡 머리 뒤 돌기 크기
  cheek?: number; // 뺨 뿔
  tusk?: boolean;
  // 몸
  plates?: { n: number; h: number; t0?: number; t1?: number; shape?: 'round' | 'pointed' | 'spike' | 'diamond'; spikeTail?: number };
  sail?: Sail;
  sail2?: Sail; // 두 번째 돛 (꼬리 지느러미 등)
  spines?: { t0: number; t1: number; h: number; n: number; lean?: number; fwd?: boolean };
  osteo?: { t0: number; t1: number; n: number; s: number; rows?: number };
  sideSpikes?: { n: number; s: number; t0?: number; t1?: number };
  shoulderSpike?: number;
  club?: number; // 꼬리 곤봉 크기
  thag?: { n: number; s: number }; // 꼬리 가시
  tailKnob?: number; // 용각류 꼬리 곤봉
  hump?: { t: number; h: number };
  // 깃털·손발
  feather?: 0 | 1 | 2 | 3; // 1 솜털, 2 깃털 날개·꼬리깃, 3 큰 날개(미크로랍토르 뒷다리 날개 포함)
  quills?: number; // 꼬리 위 강모 (프시타코사우루스)
  sickle?: boolean;
  thumb?: number; // 엄지 가시/발톱
  claws?: number; // 손톱 길이 (테리지노사우루스)
  bigEye?: boolean;
};

export type Plan = {
  pose: 'bi' | 'quad';
  legH: number; legW: number; footL: number;
  bodyL: number; bodyD: number; arch: number; // 어깨 높이 - 엉덩이 높이 (두 발)
  foreH: number; foreW: number; // 네 발일 때 앞다리 길이
  neckL: number; neckA: number; neckW: number; neckS: number; // neckS = 목의 S자 휨
  head: HeadKind; headL: number; headA: number; headH: number; // headH = 머리 높이 배율
  tailL: number; tailW: number; tailA: number; tailC: number; // tailA 꼬리 각도(+는 위로), tailC 끝의 휨
  armL: number; armW: number;
  stride: number; // 걸음 폭 (0 서 있음)
  orn: Orn;
};

export type Art = {
  far: string; // 먼 쪽 다리 (흐리게)
  body: string; // 몸 전체
  eye: [number, number, number];
  parts: Record<string, string>; // 부위별 path (발견 부위 그림용)
};

/* ---------- 작은 기하 함수 ---------- */
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
const len = (a: V) => Math.hypot(a[0], a[1]) || 1e-9;
const norm = (a: V): V => mul(a, 1 / len(a));
const perp = (a: V): V => [-a[1], a[0]]; // 왼쪽(+90°)
const rad = (d: number) => (d * Math.PI) / 180;
const dir = (deg: number): V => [Math.cos(rad(deg)), Math.sin(rad(deg))];
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Catmull-Rom 곡선 위 n개 점 */
function spline(ctrl: V[], n: number): V[] {
  if (ctrl.length === 2) return Array.from({ length: n }, (_, i) => lerp(ctrl[0], ctrl[1], i / (n - 1)));
  const P = [sub(mul(ctrl[0], 2), ctrl[1]), ...ctrl, sub(mul(ctrl[ctrl.length - 1], 2), ctrl[ctrl.length - 2])];
  const out: V[] = [];
  const segs = ctrl.length - 1;
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * segs;
    const s = Math.min(segs - 1, Math.floor(u));
    const t = u - s;
    const [p0, p1, p2, p3] = [P[s], P[s + 1], P[s + 2], P[s + 3]];
    const t2 = t * t, t3 = t2 * t;
    const f = (k: 0 | 1) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
    out.push([f(0), f(1)]);
  }
  return out;
}
const interp = (ws: number[], t: number) => {
  const u = t * (ws.length - 1);
  const i = Math.min(ws.length - 2, Math.floor(u));
  return ws[i] + (ws[i + 1] - ws[i]) * (u - i);
};

type Line = { p: V; n: V; w: number }[];
/** 중심선과 굵기 → 선 정보 */
function centerline(ctrl: V[], ws: number[], n = 14): Line {
  const pts = spline(ctrl, n);
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    return { p, n: norm(perp(sub(b, a))), w: interp(ws, i / (n - 1)) };
  });
}
/** 굵기가 변하는 관(목·꼬리·다리) 다각형 */
function tube(ctrl: V[], ws: number[], n = 14, sharpEnd = false): Pt[] {
  const L = centerline(ctrl, ws, n);
  const left = L.map(({ p, n: nn, w }) => add(p, mul(nn, w / 2)) as Pt);
  const right = L.map(({ p, n: nn, w }) => add(p, mul(nn, -w / 2)) as Pt).reverse();
  const end = L[L.length - 1];
  const tip: Pt[] = sharpEnd ? [[...add(end.p, mul(norm(sub(end.p, L[L.length - 2].p)), end.w * 0.3)), 1] as Pt] : [add(end.p, mul(norm(sub(end.p, L[L.length - 2].p)), end.w * 0.45)) as Pt];
  const st = L[0];
  const back: Pt = add(st.p, mul(norm(sub(st.p, L[1].p)), st.w * 0.4)) as Pt;
  return [...left, ...tip, ...right, back];
}
function ellipse(c: V, rx: number, ry: number, rot = 0, n = 12): Pt[] {
  const r = rad(rot);
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)] as Pt;
  });
}
/** 밑변 두 점과 끝점으로 된 가시 */
const spike = (a: V, b: V, tip: V): Pt[] => [a as Pt, [tip[0], tip[1], 1], b as Pt];
/** 휘어진 가시: 밑동 중심, 방향 각도, 길이, 밑 너비, 휨 */
function horn(base: V, ang: number, L: number, w: number, bend = 0): Pt[] {
  const d = dir(ang), nn = perp(d);
  const mid = add(add(base, mul(d, L * 0.55)), mul(nn, bend * L));
  const tip = add(add(base, mul(d, L)), mul(nn, bend * L * 1.6));
  return [add(base, mul(nn, w / 2)) as Pt, add(mid, mul(nn, w * 0.22)) as Pt, [tip[0], tip[1], 1], add(mid, mul(nn, -w * 0.22)) as Pt, add(base, mul(nn, -w / 2)) as Pt];
}

const area = (p: Pt[]) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);

/* ---------- 머리 모양 (x 앞쪽 0~1, y 위) ---------- */
const HEADS: Record<HeadKind, { p: Pt[]; eye: V; top: V; snout: V }> = {
  thero: { p: [[-0.05, 0.04], [0.04, 0.27], [0.32, 0.31], [0.68, 0.23], [0.96, 0.12], [1, -0.02, 1], [0.86, -0.12], [0.5, -0.19], [0.18, -0.26], [0, -0.17]], eye: [0.24, 0.16], top: [0.3, 0.3], snout: [0.85, 0.15] },
  tyran: { p: [[-0.06, 0.06], [0.03, 0.34], [0.34, 0.37], [0.7, 0.27], [0.96, 0.15], [1, -0.05, 1], [0.84, -0.17], [0.45, -0.27], [0.14, -0.38], [0, -0.22]], eye: [0.22, 0.22], top: [0.3, 0.36], snout: [0.85, 0.2] },
  abeli: { p: [[-0.06, 0.04], [0.05, 0.4], [0.38, 0.43], [0.78, 0.32], [1, 0.08, 1], [0.94, -0.13], [0.55, -0.26], [0.15, -0.36], [0, -0.2]], eye: [0.3, 0.26], top: [0.32, 0.43], snout: [0.85, 0.25] },
  slim: { p: [[-0.04, 0.04], [0.06, 0.2], [0.38, 0.2], [0.74, 0.12], [1, 0.04, 1], [0.97, -0.05], [0.6, -0.11], [0.2, -0.18], [0, -0.12]], eye: [0.22, 0.1], top: [0.3, 0.2], snout: [0.8, 0.11] },
  spino: { p: [[-0.04, 0.05], [0.07, 0.2], [0.28, 0.2], [0.52, 0.1], [0.84, 0.07], [1, 0.08], [1.01, -0.04, 1], [0.8, -0.06], [0.52, -0.08], [0.24, -0.16], [0, -0.12]], eye: [0.17, 0.12], top: [0.22, 0.2], snout: [0.7, 0.09] },
  drom: { p: [[-0.04, 0.05], [0.08, 0.22], [0.42, 0.2], [0.78, 0.15], [1, 0.12, 1], [0.97, 0.02], [0.6, -0.1], [0.2, -0.17], [0, -0.12]], eye: [0.24, 0.12], top: [0.3, 0.22], snout: [0.85, 0.15] },
  beak: { p: [[-0.06, 0.05], [0.03, 0.26], [0.3, 0.31], [0.55, 0.2], [0.84, 0.06], [1, -0.03, 1], [0.74, -0.1], [0.4, -0.14], [0.1, -0.16], [0, -0.1]], eye: [0.25, 0.13], top: [0.3, 0.3], snout: [0.8, 0.07] },
  ovi: { p: [[-0.06, 0.05], [0.04, 0.34], [0.34, 0.42], [0.68, 0.35], [0.94, 0.15], [1, -0.1, 1], [0.84, -0.26], [0.58, -0.32], [0.28, -0.3], [0, -0.18]], eye: [0.3, 0.2], top: [0.45, 0.41], snout: [0.85, 0.25] },
  sauro: { p: [[-0.06, 0.05], [0.04, 0.3], [0.4, 0.34], [0.74, 0.25], [1, 0.08], [0.98, -0.1], [0.6, -0.2], [0.2, -0.22], [0, -0.15]], eye: [0.32, 0.18], top: [0.4, 0.34], snout: [0.85, 0.2] },
  brachio: { p: [[-0.06, 0.05], [0.04, 0.3], [0.22, 0.5], [0.44, 0.53], [0.6, 0.36], [0.84, 0.22], [1, 0.08], [0.98, -0.12], [0.6, -0.22], [0.2, -0.22], [0, -0.15]], eye: [0.22, 0.22], top: [0.4, 0.5], snout: [0.85, 0.2] },
  diplo: { p: [[-0.06, 0.05], [0.04, 0.25], [0.3, 0.28], [0.6, 0.18], [1, 0.1], [1, -0.08], [0.6, -0.14], [0.2, -0.18], [0, -0.12]], eye: [0.2, 0.15], top: [0.3, 0.28], snout: [0.85, 0.12] },
  niger: { p: [[-0.06, 0.05], [0.04, 0.24], [0.34, 0.2], [0.78, 0.14], [1, 0.2], [1.03, -0.14, 1], [0.8, -0.12], [0.4, -0.16], [0, -0.12]], eye: [0.22, 0.13], top: [0.3, 0.2], snout: [0.9, 0.1] },
  titan: { p: [[-0.06, 0.05], [0.04, 0.32], [0.34, 0.37], [0.7, 0.23], [1, 0.08], [0.98, -0.1], [0.6, -0.18], [0.2, -0.22], [0, -0.15]], eye: [0.3, 0.2], top: [0.35, 0.36], snout: [0.85, 0.15] },
  box: { p: [[-0.06, 0.05], [0.04, 0.35], [0.3, 0.46], [0.6, 0.38], [0.94, 0.18], [1, -0.1], [0.6, -0.2], [0.2, -0.22], [0, -0.15]], eye: [0.3, 0.24], top: [0.35, 0.45], snout: [0.85, 0.2] },
  orni: { p: [[-0.06, 0.05], [0.04, 0.28], [0.34, 0.3], [0.7, 0.15], [1, 0.0, 1], [0.94, -0.1], [0.6, -0.15], [0.2, -0.2], [0, -0.12]], eye: [0.3, 0.15], top: [0.35, 0.3], snout: [0.8, 0.1] },
  iguan: { p: [[-0.06, 0.05], [0.04, 0.3], [0.34, 0.32], [0.74, 0.22], [1, 0.1], [1, -0.12], [0.6, -0.2], [0.2, -0.24], [0, -0.15]], eye: [0.28, 0.17], top: [0.4, 0.31], snout: [0.85, 0.18] },
  duck: { p: [[-0.06, 0.05], [0.04, 0.3], [0.3, 0.3], [0.58, 0.18], [0.84, 0.12], [1, 0.11], [1.03, -0.06], [0.86, -0.1], [0.6, -0.15], [0.25, -0.26], [0, -0.18]], eye: [0.24, 0.16], top: [0.3, 0.3], snout: [0.7, 0.16] },
  dome: { p: [[-0.1, 0.03], [-0.07, 0.34], [0.12, 0.56], [0.4, 0.57], [0.62, 0.3], [0.86, 0.14], [1, 0, 1], [0.88, -0.12], [0.5, -0.2], [0.1, -0.22], [0, -0.12]], eye: [0.42, 0.18], top: [0.25, 0.57], snout: [0.85, 0.12] },
  cera: { p: [[-0.06, 0.1], [0.1, 0.35], [0.4, 0.38], [0.7, 0.32], [0.94, 0.15], [1.04, -0.14, 1], [0.84, -0.31], [0.5, -0.33], [0.15, -0.3], [0, -0.15]], eye: [0.34, 0.2], top: [0.36, 0.38], snout: [0.74, 0.3] },
  psitta: { p: [[-0.06, 0.08], [0.06, 0.36], [0.36, 0.42], [0.7, 0.34], [0.95, 0.12], [1, -0.14, 1], [0.84, -0.3], [0.5, -0.3], [0.14, -0.28], [0, -0.14]], eye: [0.32, 0.2], top: [0.36, 0.4], snout: [0.8, 0.25] },
  ankylo: { p: [[-0.06, 0.05], [-0.02, 0.26], [0.3, 0.32], [0.7, 0.24], [1, 0.08], [0.98, -0.12], [0.6, -0.2], [0.2, -0.24], [0, -0.18]], eye: [0.34, 0.15], top: [0.35, 0.31], snout: [0.85, 0.15] },
  stego: { p: [[-0.04, 0.05], [0.05, 0.2], [0.4, 0.2], [0.75, 0.12], [1, 0.02], [0.95, -0.08], [0.5, -0.12], [0.1, -0.15], [0, -0.1]], eye: [0.3, 0.1], top: [0.4, 0.2], snout: [0.85, 0.08] },
  deino: { p: [[-0.04, 0.04], [0.06, 0.2], [0.3, 0.2], [0.55, 0.1], [0.8, 0.06], [1, 0.1], [1.03, -0.06], [0.85, -0.1], [0.55, -0.1], [0.2, -0.17], [0, -0.12]], eye: [0.2, 0.12], top: [0.3, 0.2], snout: [0.7, 0.09] },
};

/* ---------- path 문자열 ---------- */
const f1 = (x: number) => (Math.round(x * 10) / 10).toString();
function toPath(poly: Pt[], tr: (p: V) => V): string {
  const p = poly.map((q) => [...tr([q[0], q[1]]), q[2] ?? 0] as Pt);
  if (area(p) < 0) p.reverse(); // 모두 같은 방향으로 → nonzero로 합쳐짐
  const n = p.length;
  const mid = (a: Pt, b: Pt) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(p[n - 1], p[0]);
  let d = `M${f1(m0[0])} ${f1(m0[1])}`;
  for (let i = 0; i < n; i++) {
    const v = p[i], m = mid(v, p[(i + 1) % n]);
    d += v[2] ? `L${f1(v[0])} ${f1(v[1])}L${f1(m[0])} ${f1(m[1])}` : `Q${f1(v[0])} ${f1(v[1])} ${f1(m[0])} ${f1(m[1])}`;
  }
  return d + 'Z';
}

/* ---------- 그리기 ---------- */
export function drawDino(P: Plan): Art {
  const O = P.orn;
  const shapes: { part: string; far?: boolean; poly: Pt[] }[] = [];
  const put = (part: string, poly: Pt[], far = false) => shapes.push({ part, poly, far });

  const quad = P.pose === 'quad';
  const H: V = [0, P.legH]; // 엉덩이
  const shoulderY = quad ? P.foreH + P.bodyD * 0.12 : P.legH + P.arch;
  const S: V = [P.bodyL, shoulderY];

  /* 몸통 */
  const bodyMid: V = [P.bodyL * 0.48, (H[1] + S[1]) / 2 - P.bodyD * 0.06];
  const bodyBack: V = [-P.bodyL * 0.22, H[1] + P.bodyD * 0.05];
  const bodyFront: V = add(S, [P.bodyL * 0.08, 0]);
  const torso = centerline([bodyBack, bodyMid, bodyFront], [P.bodyD * 0.7, P.bodyD, P.bodyD * 0.72], 12);
  put('body', tube([bodyBack, bodyMid, bodyFront], [P.bodyD * 0.7, P.bodyD, P.bodyD * 0.72], 12));

  /* 목 */
  const nd = dir(P.neckA);
  const neck0: V = add(S, [P.bodyL * 0.06, P.bodyD * 0.08]);
  const neck2: V = add(neck0, mul(nd, P.neckL));
  const neck1: V = add(add(neck0, mul(nd, P.neckL * 0.5)), mul(perp(nd), P.neckS * P.neckL));
  const hW = P.headL * 0.42 * P.headH;
  const neckWs = [P.neckW, (P.neckW + hW) / 2 * 0.9, hW * 0.85];
  const neck = centerline([neck0, neck1, neck2], neckWs, 12);
  put('neck', tube([neck0, neck1, neck2], neckWs, 12));

  /* 머리 */
  const hd = dir(-P.headA + (P.neckA > 60 ? 0 : 0));
  const ha = Math.atan2(hd[1], hd[0]);
  const hs = P.headL;
  const headOrigin: V = add(neck2, mul(hd, -hs * 0.08));
  const hp = (q: V): V => {
    const x = q[0] * hs, y = q[1] * hs * P.headH;
    return [headOrigin[0] + x * Math.cos(ha) - y * Math.sin(ha), headOrigin[1] + x * Math.sin(ha) + y * Math.cos(ha)];
  };
  const hpa = (q: V) => hp(q); // alias
  const H0 = HEADS[P.head];
  put('head', H0.p.map((q) => [...hp([q[0], q[1]]), q[2]] as Pt));
  const eye = hp(H0.eye);
  const angH = (deg: number) => (ha * 180) / Math.PI + deg; // 머리 기준 각도 → 모델 각도

  /* 꼬리 */
  const td = dir(180 + P.tailA);
  const tail0: V = add(bodyBack, [P.bodyL * 0.05, P.bodyD * 0.02]);
  const tail1: V = add(tail0, mul(td, P.tailL * 0.45));
  const tail2: V = add(add(tail0, mul(td, P.tailL)), [0, P.tailC * P.tailL]);
  const tailWs = [P.tailW, P.tailW * 0.5, P.tailW * 0.1];
  const tail = centerline([tail0, tail1, tail2], tailWs, 14);
  put('tail', tube([tail0, tail1, tail2], tailWs, 14));

  /* 등줄기: 꼬리 끝 → 엉덩이 → 어깨 → 목 끝 (위쪽 가장자리) */
  const topOf = (L: Line, rev = false) => (rev ? [...L].reverse() : L).map(({ p, n, w }) => ({ p: add(p, mul(n, (rev ? -1 : 1) * w / 2)), n: rev ? mul(n, -1) : n, w }));
  const dorsal = [...topOf(tail, true), ...topOf(torso), ...topOf(neck)];
  // 꼬리는 머리 반대로 가므로 왼쪽(+)이 아래, 뒤집어서 위쪽을 쓴다
  const segLen: number[] = [0];
  for (let i = 1; i < dorsal.length; i++) segLen.push(segLen[i - 1] + len(sub(dorsal[i].p, dorsal[i - 1].p)));
  const total = segLen[segLen.length - 1];
  const at = (t: number) => {
    const s = t * total;
    let i = segLen.findIndex((v) => v >= s);
    if (i <= 0) i = 1;
    const k = (s - segLen[i - 1]) / Math.max(1e-6, segLen[i] - segLen[i - 1]);
    const p = lerp(dorsal[i - 1].p, dorsal[i].p, k);
    const n = norm(lerp(dorsal[i - 1].n, dorsal[i].n, k));
    return { p, n, w: dorsal[i].w };
  };
  // 부위 경계(등줄기 비율)
  const tTailEnd = segLen[tail.length - 1] / total;
  const tNeck = segLen[tail.length + torso.length - 1] / total;
  const partAt = (t: number) => (t < tTailEnd ? 'tail' : t < tNeck ? 'body' : 'neck');

  /* 다리 */
  const step = P.stride;
  const hindLeg = (far: boolean) => {
    const sw = far ? -step : step; // 앞뒤로 벌림
    const x0 = far ? -P.bodyL * 0.06 : 0;
    const hip: V = [x0, P.legH - P.legW * 0.15];
    if (quad || P.footL < 0.2) {
      // 기둥 다리
      const foot: V = [x0 + sw * P.legH * 0.35, P.legW * 0.12];
      const knee: V = [lerp(hip, foot, 0.5)[0] + P.legH * 0.04, P.legH * 0.5];
      put('hind', tube([hip, knee, foot], [P.legW * 1.15, P.legW * 0.62, P.legW * 0.55], 10), far);
      put('hind', [[foot[0] - P.legW * 0.32, P.legW * 0.15], [foot[0] + P.legW * 0.38, P.legW * 0.15], [foot[0] + P.legW * 0.5, 0, 1], [foot[0] - P.legW * 0.36, 0, 1]], far);
    } else {
      const toe: V = [x0 + sw * P.legH * 0.4 + P.footL * 0.5, 0];
      const ankle: V = [toe[0] - P.footL * 0.55, P.legH * 0.24];
      const knee: V = [x0 + P.legH * 0.2 + sw * P.legH * 0.12, P.legH * 0.52];
      put('hind', tube([add(hip, [P.legW * 0.1, P.legW * 0.2]), knee], [P.legW * 1.5, P.legW * 0.62], 8), far);
      put('hind', tube([knee, lerp(knee, ankle, 0.5), ankle], [P.legW * 0.7, P.legW * 0.45, P.legW * 0.32], 8), far);
      put('hind', tube([ankle, [ankle[0] + P.footL * 0.3, P.legW * 0.1], toe], [P.legW * 0.3, P.legW * 0.22, P.legW * 0.12], 8, true), far);
      put('hind', tube([[ankle[0] + P.footL * 0.15, P.legW * 0.1], [ankle[0] - P.footL * 0.15, 0.01]], [P.legW * 0.14, P.legW * 0.06], 4, true), far); // 뒤 발가락
      if (O.sickle) put('hind', horn([ankle[0] + P.footL * 0.32, P.legW * 0.18], 70, P.footL * 0.55, P.legW * 0.12, -0.35), far);
    }
  };
  const foreLeg = (far: boolean) => {
    const sw = far ? step : -step;
    const x0 = P.bodyL * (far ? 0.9 : 0.97);
    const sh: V = [x0, S[1] - P.bodyD * 0.1];
    if (quad) {
      const foot: V = [x0 + sw * P.foreH * 0.35, P.foreW * 0.12];
      const elbow: V = [lerp(sh, foot, 0.5)[0] - P.foreH * 0.05, P.foreH * 0.48];
      put('fore', tube([sh, elbow, foot], [P.foreW * 1.1, P.foreW * 0.6, P.foreW * 0.5], 10), far);
      put('fore', [[foot[0] - P.foreW * 0.3, P.foreW * 0.15], [foot[0] + P.foreW * 0.35, P.foreW * 0.15], [foot[0] + P.foreW * 0.42, 0, 1], [foot[0] - P.foreW * 0.32, 0, 1]], far);
      if (O.thumb && !far) put('fore', horn([foot[0] + P.foreW * 0.15, P.foreW * 0.45], 35, O.thumb * P.headL, P.foreW * 0.25, 0.1));
    } else {
      const a = P.armL;
      const sh2: V = [x0 - P.bodyL * 0.02, S[1] - P.bodyD * 0.18];
      const elbow: V = add(sh2, [-a * 0.15 + sw * a * 0.1, -a * 0.48]);
      const hand: V = add(elbow, [a * 0.42, -a * 0.12 - (O.feather && O.feather >= 2 ? 0 : a * 0.1)]);
      if (O.feather && O.feather >= 2) {
        // 깃털 날개: 팔 뒤로 늘어진 깃
        const fl = a * (O.feather === 3 ? 1.05 : 0.7);
        put('fore', [sh2 as Pt, elbow as Pt, hand as Pt, [hand[0] - fl * 0.2, hand[1] - fl * 0.32, 1], [elbow[0] - fl * 0.2, elbow[1] - fl * 0.36, 1], [elbow[0] - fl * 0.6, elbow[1] - fl * 0.2, 1], [sh2[0] - fl * 0.5, sh2[1] - fl * 0.1, 1]], far);
      }
      put('fore', tube([sh2, elbow, hand], [P.armW, P.armW * 0.65, P.armW * 0.45], 8), far);
      const cl = (O.claws ?? 0.12) * a * 0.45 + P.armW * 0.25;
      for (let k = 0; k < (O.claws && O.claws > 0.3 ? 3 : 2); k++)
        put('fore', horn(add(hand, [0, -k * P.armW * 0.25]), -60 - k * 12, cl, P.armW * (O.claws && O.claws > 0.3 ? 0.6 : 0.35), -0.3), far);
      if (O.thumb && !far) put('fore', horn(add(hand, [0, P.armW * 0.2]), 50, O.thumb * P.headL, P.armW * 0.45, 0.1));
    }
  };
  hindLeg(true); foreLeg(true);
  hindLeg(false); foreLeg(false);

  /* ----- 몸 장식 ----- */
  for (const SL of [O.sail, O.sail2]) {
    if (!SL) continue;
    const { t0, t1, h, shape = 'arc' } = SL;
    const N = 16; const top: Pt[] = []; const base: Pt[] = [];
    for (let i = 0; i <= N; i++) {
      const t = t0 + (t1 - t0) * (i / N);
      const { p, n } = at(t);
      const u = i / N;
      const prof = shape === 'm' ? 0.75 + 0.25 * Math.sin(u * Math.PI * 2 - Math.PI / 2) * -1 * (u > 0.1 && u < 0.9 ? 1 : 0) : shape === 'flat' ? 1 : shape === 'front' ? Math.sin(Math.PI * Math.pow(u, 0.7)) : 1;
      const env = shape === 'flat' ? Math.min(1, Math.sin(Math.PI * u) * 2.2) : shape === 'hump' ? Math.sin(Math.PI * u) ** 0.8 : Math.sin(Math.PI * u) ** 0.6;
      const hh = h * env * prof * P.bodyD;
      base.push([p[0] - n[0] * P.bodyD * 0.05, p[1] - n[1] * P.bodyD * 0.05]);
      top.push([p[0] + n[0] * hh, p[1] + n[1] * hh]);
    }
    put(partAt((t0 + t1) / 2) === 'body' ? 'sail' : partAt((t0 + t1) / 2), [...base, ...top.reverse()]);
  }
  if (O.hump) {
    const { p, n } = at(O.hump.t);
    const back = at(O.hump.t - 0.07), fwd = at(O.hump.t + 0.035);
    put('body', [back.p as Pt, [p[0] + n[0] * O.hump.h * P.bodyD, p[1] + n[1] * O.hump.h * P.bodyD, 1], fwd.p as Pt, [p[0] - n[0] * 0.05, p[1] - n[1] * 0.05]]);
  }
  if (O.spines) {
    const { t0, t1, h, n: cnt, lean = 35, fwd } = O.spines;
    for (let i = 0; i < cnt; i++) {
      const t = t0 + (t1 - t0) * (i / Math.max(1, cnt - 1));
      const { p, n } = at(t);
      const env = 0.55 + 0.45 * Math.sin(Math.PI * (i + 0.5) / cnt);
      const a = Math.atan2(n[1], n[0]) * 180 / Math.PI + (fwd ? -lean : lean);
      put(partAt(t), horn(sub(p, mul(n, P.neckW * 0.15)), a, h * env * P.neckW * 1.1, P.neckW * 0.12, fwd ? -0.05 : 0.08));
    }
  }
  if (O.plates) {
    const { n: cnt, h, t0 = 0.15, t1 = 0.72, shape = 'round', spikeTail = 0 } = O.plates;
    for (let j = 0; j < cnt * 2 - 1; j++) {
      const farRow = j % 2 === 1;
      const i = j / 2;
      const u = i / Math.max(1, cnt - 1);
      const t = t0 + (t1 - t0) * u;
      const { p, n } = at(t);
      const env = shape === 'spike' ? 0.6 + 0.4 * u : 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u * 1.08)) ** 0.8;
      const isSpike = shape === 'spike' || (spikeTail > 0 && u > 1 - spikeTail);
      const hh = h * env * P.bodyD * (farRow ? 0.85 : 1);
      const t2 = (-0.12 + 0.02 * i);
      const tang = norm(perp(mul(n, -1)));
      const base = sub(p, mul(n, hh * 0.08));
      const wB = hh * (isSpike ? 0.22 : shape === 'pointed' ? 0.6 : shape === 'diamond' ? 0.7 : 0.75);
      if (isSpike) {
        put(partAt(t), horn(base, Math.atan2(n[1], n[0]) * 180 / Math.PI + 35, hh, wB, 0.05), farRow);
      } else {
        const a = add(base, mul(tang, -wB / 2)), b = add(base, mul(tang, wB / 2));
        const tip = add(add(base, mul(n, hh)), mul(tang, -hh * 0.18 + t2 * 0));
        const sh: Pt[] = shape === 'round'
          ? [a as Pt, add(add(a, mul(n, hh * 0.55)), mul(tang, -hh * 0.08)) as Pt, tip as Pt, add(add(b, mul(n, hh * 0.5)), mul(tang, hh * 0.05)) as Pt, b as Pt]
          : shape === 'diamond'
            ? [a as Pt, add(add(base, mul(n, hh * 0.45)), mul(tang, -wB * 0.6)) as Pt, [tip[0], tip[1], 1], add(add(base, mul(n, hh * 0.45)), mul(tang, wB * 0.55)) as Pt, b as Pt]
            : [a as Pt, add(add(a, mul(n, hh * 0.5)), mul(tang, wB * 0.1)) as Pt, [tip[0], tip[1], 1], add(add(b, mul(n, hh * 0.4)), mul(tang, -wB * 0.1)) as Pt, b as Pt];
        put(partAt(t), sh, farRow);
      }
    }
  }
  if (O.osteo) {
    const { t0, t1, n: cnt, s, rows = 1 } = O.osteo;
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < cnt; i++) {
        const t = t0 + (t1 - t0) * ((i + (r % 2) * 0.5) / Math.max(1, cnt - 1));
        if (t > t1) continue;
        const { p, n } = at(t);
        const sz = s * P.bodyD * (r ? 0.75 : 1);
        const base = sub(p, mul(n, r * P.bodyD * 0.16 + sz * 0.3));
        put(partAt(t), horn(base, Math.atan2(n[1], n[0]) * 180 / Math.PI + 8, sz, sz * 1.3, 0));
      }
  }
  if (O.sideSpikes) {
    // 몸통 옆구리에서 앞·옆으로 뻗은 가시 (노도사우루스류)
    const { n: cnt, s } = O.sideSpikes;
    for (let i = 0; i < cnt; i++) {
      const u = 0.62 + 0.36 * (i / Math.max(1, cnt - 1));
      const q = torso[Math.round(u * (torso.length - 1))];
      const base = add(q.p, mul(q.n, q.w * 0.18));
      const L = s * P.bodyD * (0.6 + 0.4 * (i / Math.max(1, cnt - 1)));
      put('body', horn(base, 25 - i * 4, L + q.w * 0.25, s * P.bodyD * 0.35, 0.12));
    }
  }
  if (O.shoulderSpike) {
    const base: V = [P.bodyL * 0.88, S[1] - P.bodyD * 0.05];
    put('body', horn(base, 150, O.shoulderSpike * P.bodyD, P.bodyD * 0.22, -0.12));
  }
  const tailEnd = tail[tail.length - 1];
  if (O.club) {
    const c = tailEnd.p;
    put('tail', ellipse(c, O.club * P.tailW * 0.5, O.club * P.tailW * 0.34, Math.atan2(tail[tail.length - 1].p[1] - tail[tail.length - 3].p[1], tail[tail.length - 1].p[0] - tail[tail.length - 3].p[0]) * 180 / Math.PI));
  }
  if (O.tailKnob) put('tail', ellipse(tailEnd.p, O.tailKnob * P.tailW * 0.4, O.tailKnob * P.tailW * 0.28));
  if (O.thag) {
    for (let i = 0; i < O.thag.n; i++) {
      const t = 0.015 + i * 0.03;
      const { p, n } = at(t);
      const a = Math.atan2(n[1], n[0]) * 180 / Math.PI;
      put('tail', horn(p, a + 25 + i * 8, O.thag.s * P.bodyD, P.tailW * 0.3, 0.08));
      put('tail', horn(p, a + 50 + i * 8, O.thag.s * P.bodyD * 0.8, P.tailW * 0.25, 0.05), true);
    }
  }
  if (O.feather) {
    // 등을 따라 솜털
    const cnt = 26;
    for (let i = 0; i < cnt; i++) {
      const t = 0.03 + 0.94 * (i / (cnt - 1));
      const { p, n } = at(t);
      const s = (t < tTailEnd ? 0.07 : 0.05) * (P.neckW + P.tailW) * (O.feather >= 2 ? 1.2 : 1);
      put(partAt(t), horn(sub(p, mul(n, s * 0.5)), Math.atan2(n[1], n[0]) * 180 / Math.PI + 68, s * 1.9, s * 1.6, 0.1));
    }
    if (O.feather >= 2) {
      // 꼬리 끝 깃털 부채
      const e = tail[tail.length - 1], e2 = tail[tail.length - 5];
      const d = norm(sub(e.p, e2.p));
      const fan = P.tailL * 0.16;
      const nn = perp(d);
      put('tail', [add(e2.p, mul(nn, P.tailW * 0.2)) as Pt, add(add(e.p, mul(d, fan * 0.6)), mul(nn, fan * 0.22)) as Pt, [...add(e.p, mul(d, fan)), 1] as Pt, add(add(e.p, mul(d, fan * 0.6)), mul(nn, -fan * 0.22)) as Pt, add(e2.p, mul(nn, -P.tailW * 0.2)) as Pt]);
    }
    if (O.feather === 3) {
      // 뒷다리 날개
      const ank: V = [P.legH * 0.05, P.legH * 0.3];
      put('hind', [[0, P.legH * 0.9], [ank[0], ank[1]], [ank[0] - P.legH * 0.55, ank[1] + P.legH * 0.05, 1], [-P.legH * 0.4, P.legH * 0.75, 1]], true);
    }
  }
  if (O.quills) {
    for (let i = 0; i < 9; i++) {
      const t = tTailEnd * (0.35 + 0.5 * (i / 8));
      const { p, n } = at(t);
      put('tail', horn(p, Math.atan2(n[1], n[0]) * 180 / Math.PI - 15, O.quills * P.tailW * (0.6 + 0.4 * Math.sin(Math.PI * i / 8)), P.tailW * 0.08, 0.05));
    }
  }

  /* ----- 머리 장식 ----- */
  const C = O.crest;
  if (C) {
    const h = C.h ?? 0.3;
    if (C.t === 'tube') {
      const L = C.len ?? 1.2;
      put('head', tube([hp([0.42, 0.2]), hp([0.1, 0.35 + h * 0.3]), hp([-L * 0.6, 0.38 + h * 0.6])], [0.16 * hs, 0.15 * hs, 0.12 * hs], 10));
    } else if (C.t === 'helmet') {
      put('head', [hp([0.08, 0.2]) as Pt, hp([0.0, 0.2 + h * 0.6]) as Pt, hp([0.2, 0.25 + h]) as Pt, hp([0.45, 0.25 + h * 0.95]) as Pt, hp([0.62, 0.3 + h * 0.4]) as Pt, hp([0.62, 0.2]) as Pt]);
    } else if (C.t === 'hatchet') {
      put('head', [hp([0.1, 0.25]) as Pt, [...hp([-0.25, 0.3 + h * 0.4]), 1] as Pt, hp([0.15, 0.3 + h * 0.6]) as Pt, hp([0.5, 0.3 + h]) as Pt, [...hp([0.72, 0.3 + h * 0.75]), 1] as Pt, hp([0.6, 0.25]) as Pt]);
    } else if (C.t === 'spike') {
      put('head', horn(hp([0.45, 0.22]), angH(160 - (C.len ?? 0) * 20), (C.len ?? 0.55) * hs, 0.14 * hs, 0.05));
    } else if (C.t === 'twin') {
      const x0 = C.x0 ?? 0.2, x1 = C.x1 ?? 0.9;
      const z = (u: number) => lerp([x0, 0.24], [x1, 0.08], u);
      put('head', [hp(z(0)) as Pt, hp(add(z(0.15), [0, h * 0.95])) as Pt, hp(add(z(0.45), [0, h])) as Pt, hp(add(z(0.8), [0, h * 0.55])) as Pt, hp(z(1)) as Pt]);
      put('head', [hp(add(z(0.05), [0.04, -0.02])) as Pt, hp(add(z(0.25), [0.06, h * 0.8])) as Pt, hp(add(z(0.5), [0.04, h * 0.7])) as Pt, hp(z(0.9)) as Pt], true);
    } else if (C.t === 'nasal' || C.t === 'comb') {
      const x0 = C.x0 ?? 0.3, x1 = C.x1 ?? 0.9;
      const pts: Pt[] = [];
      const nb = C.t === 'comb' ? 5 : 1;
      pts.push(hp([x0, 0.2]) as Pt);
      for (let i = 0; i <= nb * 2; i++) {
        const u = i / (nb * 2);
        const x = x0 + (x1 - x0) * u;
        const base = 0.28 - 0.18 * ((x - 0.2) / 0.8);
        const yy = base + h * Math.sin(Math.PI * u) ** 0.7 * (C.t === 'comb' ? (i % 2 ? 0.75 : 1) : 1);
        pts.push(C.t === 'comb' && i % 2 === 0 && i > 0 && i < nb * 2 ? [...hp([x, yy]), 1] as Pt : hp([x, yy]) as Pt);
      }
      pts.push(hp([x1, 0.05]) as Pt);
      put('head', pts);
    } else if (C.t === 'cockatoo') {
      const x0 = C.x0 ?? 0.35, x1 = C.x1 ?? 0.95;
      put('head', [hp([x0, 0.3]) as Pt, hp([x0 + 0.05, 0.4 + h * 0.8]) as Pt, hp([(x0 + x1) / 2, 0.42 + h]) as Pt, hp([x1, 0.2 + h * 0.3]) as Pt, hp([x1, 0.1]) as Pt]);
    } else if (C.t === 'fan') {
      put('head', [hp([0.12, 0.25]) as Pt, [...hp([0.1, 0.3 + h]), 1] as Pt, hp([0.2, 0.3 + h * 0.85]) as Pt, [...hp([0.28, 0.3 + h * 1.05]), 1] as Pt, hp([0.36, 0.3 + h * 0.8]) as Pt, [...hp([0.44, 0.3 + h * 0.85]), 1] as Pt, hp([0.5, 0.25]) as Pt]);
    } else if (C.t === 'bump') {
      const x0 = C.x0 ?? 0.5, x1 = C.x1 ?? 0.9;
      put('head', [hp([x0, 0.2]) as Pt, hp([x0 + 0.05, 0.3 + h * 0.8]) as Pt, hp([(x0 + x1) / 2, 0.3 + h]) as Pt, hp([x1, 0.2 + h * 0.4]) as Pt, hp([x1, 0.08]) as Pt]);
    }
  }
  if (O.frill) {
    const F = O.frill;
    const s = F.s;
    const r0: V = [0.14, 0.26];
    const shape = F.shape ?? 'round';
    const len0 = shape === 'long' ? 1.6 : shape === 'short' ? 1.0 : 1.3;
    const rise = shape === 'long' ? 0.85 : shape === 'square' ? 0.9 : 0.75;
    const ang = 158; // 머리 기준 뒤쪽 (목 위를 덮음)
    const d0 = dir(ang), nn = perp(d0);
    const P0: V = [r0[0], r0[1]];
    const tipC: V = add(P0, mul(d0, len0 * s));
    const pts: V[] = [
      [0.4, 0.3], add(add(P0, mul(d0, len0 * s * 0.5)), mul(nn, -rise * s * 0.55)), add(tipC, mul(nn, -rise * s * 0.25)), add(tipC, mul(d0, 0.05 * s)),
      add(tipC, mul(nn, rise * s * 0.22)), add(add(P0, mul(d0, len0 * s * 0.45)), mul(nn, rise * s * 0.3)), [0.05, -0.12],
    ];
    if (shape === 'square') { pts[2] = add(tipC, mul(nn, -rise * s * 0.4)); pts[4] = add(tipC, mul(nn, rise * s * 0.35)); }
    put('head', pts.map((q, i) => [...hp(q), shape === 'square' && (i === 2 || i === 4) ? 1 : 0] as Pt));
    // 가장자리 가시
    const rimPts = spline([pts[1], pts[2], pts[3], pts[4]], 9);
    if (F.rim !== false) {
      for (let i = 0; i < rimPts.length; i++) {
        const q = rimPts[i];
        const out = norm(sub(q, lerp(P0, tipC, 0.5)));
        put('head', horn(hp(sub(q, mul(out, 0.06 * s))), angH(Math.atan2(out[1], out[0]) * 180 / Math.PI), 0.1 * s * hs, 0.08 * s * hs, 0));
      }
    }
    if (F.spikes) {
      const L = (F.spikeL ?? 0.5) * s;
      for (let i = 0; i < F.spikes; i++) {
        const u = F.spikes === 1 ? 0.5 : i / (F.spikes - 1);
        const q0 = spline([pts[2], pts[3], pts[4]], 9)[Math.round(u * 8)];
        const q = sub(q0, mul(norm(sub(q0, P0)), 0.08 * s));
        const out = norm(sub(q, P0));
        const a = Math.atan2(out[1], out[0]) * 180 / Math.PI + (F.hooks ? -40 : 0);
        put('head', horn(hp(q), angH(a), L * hs * (F.hooks ? 0.8 : 1), 0.1 * s * hs, F.hooks ? -0.25 : 0));
      }
    }
  }
  if (O.brow) put('head', horn(hp([H0.eye[0] + 0.02, H0.eye[1] + 0.07]), angH(O.browA ?? 75), O.brow * hs, 0.12 * hs, O.browA && O.browA > 60 ? -0.04 : 0.06));
  if (O.nose) put('head', horn(hp([H0.snout[0], H0.snout[1] - 0.04]), angH(O.noseA ?? 80), O.nose * hs, (O.noseW ?? 0.14) * hs, -0.08));
  if (O.knobs) {
    for (let i = 0; i < 5; i++) {
      const q = hp([-0.08 + i * 0.05, 0.1 + i * 0.09]);
      put('head', horn(q, angH(150 - i * 18), O.knobs * hs, 0.08 * hs, 0));
    }
    for (let i = 0; i < 3; i++) put('head', horn(hp([0.7 + i * 0.1, 0.2 - i * 0.05]), angH(70), O.knobs * hs * 0.6, 0.06 * hs, 0));
  }
  if (O.cheek) put('head', horn(hp([0.25, -0.15]), angH(-120), O.cheek * hs, 0.14 * hs, 0.1));
  if (O.tusk) put('head', horn(hp([0.72, -0.12]), angH(-100), 0.14 * hs, 0.06 * hs, 0.15));

  /* ----- 화면 좌표로 맞추기 ----- */
  const all = shapes.flatMap((s) => s.poly);
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), maxY = Math.max(...ys), minY = Math.min(0, ...ys);
  const W = maxX - minX, Hh = maxY - minY;
  const k = Math.min(192 / W, 92 / Hh);
  const ox = 100 - ((minX + maxX) / 2) * k;
  const tr = (p: V): V => [ox + p[0] * k, 96 - (p[1] - minY) * k + (minY < 0 ? 0 : 0)];

  const parts: Record<string, string> = {};
  let far = '', body = '';
  for (const s of shapes) {
    const d = toPath(s.poly, tr);
    if (s.far) far += d; else body += d;
    parts[s.part] = (parts[s.part] ?? '') + d;
  }
  const e = tr(eye);
  return { far, body, eye: [Math.round(e[0] * 10) / 10, Math.round(e[1] * 10) / 10, Math.max(1.1, Math.min(2.6, hs * k * (O.bigEye ? 0.085 : 0.06)))], parts };
}

/** 그림을 SVG 문자열로. color는 몸 색 */
export function artSvg(a: Art, color = 'currentColor', standalone = false): string {
  const ns = standalone ? ' xmlns="http://www.w3.org/2000/svg"' : '';
  return `<svg${ns} viewBox="0 0 200 100" aria-hidden="true"><path d="${a.far}" fill="${color}" fill-opacity=".55"/><path d="${a.body}" fill="${color}" stroke="${color}" stroke-width="1" stroke-linejoin="round"/><circle cx="${a.eye[0]}" cy="${a.eye[1]}" r="${a.eye[2].toFixed(1)}" fill="#fff" fill-opacity=".85"/></svg>`;
}
