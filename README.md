# paleo-atlas · 지층 고생물 도감

논문을 근거로 정리한 한국어 고생물 도감입니다. 어린이를 위한 쉬운 설명("처음 배우기")과 깊이 공부하는 사람을 위한 분류·연대·표본·참고 논문("깊이 탐구")을 한 사이트에서 오갈 수 있어요. [Astro](https://astro.build)로 만든 정적 사이트입니다.

## 실행

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/ 에 정적 파일 생성
npm run preview  # 빌드 결과 미리보기
```

## 구조

| 경로 | 내용 |
| --- | --- |
| `src/content/species/*.json` | 고생물 항목 하나당 파일 하나. 설명, 시대, 계통, 표본 수, 발견 부위, 산지 좌표, 인용 논문 키 |
| `src/content/papers/*.json` | 논문 하나당 파일 하나 (`제1저자-연도`). 저자, 연도, 제목, 학술지, 핵심 발견, 관련 항목 |
| `src/content.config.ts` | 두 컬렉션의 스키마. 빌드 때 데이터 형식을 검사 |
| `src/data/` | 지질 시대(ICS), 계통수, 용어 사전, 실루엣과 부위 영역 |
| `src/lib/map.ts` | Natural Earth 해안선으로 빌드 때 세계지도 SVG 계산, 옛 해안선도 같은 도법으로 변환 |
| `src/data/paleogeo/` | 종별 시점(`age`)의 옛 해안선(`coast-<Ma>.json`)과 복원한 산지 좌표(`sites.json`). `npm run paleogeo`로 생성 |
| `src/pages/paleogeo/[age].json.ts` | 옛 지도 한 장(해안선 경로+산지 점)을 정적 JSON으로 내보냄. "그 시대 지도"를 켤 때만 받아 옴 |
| `src/pages/index.astro` | 홈: 시대 띠, 도감(무리별/시대별/계통수 둘러보기, 조건을 고르면 `/catalog.json`으로 카드 그림), 발견 지도, 용어 |
| `src/pages/groups/[k].astro` | 큰 무리 페이지 10개(`src/data/browse.ts`의 BIG). 세부 무리별로 카드 |
| `src/pages/species/[id].astro` | 항목별 페이지 (`/species/trex/` 등) |
| `src/pages/papers.astro` | 논문 서재 |
| `src/scripts/catalog.ts` | 홈의 검색·필터·보기 전환 (브라우저에서 실행되는 유일한 큰 스크립트) |

## 전체 종 데이터(PBDB)

`/all/` 페이지는 [Paleobiology Database](https://paleobiodb.org)(CC BY 4.0)에서 받은 멸종 동물 종 가운데 근거 문헌이 2편 이상인 종을 보여 줍니다. `npm run pbdb`가 PBDB API에서 종 목록과 종별 문헌을 받아 `public/pbdb/`(문·강 단위로 나눈 JSON, 검색용 `names.json`, `manifest.json`)를 만듭니다. 원본은 `.cache/pbdb/`에 저장되며 커밋하지 않습니다. 종별 문헌 목록은 페이지에서 PBDB API로 바로 불러옵니다.

## 항목 추가하기

1. 근거 논문마다 `src/content/papers/<저자-연도>.json`을 만듭니다.
2. `src/content/species/<id>.json`을 만들고 `papers`에 논문 키를 적습니다. 기존 파일을 복사해서 고치면 편해요. `tags`(먹이·크기·사는 곳·특징)는 `src/data/tags.ts`의 기준을 따르고, 학계에서 논쟁 중인 묶음은 `disputed`와 `note`에 적습니다.
3. 깊이 탐구 모드의 `detail`(명명, 기준 표본, 지층, 특징, 숫자, 연구사)을 채웁니다. 숫자와 연구사 항목에는 근거 논문 키(`refs`)를 답니다. 근거 논문이 서재에 없으면 숫자 옆에 출처를 직접 적습니다.
4. 항목의 `clade` 배열은 `src/data/tree.ts`의 뿌리(anim)부터 가장 깊은 맞는 가지까지의 경로입니다. 공룡·포유류·악어 무리처럼 아래 가지가 있는 무리는 아래 가지까지 내려가야 합니다(예: 티라노사우루스 `[..., "dino", "thero", "tyran"]`). 큰 무리와 세부 무리는 `src/data/browse.ts`가 이 경로로 정합니다. 새 가지가 필요하면 tree.ts에 넣고 browse.ts의 `subs`에도 추가합니다.
5. `age`(옛 지도 시점, Ma 정수)를 정하고 `npm run paleogeo`로 옛 해안선과 산지 좌표를 받습니다(인터넷 필요, 결과 파일을 함께 커밋).
6. 공룡(새 제외)은 `src/lib/dino-art.ts` 그림 엔진이 그립니다. 무리별 기본 체형은 `src/data/dino-plans.ts`의 `BASE`, 볏·뿔·프릴·골판·돛·곤봉·깃털 같은 종의 특징은 같은 파일의 `SP`에 종 id로 적습니다. 적지 않으면 무리 기본형에 작은 차이만 줘서 그립니다. 카드는 `/art/<id>.svg` 파일을, 종 페이지와 발견 부위 그림은 같은 그림을 부위별로 나눠 씁니다.
7. `npm run build`가 스키마 오류 없이 끝나는지 확인합니다.

## 배포

- **Vercel**: 저장소를 가져오면 Astro를 자동 인식합니다. 비공개 저장소도 무료로 배포할 수 있어요.
- **GitHub Pages**: 공개 저장소(또는 유료 플랜)에서 `BASE_PATH=/paleo-atlas SITE_URL=https://<계정>.github.io npm run build`로 빌드합니다.

## 출처와 한계

- 논문 링크는 Google Scholar 제목 검색으로 연결합니다.
- 연대는 ICS 국제 연대층서표의 어림값, 크기와 표본 수는 공개 연구 기반 어림값입니다.
- 실루엣과 부위 그림, 공룡 그림은 종의 특징을 살린 단순화한 그림이며 복원도가 아닙니다.
- 지도 해안선: Natural Earth (퍼블릭 도메인), `world-atlas` 패키지.
- 옛 지도: Merdith, A. S. et al. (2021) Extending full-plate tectonic models into deep time, *Earth-Science Reviews* 214:103477 의 판 모델(MERDITH2021)을 [GPlates Web Service](https://gws.gplates.org)(EarthByte)로 계산했습니다. 해안선은 현재 해안선을 판과 함께 옮긴 것이라 당시 해수면 변화(내해 등)는 나타나지 않고, 모델에 그 시기 위치가 없는 산지(예: 5억 800만 년 전의 버제스 셰일)는 그리지 않습니다. 화면용으로 0.1°까지 단순화했습니다.
