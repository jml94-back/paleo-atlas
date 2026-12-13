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
    /** 도감 태그. 크기 구분 기준은 src/data/tags.ts 의 SIZE_RULE */
    tags: z.object({
      diet: z.enum(['육식', '초식', '잡식', '기타']).nullable(),
      size: z.enum(['소형', '중형', '대형']).nullable(),
      habitat: z.array(z.enum(['육상', '해양', '물가', '비행'])),
      traits: z.array(z.enum(['깃털', '역대 최대급', '한국 발견', '대멸종 생존', '대멸종'])),
      /** 학계에서 논쟁 중인 태그 묶음. 카드에 점선과 설명으로 표시 */
      disputed: z.array(z.enum(['diet', 'size', 'habitat'])),
      note: z.string().optional(),
    }),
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
    /** 깊이 탐구 모드의 자세한 정보. refs 는 papers 컬렉션 키 */
    detail: z
      .object({
        /** 명명: 누가 몇 년에 이름 붙였고, 이름 뜻·사연은 무엇인지. 사건 항목은 null */
        named: z.object({ by: z.string(), year: z.number().int(), ref: reference('papers').optional(), note: z.string() }).nullable(),
        /** 모식표본(이름의 기준 표본) 번호와 소장처. 알려지지 않았거나 의미 없으면 null */
        type: z.string().nullable(),
        /** 지층과 연대 */
        strata: z.string(),
        /** 해부·진단 특징 */
        traits: z.array(z.string()),
        /** 수치 추정. refs 가 없으면 v 안에 출처를 적는다 */
        numbers: z.array(z.object({ k: z.string(), v: z.string(), refs: z.array(reference('papers')).default([]) })),
        /** 연구사 연표 */
        history: z.array(z.object({ year: z.number().int(), text: z.string(), refs: z.array(reference('papers')).default([]) })),
      })
      .optional(),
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

/** 속설 검증: src/content/myths/<id>.json */
const myths = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/myths' }),
  schema: z.object({
    id: z.string(),
    order: z.number().int(),
    /** 인터넷에 떠도는 이야기 그대로 */
    claim: z.string(),
    verdict: z.enum(['true', 'partly', 'false']),
    /** 한 줄 판정 */
    short: z.string(),
    kid: z.string(),
    pro: z.string(),
    species: z.array(reference('species')),
    /** 근거 논문. 정의에 관한 속설처럼 논문이 따로 필요 없으면 빈 배열 */
    papers: z.array(reference('papers')),
  }),
});

export const collections = { species, papers, myths };
