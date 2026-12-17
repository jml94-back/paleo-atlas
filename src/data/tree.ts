export type Clade={k:string;n:string;l:string;d?:string;c?:Clade[]};
/** 계통수: 여러 연구의 합의를 단순화. 각 종의 clade 배열 마지막 값이 붙는 가지 */
export const TREE:Clade={
 "k": "anim",
 "n": "동물",
 "l": "Animalia",
 "c": [
  {
   "k": "ediacara",
   "n": "에디아카라 생물군",
   "l": "계통 위치 논쟁 중"
  },
  {
   "k": "lopho",
   "n": "촉수담륜동물(연체동물·환형동물 무리)",
   "l": "Lophotrochozoa"
  },
  {
   "k": "chord",
   "n": "척삭동물 줄기 무리",
   "l": "Chordata",
   "d": "척추동물의 먼 친척"
  },
  {
   "k": "ecdy",
   "n": "탈피동물",
   "l": "Ecdysozoa",
   "c": [
    {
     "k": "pana",
     "n": "범절지동물",
     "l": "Panarthropoda",
     "c": [
      {
       "k": "lobo",
       "n": "엽족동물",
       "l": "Lobopodia"
      },
      {
       "k": "radio",
       "n": "방사치목",
       "l": "Radiodonta"
      },
      {
       "k": "trilo",
       "n": "삼엽충",
       "l": "Trilobita"
      },
      {
       "k": "cheli",
       "n": "협각류(광익류·거미 무리)",
       "l": "Chelicerata"
      },
      {
       "k": "myria",
       "n": "다지류(노래기·지네 무리)",
       "l": "Myriapoda"
      },
      {
       "k": "insect",
       "n": "곤충",
       "l": "Insecta"
      }
     ]
    }
   ]
  },
  {
   "k": "vert",
   "n": "척추동물",
   "l": "Vertebrata",
   "c": [
    {
     "k": "agnath",
     "n": "갑주어(턱 없는 물고기)",
     "l": "Pteraspidomorphi"
    },
    {
     "k": "placo",
     "n": "판피류",
     "l": "Placodermi"
    },
    {
     "k": "chond",
     "n": "연골어류(상어 무리)",
     "l": "Chondrichthyes"
    },
    {
     "k": "sarc",
     "n": "육기어류",
     "l": "Sarcopterygii",
     "c": [
      {
       "k": "tetra",
       "n": "네발동물형류",
       "l": "Tetrapodomorpha",
       "c": [
        {
         "k": "amn",
         "n": "양막류",
         "l": "Amniota",
         "c": [
          {
           "k": "syn",
           "n": "단궁류",
           "l": "Synapsida",
           "d": "포유류 쪽 가지",
           "c": [
            {
             "k": "ther",
             "n": "수궁류",
             "l": "Therapsida",
             "c": [
              {
               "k": "mam",
               "n": "포유류",
               "l": "Mammalia",
               "c": [
                {
                 "k": "ceta",
                 "n": "고래류",
                 "l": "Cetacea"
                },
                {
                 "k": "prim",
                 "n": "영장류",
                 "l": "Primates"
                }
               ]
              }
             ]
            }
           ]
          },
          {
           "k": "saur",
           "n": "석형류(파충류)",
           "l": "Sauropsida",
           "d": "파충류와 새 쪽 가지",
           "c": [
            {
             "k": "ichthy",
             "n": "어룡류",
             "l": "Ichthyosauria"
            },
            {
             "k": "plesio",
             "n": "수장룡",
             "l": "Plesiosauria"
            },
            {
             "k": "testud",
             "n": "거북",
             "l": "Testudinata"
            },
            {
             "k": "squam",
             "n": "유린류(뱀·도마뱀)",
             "l": "Squamata"
            },
            {
             "k": "arch",
             "n": "지배파충류",
             "l": "Archosauria",
             "c": [
              {
               "k": "croc",
               "n": "악어류",
               "l": "Crocodylomorpha"
              },
              {
               "k": "ptero",
               "n": "익룡",
               "l": "Pterosauria"
              },
              {
               "k": "dino",
               "n": "공룡",
               "l": "Dinosauria",
               "c": [
                {
                 "k": "sauropodo",
                 "n": "용각아목",
                 "l": "Sauropodomorpha",
                 "d": "목긴 공룡"
                },
                {
                 "k": "thero",
                 "n": "수각류",
                 "l": "Theropoda",
                 "d": "두 발 육식공룡과 새",
                 "c": [
                  {
                   "k": "avia",
                   "n": "조류형",
                   "l": "Avialae",
                   "d": "새 쪽 가지"
                  }
                 ]
                },
                {
                 "k": "ornith",
                 "n": "조반목",
                 "l": "Ornithischia",
                 "c": [
                  {
                   "k": "thyreo",
                   "n": "장순아목",
                   "l": "Thyreophora",
                   "d": "갑옷·골판 공룡"
                  },
                  {
                   "k": "cera",
                   "n": "각룡류",
                   "l": "Ceratopsia",
                   "d": "뿔공룡"
                  }
                 ]
                }
               ]
              }
             ]
            }
           ]
          }
         ]
        }
       ]
      }
     ]
    }
   ]
  }
 ]
};
export const CLADES:Record<string,Clade>={};
(function walk(n:Clade){CLADES[n.k]=n;(n.c||[]).forEach(walk)})(TREE);
