export const fmtSize = (m: number) => (m >= 1 ? `${m} m` : `${Math.round(m * 100)} cm`);
export const scholar = (title: string) => 'https://scholar.google.com/scholar?q=' + encodeURIComponent(`"${title}"`);
export const url = (p: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + p;
/** 필터용 먹이 분류 */
export const dietKey = (diet: string) => (/^육식/.test(diet) ? '육식' : /^초식/.test(diet) ? '초식' : /^잡식/.test(diet) ? '잡식' : '기타');
/** 67 → "약 6700만 년 전", 508 → "약 5억 800만 년 전", 0 → "지금" */
export const fmtAge = (ma: number) => {
  if (ma === 0) return '지금';
  const eok = Math.floor(ma / 100), man = (ma % 100) * 100;
  return `약 ${eok ? `${eok}억${man ? ' ' : ''}` : ''}${man ? `${man}만` : ''} 년 전`;
};
/** "Shubin, N. H., Daeschler, E. B. & Jenkins, F. A." → "Shubin 외", 두 명이면 "A & B" */
export const shortCite = (authors: string, year: number) => {
  const names = authors.replace(/ 외$/, '').split(/ & |, (?=\p{Lu}\p{Ll})/u).map((n) => n.split(',')[0].trim());
  const who = / 외$/.test(authors) || names.length > 2 ? `${names[0]} 외` : names.join(' & ');
  return `${who} ${year}`;
};
