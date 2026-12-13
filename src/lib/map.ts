import { geoNaturalEarth1, geoPath, geoGraticule, geoArea } from 'd3-geo';
import { feature } from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';

/** 빌드 때 한 번만 계산하는 세계지도(Natural Earth 110m, 퍼블릭 도메인) */
export const W = 960, H = 500;
const proj = geoNaturalEarth1().fitExtent([[4, 4], [W - 4, H - 4]], { type: 'Sphere' });
const path = geoPath(proj);
const round = (s: string | null) => (s ?? '').replace(/(\d+)\.\d+/g, '$1');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const topo = land110 as any;
export const LAND = round(path(feature(topo, topo.objects.land) as any));
export const SPHERE = round(path({ type: 'Sphere' }));
export const GRAT = round(path(geoGraticule().step([30, 30])()));
export const project = (lon: number, lat: number) => {
  const p = proj([lon, lat]) ?? [0, 0];
  return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10] as const;
};

/**
 * GPlates 해안선(MultiPolygon)을 같은 도법의 SVG 경로로 바꿉니다.
 * d3-geo는 바깥 고리를 시계 방향으로 읽기 때문에, 반대로 감긴 다각형(넓이가 반구보다 큼)은 뒤집어 줍니다.
 */
export const landPath = (geo: { coordinates: number[][][][] }) => {
  const polys = geo.coordinates.map((rings) => {
    const p = { type: 'Polygon' as const, coordinates: rings };
    return geoArea(p) > 2 * Math.PI ? rings.map((r) => [...r].reverse()) : rings;
  });
  return round(path({ type: 'MultiPolygon', coordinates: polys }));
};
