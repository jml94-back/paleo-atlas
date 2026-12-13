export type Era={k:string;n:string;e:string;s:number;t:number;c:string};
/** 국제층서위원회(ICS) 연대표 기 단위, 어림값(Ma) */
export const ERAS:Era[]=[
 {
  "k": "edi",
  "n": "에디아카라기",
  "e": "Ediacaran",
  "s": 635,
  "t": 539,
  "c": "#fed96a"
 },
 {
  "k": "cam",
  "n": "캄브리아기",
  "e": "Cambrian",
  "s": 539,
  "t": 485,
  "c": "#7fa056"
 },
 {
  "k": "ord",
  "n": "오르도비스기",
  "e": "Ordovician",
  "s": 485,
  "t": 444,
  "c": "#009270"
 },
 {
  "k": "sil",
  "n": "실루리아기",
  "e": "Silurian",
  "s": 444,
  "t": 419,
  "c": "#b3e1b6"
 },
 {
  "k": "dev",
  "n": "데본기",
  "e": "Devonian",
  "s": 419,
  "t": 359,
  "c": "#cb8c37"
 },
 {
  "k": "car",
  "n": "석탄기",
  "e": "Carboniferous",
  "s": 359,
  "t": 299,
  "c": "#67a599"
 },
 {
  "k": "per",
  "n": "페름기",
  "e": "Permian",
  "s": 299,
  "t": 252,
  "c": "#f04028"
 },
 {
  "k": "tri",
  "n": "트라이아스기",
  "e": "Triassic",
  "s": 252,
  "t": 201,
  "c": "#a35bb0"
 },
 {
  "k": "jur",
  "n": "쥐라기",
  "e": "Jurassic",
  "s": 201,
  "t": 145,
  "c": "#34b2c9"
 },
 {
  "k": "cre",
  "n": "백악기",
  "e": "Cretaceous",
  "s": 145,
  "t": 66,
  "c": "#7fc64e"
 },
 {
  "k": "pal",
  "n": "팔레오기",
  "e": "Paleogene",
  "s": 66,
  "t": 23,
  "c": "#fd9a52"
 },
 {
  "k": "neo",
  "n": "네오기",
  "e": "Neogene",
  "s": 23,
  "t": 2.6,
  "c": "#ffe619"
 },
 {
  "k": "qua",
  "n": "제4기",
  "e": "Quaternary",
  "s": 2.6,
  "t": 0,
  "c": "#f9f97f"
 }
];
export const ERA=Object.fromEntries(ERAS.map(e=>[e.k,e]));
