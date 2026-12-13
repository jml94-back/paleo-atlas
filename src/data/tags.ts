/** 도감 태그 묶음. 묶음 안에서는 "또는", 묶음끼리는 "그리고"로 거른다 */
export const TAG_GROUPS = [
  { k: 'diet', n: '먹이', vals: ['육식', '초식', '잡식', '기타'] },
  { k: 'size', n: '크기', vals: ['소형', '중형', '대형'] },
  { k: 'habitat', n: '사는 곳', vals: ['육상', '해양', '물가', '비행'] },
  { k: 'traits', n: '특징', vals: ['깃털', '역대 최대급', '한국 발견', '대멸종 생존'] },
] as const;
export type TagKey = (typeof TAG_GROUPS)[number]['k'];

/** 크기 구분 기준. 사람 키와 버스 길이를 눈금으로 삼았다 */
export const SIZE_RULE = '소형 1.5 m 미만(사람 키보다 작음) · 중형 1.5~6 m · 대형 6 m 이상. 몸길이 기준이고, 날개 편 길이나 어깨높이로 적힌 생물은 그 값으로 나눴어요(매머드는 어깨높이 3.4 m라 코끼리급 대형).';

/** 검색창에서도 태그를 찾을 수 있게 비슷한 말을 붙인다 */
export const TAG_SYNONYMS: Record<string, string> = {
  육식: '육식 고기', 초식: '초식 풀 식물', 잡식: '잡식', 기타: '',
  소형: '소형 작은', 중형: '중형', 대형: '대형 큰 거대',
  육상: '육상 땅', 해양: '해양 바다 수중', 물가: '물가 민물 강', 비행: '비행 하늘 날다',
};

type Tags = { diet: string | null; size: string | null; habitat: string[]; traits: string[] };
/** 종의 태그를 [묶음, 값] 목록으로 */
export const tagList = (t: Tags) => [
  ...(t.diet ? [['diet', t.diet]] : []),
  ...(t.size ? [['size', t.size]] : []),
  ...t.habitat.map((h) => ['habitat', h]),
  ...t.traits.map((x) => ['traits', x]),
] as [TagKey, string][];
