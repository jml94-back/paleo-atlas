export const fmtSize = (m: number) => (m >= 1 ? `${m} m` : `${Math.round(m * 100)} cm`);
export const scholar = (title: string) => 'https://scholar.google.com/scholar?q=' + encodeURIComponent(`"${title}"`);
export const url = (p: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + p;
/** 필터용 먹이 분류 */
export const dietKey = (diet: string) => (/^육식/.test(diet) ? '육식' : /^초식/.test(diet) ? '초식' : /^잡식/.test(diet) ? '잡식' : '기타');
