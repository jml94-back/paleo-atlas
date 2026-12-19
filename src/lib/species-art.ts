import { drawDino, artSvg, type Art } from './dino-art';
import { planFor, drawsDino } from '../data/dino-plans';

/** 엔진으로 그린 종 그림(새를 뺀 공룡). 아니면 null → 기존 실루엣 */
const cache = new Map<string, Art | null>();
export function artFor(d: { id: string; clade: string[]; size?: number }): Art | null {
  if (!cache.has(d.id)) cache.set(d.id, drawsDino(d.clade) ? drawDino(planFor(d.id, d.clade, d.size ?? 0)) : null);
  return cache.get(d.id)!;
}
export const hasArt = (clade: string[]) => drawsDino(clade);
export { artSvg };
