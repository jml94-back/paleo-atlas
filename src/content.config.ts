import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** 고생물 항목: src/content/species/<id>.json */
const species = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/species' }),
  schema: z.object({
    id: z.string(),
    /** 도감 정렬 순서(오래된 것부터) */
    order: z.number().int(),
    ko: z.string(),
    sci: z.string(),
    mean: z.string(),
    era: z.enum(['edi', 'cam', 'ord', 'sil', 'dev', 'car', 'per', 'tri', 'jur', 'cre', 'pal', 'neo', 'qua']),
    ma: z.string(),
    /** 옛 지도 복원 시점(Ma, 정수). ma 범위의 대표값. 0이면 현재 지형 */
    age: z.number().int().min(0).max(1000),
    grp: z.string(),
    diet: z.string(),
    /** 미터. 0이면 크기 정보 없음(사건 항목) */
    size: z.number(),
    sizeLabel: z.string(),
    silhouette: z.string(),
    /** 계통 경로. 마지막 값이 계통수에서 붙는 가지. 빈 배열이면 계통수 밖(사건) */
    clade: z.array(z.string()),
    loc: z.string(),
    kid: z.string(),
    fun: z.string(),
    pro: z.string(),
    debate: z.string(),
    papers: z.array(reference('papers')),
    specimens: z.object({ tier: z.number().int().min(1).max(4), note: z.string() }).nullable(),
    parts: z.object({ found: z.record(z.string(), z.number().int().min(0).max(2)), note: z.string() }).nullable(),
    sites: z.array(z.object({ name: z.string(), lon: z.number(), lat: z.number() })),
  }),
});

/** 논문: src/content/papers/<제1저자-연도>.json */
const papers = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/papers' }),
  schema: z.object({
    authors: z.string(),
    year: z.number().int(),
    title: z.string(),
    journal: z.string(),
    finding: z.string(),
    species: z.array(z.string()),
  }),
});

export const collections = { species, papers };
