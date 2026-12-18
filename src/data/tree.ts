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
                 "k": "mamf",
                 "n": "초기 포유류와 가까운 친척",
                 "l": "Mammaliaformes",
                 "d": "도코돈류·다구치류·단공류 등 공룡 시대 포유류"
                },
                {
                 "k": "mars",
                 "n": "유대류와 친척",
                 "l": "Metatheria",
                 "d": "캥거루·주머니사자·남미 유대류 친척"
                },
                {
                 "k": "xen",
                 "n": "빈치류",
                 "l": "Xenarthra",
                 "d": "땅늘보·글립토돈"
                },
                {
                 "k": "prob",
                 "n": "장비류",
                 "l": "Proboscidea",
                 "d": "코끼리·매머드·마스토돈"
                },
                {
                 "k": "siren",
                 "n": "바다소류와 속주류",
                 "l": "Sirenia · Desmostylia",
                 "d": "물에 사는 초식 포유류. 속주류의 계통 위치는 논쟁 중"
                },
                {
                 "k": "sanu",
                 "n": "남아메리카 토착 유제류",
                 "l": "Meridiungulata",
                 "d": "남미에서 따로 진화한 발굽 포유류"
                },
                {
                 "k": "glires",
                 "n": "설치류·토끼류",
                 "l": "Glires"
                },
                {
                 "k": "prim",
                 "n": "영장류",
                 "l": "Primates",
                 "c": [
                  {
                   "k": "primo",
                   "n": "원숭이·유인원·원시 영장류",
                   "l": "Primates"
                  },
                  {
                   "k": "homin",
                   "n": "사람족",
                   "l": "Hominini",
                   "d": "사람과 가장 가까운 친척"
                  }
                 ]
                },
                {
                 "k": "eumisc",
                 "n": "기타 원시 태반류",
                 "l": "Eutheria",
                 "d": "범치목·공각류·박쥐 등"
                },
                {
                 "k": "creo",
                 "n": "옛 육식 포유류",
                 "l": "Hyaenodonta · Oxyaenidae · Mesonychia",
                 "d": "식육목이 아닌 육식 포유류"
                },
                {
                 "k": "felif",
                 "n": "고양이 무리",
                 "l": "Feliformia",
                 "d": "고양이·검치호·하이에나"
                },
                {
                 "k": "canif",
                 "n": "개·곰 무리",
                 "l": "Caniformia",
                 "d": "개·곰·기각류·족제비"
                },
                {
                 "k": "peri",
                 "n": "기제류",
                 "l": "Perissodactyla",
                 "d": "말·코뿔소·맥과 친척"
                },
                {
                 "k": "artio",
                 "n": "우제류",
                 "l": "Artiodactyla",
                 "d": "소·사슴·돼지·하마·낙타"
                },
                {
                 "k": "ceta",
                 "n": "고래류",
                 "l": "Cetacea"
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
             "l": "Squamata",
             "c": [
              {
               "k": "mosa",
               "n": "모사사우루스류",
               "l": "Mosasauroidea",
               "d": "바다로 간 도마뱀"
              },
              {
               "k": "snake",
               "n": "뱀",
               "l": "Serpentes"
              }
             ]
            },
            {
             "k": "arch",
             "n": "지배파충류",
             "l": "Archosauria",
             "c": [
              {
               "k": "croc",
               "n": "위악류(악어 쪽 지배파충류)",
               "l": "Pseudosuchia",
               "c": [
                {
                 "k": "pseudo",
                 "n": "초기 위악류",
                 "l": "Pseudosuchia",
                 "d": "아이토사우루스·라우이수쿠스류"
                },
                {
                 "k": "noto",
                 "n": "노토수쿠스류",
                 "l": "Notosuchia",
                 "d": "육지에 살던 악어형류"
                },
                {
                 "k": "thal",
                 "n": "바다악어류",
                 "l": "Thalattosuchia"
                },
                {
                 "k": "neosu",
                 "n": "기타 악어형류",
                 "l": "Crocodylomorpha"
                },
                {
                 "k": "crocy",
                 "n": "악어목",
                 "l": "Crocodylia",
                 "d": "현생 악어 무리"
                }
               ]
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
                 "d": "목긴 공룡",
                 "c": [
                  {
                   "k": "sprim",
                   "n": "원시 용각형류",
                   "l": "Sauropodomorpha",
                   "d": "플라테오사우루스 등 두 발로도 걷던 무리"
                  },
                  {
                   "k": "sauro",
                   "n": "용각류",
                   "l": "Sauropoda",
                   "d": "네 발로 걷는 거대한 목긴 공룡",
                   "c": [
                    {
                     "k": "seu",
                     "n": "초기 용각류",
                     "l": "Eusauropoda 등",
                     "d": "마멘키사우루스·투리아사우루스"
                    },
                    {
                     "k": "diplo",
                     "n": "디플로도쿠스상과",
                     "l": "Diplodocoidea"
                    },
                    {
                     "k": "macro",
                     "n": "마크로나리아",
                     "l": "Macronaria",
                     "d": "브라키오사우루스·카마라사우루스"
                    },
                    {
                     "k": "titan",
                     "n": "티타노사우루스류",
                     "l": "Titanosauria",
                     "d": "가장 큰 공룡들"
                    }
                   ]
                  }
                 ]
                },
                {
                 "k": "thero",
                 "n": "수각류",
                 "l": "Theropoda",
                 "d": "두 발 육식공룡과 새",
                 "c": [
                  {
                   "k": "thbase",
                   "n": "초기 수각류",
                   "l": "Coelophysoidea 등",
                   "d": "헤레라사우루스·코엘로피시스·딜로포사우루스"
                  },
                  {
                   "k": "cerato",
                   "n": "케라토사우루스류",
                   "l": "Ceratosauria",
                   "d": "아벨리사우루스·노아사우루스"
                  },
                  {
                   "k": "megalo",
                   "n": "메갈로사우루스상과",
                   "l": "Megalosauroidea",
                   "d": "스피노사우루스 포함"
                  },
                  {
                   "k": "allo",
                   "n": "알로사우루스상과",
                   "l": "Allosauroidea",
                   "d": "카르카로돈토사우루스 포함"
                  },
                  {
                   "k": "coel",
                   "n": "기타 코엘루로사우루스류",
                   "l": "Coelurosauria",
                   "d": "콤프소그나투스·알바레즈사우루스·메가랍토르(위치 논쟁) 등"
                  },
                  {
                   "k": "tyran",
                   "n": "티라노사우루스상과",
                   "l": "Tyrannosauroidea"
                  },
                  {
                   "k": "omimo",
                   "n": "타조공룡",
                   "l": "Ornithomimosauria"
                  },
                  {
                   "k": "therizino",
                   "n": "테리지노사우루스류",
                   "l": "Therizinosauria"
                  },
                  {
                   "k": "ovi",
                   "n": "오비랍토르류",
                   "l": "Oviraptorosauria"
                  },
                  {
                   "k": "drom",
                   "n": "드로마이오사우루스류",
                   "l": "Dromaeosauridae",
                   "d": "랩터 무리"
                  },
                  {
                   "k": "troo",
                   "n": "트로오돈류",
                   "l": "Troodontidae"
                  },
                  {
                   "k": "avia",
                   "n": "조류형",
                   "l": "Avialae",
                   "d": "새 쪽 가지",
                   "c": [
                    {
                     "k": "avmes",
                     "n": "원시 새",
                     "l": "Avialae",
                     "d": "시조새·반대새 등 공룡 시대 새"
                    },
                    {
                     "k": "avneo",
                     "n": "신조류(현생 새 무리)",
                     "l": "Neornithes",
                     "d": "공포새·모아·펭귄 등"
                    }
                   ]
                  }
                 ]
                },
                {
                 "k": "ornith",
                 "n": "조반목",
                 "l": "Ornithischia",
                 "c": [
                  {
                   "k": "ornbase",
                   "n": "원시 조반류",
                   "l": "Ornithischia",
                   "d": "헤테로돈토사우루스 등"
                  },
                  {
                   "k": "thyreo",
                   "n": "장순아목",
                   "l": "Thyreophora",
                   "d": "갑옷·골판 공룡",
                   "c": [
                    {
                     "k": "thybase",
                     "n": "초기 장순류",
                     "l": "Thyreophora"
                    },
                    {
                     "k": "stego",
                     "n": "검룡류",
                     "l": "Stegosauria",
                     "d": "골판 공룡"
                    },
                    {
                     "k": "ankylo",
                     "n": "곡룡류",
                     "l": "Ankylosauria",
                     "d": "갑옷 공룡"
                    }
                   ]
                  },
                  {
                   "k": "ornpod",
                   "n": "조각류",
                   "l": "Ornithopoda",
                   "c": [
                    {
                     "k": "iguan",
                     "n": "원시 조각류·이구아노돈류",
                     "l": "Ornithopoda"
                    },
                    {
                     "k": "hadro",
                     "n": "오리주둥이 공룡",
                     "l": "Hadrosauridae"
                    }
                   ]
                  },
                  {
                   "k": "margino",
                   "n": "주식두류",
                   "l": "Marginocephalia",
                   "d": "머리 뒤에 뼈 장식이 있는 무리",
                   "c": [
                    {
                     "k": "pachy",
                     "n": "후두류",
                     "l": "Pachycephalosauria",
                     "d": "박치기 공룡"
                    },
                    {
                     "k": "cera",
                     "n": "각룡류",
                     "l": "Ceratopsia",
                     "d": "뿔공룡",
                     "c": [
                      {
                       "k": "cerbase",
                       "n": "원시 각룡류",
                       "l": "Ceratopsia",
                       "d": "프시타코사우루스·프로토케라톱스"
                      },
                      {
                       "k": "ceratop",
                       "n": "케라톱스과",
                       "l": "Ceratopsidae",
                       "d": "큰 뿔과 프릴"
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
    }
   ]
  }
 ]
};
export const CLADES:Record<string,Clade>={};
(function walk(n:Clade){CLADES[n.k]=n;(n.c||[]).forEach(walk)})(TREE);
