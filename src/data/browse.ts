import { CLADES } from './tree';

/**
 * 도감을 훑어보는 "큰 무리". 계통수(TREE)의 가지를 묶어 사람이 익숙한 단위로 나눈다.
 * inc 가지에 속하고 exc 가지에는 속하지 않는 종이 그 무리에 든다. 위에서부터 먼저 맞는 무리.
 * subs 는 큰 무리 안의 "세부 무리"로 쓰는 계통수 가지(순서대로 보여 줌). 어느 세부 무리에도
 * 들지 않는 종은 "그 밖의 ○○"로 묶는다. '#'로 시작하는 값은 세부 무리 위에 붙는 소제목.
 */
export type Big = { k: string; n: string; kid: string; sil: string; inc: string[]; exc: string[]; subs: string[]; rest?: string };
export const BIG: Big[] = [
  { k: 'dino', n: '공룡', kid: '새를 뺀 공룡', sil: 'theropod', inc: ['dino'], exc: ['avia'],
    subs: ['#용각형류 (목긴 공룡)', 'sprim', 'seu', 'diplo', 'macro', 'titan', '#수각류 (두 발 육식공룡)', 'thbase', 'cerato', 'megalo', 'allo', 'tyran', 'coel', 'omimo', 'therizino', 'ovi', 'drom', 'troo', '#조반류 (새 골반 공룡)', 'ornbase', 'thybase', 'stego', 'ankylo', 'iguan', 'hadro', 'pachy', 'cerbase', 'ceratop'] },
  { k: 'bird', n: '새', kid: '공룡에서 갈라져 나온 새', sil: 'bird', inc: ['avia'], exc: [], subs: ['avmes', 'avneo'] },
  { k: 'ptero', n: '익룡', kid: '하늘을 난 파충류', sil: 'ptero', inc: ['ptero'], exc: [], subs: [] },
  { k: 'searep', n: '바다 파충류', kid: '어룡·수장룡·모사사우루스', sil: 'ichthy', inc: ['ichthy', 'plesio', 'mosa'], exc: [], subs: ['ichthy', 'plesio', 'mosa'] },
  { k: 'rept', n: '그 밖의 파충류', kid: '악어 무리·거북·뱀·도마뱀', sil: 'croc', inc: ['saur'], exc: ['dino', 'ptero', 'ichthy', 'plesio', 'mosa'],
    subs: ['#악어 쪽 지배파충류', 'pseudo', 'noto', 'thal', 'neosu', 'crocy', '#거북·뱀·도마뱀', 'testud', 'snake', 'squam', '#그 밖의 무리', 'arch'], rest: '원시 파충류와 그 밖의 무리' },
  { k: 'mam', n: '포유류', kid: '젖을 먹여 새끼를 키우는 동물', sil: 'mammoth', inc: ['mam'], exc: [],
    subs: ['#초기 포유류·유대류', 'mamf', 'mars', '#아프리카·남아메리카에서 퍼진 무리', 'xen', 'prob', 'siren', 'sanu', '#영장류·설치류', 'glires', 'primo', 'homin', '#육식 포유류', 'creo', 'felif', 'canif', '#발굽 포유류와 고래', 'peri', 'artio', 'ceta', '#그 밖의 태반류', 'eumisc'] },
  { k: 'synap', n: '포유류의 조상', kid: '단궁류·수궁류', sil: 'sail', inc: ['syn'], exc: ['mam'], subs: ['ther'], rest: '초기 단궁류(반룡류)' },
  { k: 'amph', n: '양서류와 초기 네발동물', kid: '물에서 뭍으로 올라온 무리', sil: 'amph', inc: ['tetra'], exc: ['amn'], subs: [] },
  { k: 'fish', n: '물고기', kid: '턱 없는 물고기·판피류·상어·육기어류', sil: 'fish', inc: ['vert'], exc: ['tetra'], subs: ['agnath', 'placo', 'chond', 'sarc'], rest: '그 밖의 초기 척추동물' },
  { k: 'inv', n: '무척추동물', kid: '삼엽충·암모나이트·바다전갈 등', sil: 'trilo', inc: ['anim'], exc: ['vert'], subs: ['ediacara', 'lopho', '#절지동물과 친척', 'lobo', 'radio', 'trilo', 'cheli', 'myria', 'insect', 'pana', '#그 밖의 무리', 'chord'], rest: '그 밖의 무척추동물' },
];

/** 종의 계통 경로 → 큰 무리 키. 계통수 밖(사건 항목)은 '' */
export const bigOf = (clade: string[]) =>
  clade.length ? BIG.find((b) => b.inc.some((k) => clade.includes(k)) && !b.exc.some((k) => clade.includes(k)))?.k ?? '' : '';

/** 종의 계통 경로 → 그 큰 무리 안의 세부 무리 키. 경로 끝에서부터 찾고, 없으면 '' (그 밖의) */
export const subOf = (clade: string[]) => {
  const b = BIG.find((x) => x.k === bigOf(clade));
  if (!b) return '';
  for (let i = clade.length - 1; i >= 0; i--) if (b.subs.includes(clade[i])) return clade[i];
  return '';
};

/** 아래 가지를 따로 보여 주는 가지가 세부 무리로 쓰일 때는 "그 밖의"를 붙인다 */
const REST: Record<string, string> = { squam: '그 밖의 유린류', arch: '그 밖의 지배파충류', sarc: '그 밖의 육기어류', pana: '그 밖의 절지동물' };
/** 어느 세부 무리에도 들지 않는 종을 묶는 이름 */
export const restName = (b: Big) => b.rest ?? `그 밖의 ${b.n}`;
export const subName = (k: string) => REST[k] ?? CLADES[k]?.n ?? k;
