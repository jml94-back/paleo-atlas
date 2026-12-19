import { getCollection } from 'astro:content';
import { artFor, artSvg, hasArt } from '../../lib/species-art';

/** 카드에 쓰는 종별 공룡 그림 (정적 SVG 파일, 카드가 많아도 화면에 보일 때만 받음) */
export async function getStaticPaths() {
  return (await getCollection('species')).filter((s) => hasArt(s.data.clade)).map((s) => ({ params: { id: s.data.id }, props: { d: s.data } }));
}
export function GET({ props }: { props: { d: { id: string; clade: string[]; size: number } } }) {
  return new Response(artSvg(artFor(props.d)!, '#1d1612', true), { headers: { 'Content-Type': 'image/svg+xml' } });
}
