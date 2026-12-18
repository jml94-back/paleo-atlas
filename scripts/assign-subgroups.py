"""계통수 아래 가지가 있는 무리에서 멈춘 종의 clade 를 가장 깊은 가지까지 내려 준다.
무리 이름(grp) 글자로 규칙을 고르고, 규칙으로 안 되는 종은 OVR 에 손으로 적는다.
사용: python3 scripts/assign-subgroups.py        (고치기)
      python3 scripts/assign-subgroups.py --check (못 정한 종만 보여 주기)
"""
# (현재 가지, 새 가지, grp 정규식) — 위에서부터 먼저 맞는 것
import re
R = {
'mam': [
 ('mamf', r'포유류형|포유형류|도코돈|모르가누코돈|하라미야|다구치|고비코노돈|진삼봉치|곤드와나테리아|대칭치|분지수|단공류|볼라티코|원시 포유류|초기 수류|잘람브달레스테스'),
 ('mars', r'유대류|후수류|스파라소돈|델타테리디움'),
 ('xen', r'빈치류|땅늘보|글립토돈'),
 ('prob', r'장비류|코끼리|매머드|맘무트|곰포테리움|배각류'),
 ('siren', r'바다소|속주류'),
 ('glires', r'설치류|토끼'),
 ('felif', r'고양이|검치|하이에나|님라부스|바르보로펠리스|사향고양이'),
 ('canif', r'개과|개족|곰|기각류|물범|물개|바다코끼리|데스마토포카|족제비|레서판다|암피키온|보로파구스'),
 ('creo', r'크레오돈트|옥시에나|히아이노돈|하이에노돈|히에노돈|육치류|메소닉스'),
 ('peri', r'기제류|말과|말 무리|코뿔소|브론토테리움|칼리코테리움|팔라이오테리움|아미노돈|파라케라테리움|맥'),
 ('artio', r'우제류|소과|사슴|기린|멧돼지|하마|낙타|엔텔로돈|안트라코테리움|프로토케라스|호플리토메릭스|프롤리비테리움|반추'),
 ('sanu', r'남미|남아메리카|활거목|노토웅굴라타|아스트라포테리움|화수류'),
 ('eumisc', r'.'),
],
'thero': [
 ('avmes', r'원조류|안키오르니스|스칸소리옵테릭스|원시 조익류|원시 조류'),
 ('thbase', r'헤레라|코엘로피|딜로포|초기 수각류|원시 수각류|초기 공룡|초기 신수각류|초기 육식공룡|초기 용반류'),
 ('cerato', r'아벨리사우루스|케라토사우루스|노아사우루스'),
 ('megalo', r'스피노사우루스|메갈로사우루스'),
 ('allo', r'알로사우루스|카르카로돈|메트리아칸토|카르노사우루스|테타누라'),
 ('tyran', r'티라노사우루스|프로케라토사우루스'),
 ('omimo', r'타조|오르니토미무스'),
 ('therizino', r'테리지노'),
 ('ovi', r'오비랍토르|카이나그나투스|카에나그나투스'),
 ('drom', r'드로마이오|운엔라기아|우넨라기아'),
 ('troo', r'트로오돈'),
 ('coel', r'코엘루로|콤프소그나투스|알바레즈|메가랍토'),
],
'avia': [
 ('avmes', r'반대새|에난티오르니스|엔안티오르니스|진조류|공자새|제홀로르니스|이크티오르니스|헤스페로르니스|사페오르니스|초기 조형류|원시 조류'),
 ('avneo', r'.'),
],
'sauropodo': [
 ('sprim', r'원시 용각형류|초기 용각형류|레셈사우루스|마소스폰딜|용각류에 가까운|용각류 근연'),
 ('titan', r'티타노사우루스'),
 ('diplo', r'디플로도쿠스|디크라이오|레바키'),
 ('macro', r'브라키오|마크로나리아|솜포스폰딜|카마라|에우헬로푸스'),
 ('seu', r'진용각류|마멘키|투리아|초기 용각류|케티오'),
],
'ornith': [
 ('ornbase', r'헤테로돈토|원시 조반류|초기 조반류|신조반류|실레사우루스'),
 ('hadro', r'오리주둥이|하드로사우루스|람베오'),
 ('pachy', r'후두류'),
 ('iguan', r'.'),
],
'cera': [
 ('pachy', r'후두류'),
 ('cerbase', r'렙토케라톱스|원시|초기|차오양|프시타코|근연|케라톱스상과'),
 ('ceratop', r'켄트로|카스모|뿔 ?공룡|케라톱스|코로노'),
 ('cerbase', r'.'),
],
'thyreo': [
 ('thybase', r'초기'),
 ('stego', r'검룡'),
 ('ankylo', r'곡룡|갑옷'),
 ('thybase', r'.'),
],
'croc': [
 ('thal', r'바다악어|해양 악어|메트리오린쿠스|텔레오사우루스|탈라토'),
 ('noto', r'노토수쿠스|우로마수쿠스|마하장가|세베쿠스|바우루수쿠스'),
 ('crocy', r'악어\(|^악어|악어과|카이만|가비알|메코수쿠스|앨리게이터'),
 ('pseudo', r'위악|아이토|아에토|오르니토수쿠스|크테노사우|슈보사우루스|포포사우루스|라우이수쿠스|로리카타'),
 ('neosu', r'.'),
],
'prim': [
 ('homin', r'사람|호미닌|파란트로푸스|오스트랄로|아르디'),
 ('primo', r'.'),
],
}

OVR = {'털매머드':'prob','archaeopteryx':'avmes','triceratops':'ceratop','brachiosaurus':'macro','plateosaurus':'sprim',
'haplocanthosaurus':'diplo','patagotitan':'titan','cetiosaurus':'seu','eoraptor':'sprim','gualicho':'allo','coelophysis':'thbase',
'trex':'tyran','chilesaurus':'thbase','spinosaurus':'megalo','sinosauropteryx':'coel','allosaurus':'allo','velociraptor':'drom'}
R['squam'] = [('mosa', r'모사사우루스'), ('snake', r'(?<!도마)뱀')]
OVR.update({'titanoboa': 'snake', 'bahariasaurus': 'cerato', 'deltadromeus': 'cerato', 'kotasaurus': 'seu', 'pedopenna': 'avmes', 'pantolambda': 'eumisc', 'coronosaurus': 'ceratop', 'yizhousaurus': 'sprim'})

import json, glob, re, sys, os
root = os.path.join(os.path.dirname(__file__), '..')
t = open(os.path.join(root, 'src/data/tree.ts')).read()
a = t.index('export const TREE:Clade=') + len('export const TREE:Clade=')
tree, _ = json.JSONDecoder().raw_decode(t[a:])
P, KIDS = {}, {}
def walk(n, p):
    P[n['k']] = p + [n['k']]
    KIDS[n['k']] = [c['k'] for c in n.get('c', [])]
    for c in n.get('c', []): walk(c, p + [n['k']])
walk(tree, [])
check = '--check' in sys.argv
left = []
for f in sorted(glob.glob(os.path.join(root, 'src/content/species/*.json'))):
    raw = open(f).read(); s = json.loads(raw)
    if not s['clade']: continue
    leaf = s['clade'][-1]
    k = OVR.get(s['id']) or OVR.get(s['ko'])
    if not k and leaf in R:
        for kk, p in R[leaf]:
            if re.search(p, s['grp']): k = kk; break
    if not k:
        if leaf in R and KIDS.get(leaf) and leaf not in ('squam',): left.append((s['id'], s['ko'], s['grp'], leaf))
        continue
    if P[k] == s['clade'] or (len(s['clade']) > len(P[k])): continue
    if check: print('바꿀 종', s['id'], leaf, '→', k); continue
    s['clade'] = P[k]
    ind = 2 if '\n  "' in raw else 1
    open(f, 'w').write(json.dumps(s, ensure_ascii=False, indent=ind) + ('\n' if raw.endswith('\n') else ''))
for x in left: print('못 정함', *x)
