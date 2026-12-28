import sys;sys.path.insert(0,'/tmp/w')
from dec import *
import re,sqlite3
K=json.load(open('/tmp/d1/kanji.json'));R={r['kanji']:r for r in csv.DictReader(open('/tmp/d2/rtk.csv'))}
J=[k for k,v in K.items() if v['jlpt_new'] and k in R and ((v['grade'] or 99)<=8 or v['freq'])]
J.sort(key=lambda k:(-K[k]['jlpt_new'],K[k]['freq'] or 9999))
print('kanji',len(J),Counter(K[k]['jlpt_new'] for k in J))
NAMES='''氵 water|亻 person|扌 fingers|艹 flowers|⻌ road|宀 house|丿 drop|禾 wheat|忄 state of mind|冖 crown|⻖ pinnacle|攵 taskmaster|刂 saber|亠 top hat|广 cave|隹 turkey|丶 drop|丨 stick|冫 ice|彳 going|厶 elbow|厂 cliff|儿 human legs|灬 oven fire|尸 flag|⺕ broom|⺍ owl|礻 altar|𠂉 reclining|殳 missile|罒 net|⻏ city walls|囗 pent in|𠂊 bound up|彡 shape|艮 silver|⺨ wild dogs|冂 hood|夂 walking legs|卩 stamp|疒 sickness|乂 sheaf|廾 two hands|豕 pig|⺤ claw|几 wind|幺 cocoon|衤 cloak|飠 food|戈 fiesta|勹 wrapped up|龶 grow up|昜 piggy bank|覀 old west|聿 brush|虍 tiger|凵 shovel|歹 bones|𡗗 bonsai|咅 muzzle|其 hamper|兌 devil|尞 pup tent|夋 silly walk|亅 hook|⺌ little|匸 box|圣 spool|业 row|戋 parade float|㑒 awl|啇 antique|曷 siesta|㐮 grass skirt|夌 Mao|毋 mother|乍 saw|开 torii|关 golden calf|マ chop-seal|氺 water|畐 wealth|侖 post-it|亦 apple|⺦ turtle|爰 migrating ducks|𢦏 Thanksgiving|韋 locket|冓 funnel|卆 ninety|丰 bushes|翟 futon|䍃 condor|爻 crossed sticks|禺 talking cricket|弋 arrow|兀 sherpa|耂 old man|丂 snare|甬 pogo stick|冋 glass canopy|㕣 gully|𠦝 mist|㐬 lifebelt|从 assembly line|帚 feather duster|廴 stretch|袁 lidded crock|戠 kazoo|氐 calling card|壬 porter|咼 jawbone|蒦 vessels|俞 butchers|夹 scissors|隶 sieve|复 double back|匚 box|攸 dancer|亢 whirlwind|扁 scrapbook|喿 furniture|兹 mothballs|辟 ketchup|耒 plough|賁 haystack|气 steam|龰 footprint|习 wing|尹 mop|夬 guillotine|釆 animal tracks|娄 rice woman|癶 teepee|枼 Tarzan|㓁 paper punch|咸 march|彔 dustpan|埶 mini-tractor|竟 mirror|劦 triceps|朮 pole|于 potato|巛 flood|寉 turkey house|𠂢 rag|弗 dollar|朿 thorn belt|乇 lock of hair|孚 fledgling|睘 trampoline|𠔉 quarter|叚 staples|耑 comb|屰 mountain goat|尃 acupuncturist|离 sheik|鬲 tripod|戍 march|丗 buckle|卬 stamp album|孰 round child|电 eel|奐 swap|舛 ballerina|并 puzzle|尓 hammock|奞 big turkey|溥 specialist|粦 shoeshine|壴 drum|丩 cornucopia|豸 skunk|菐 upside-down row|戌 march|荅 answer box|亚 row|匊 rice cooker|帛 napkin|敝 shredder|亶 nightbreak tower|陏 lazy road|闌 east gate|⺗ valentine|卉 haystack|奚 clawed husband|丆 by one's side|𠂇 by one's side|䒑 horns|龷 salad|⺷ sheep|劵 quarter|哥 can-can|𠂤 maestro|冏 bright window|昷 hot dish|巷 back alley|佰 hundred men|敕 imperial order|䏍 fleshy elbow|𢆉 needle vase|夭 bent heavens|CDP-8BC4 white spring|畀 gift table|匈 sheaf shovel|垔 hearth|㳟 bonsai salad|㝵 bill poster|㔾 fingerprint|忩 public heart|䚯 cross words|滕 quarter horse|甶 oni mask|乎 question mark|CDP-8CB8 arrow|禹 gnat|叟 Buddha's hand|卦 ivy wand|宁 nail house|敫 white compass|冉 jewelled belt|亟 decay|絜 flick knife|崔 mountain turkey|厷 elbow side|忝 valentine|斿 child banner|戉 parade axe|旡 waitress|坴 rice seedlings|匀 ladle|𦥑 staples|𬀷 piglets|宓 heart mountain|苟 phrase|烝 helping hand|夅 sunglasses|豦 tiger pig|彑 broom head|沓 water tongue|弯 apple bow|縣 prefecture|隽 fist turkey|旉 arrowhead|戊 parade|乡 home cocoon|舄 mortar|罔 glass jar|冘 garter|彖 pig broom|髟 hairstyle|寍 dish house|夸 chandelier|它 wind chimes|卂 cross|涂 wet scales|楚 grove zoo|閏 jewelled gate|夆 Macbeth|咨 next mouth|厓 ivy cliff|冢 crowned pig|䩗 leather moon|雍 mysterious turkey|彭 drumbeat|鼡 anemometer|莧 looking flowers|駦 quarter horse|癸 teepee heavens|显 sunny row|幵 twin poles|旁 fez|躬 body bow|戎 fiesta needle|𩵋 fish|蜀 spider|壳 empty shell|潘 wet dice|肙 mouth flesh|桀 ballerina tree|尗 small above|桼 lacquer tree|屮 sprout|堇 cabbage|胥 zoo flesh|澡 wash furniture|睿 deep valley|夗 mailbox|豈 mountain beans|殸 stone chime|矞 halberd window|粲 bone rice|亩 hat field|乕 tiger strap|𩾏 wind bird|羔 lamb|巠 loom|𥝢 wheat knot|䒑 horns'''
OV='''日 sun|言 words|金 metal|又 crotch|寸 glue|大 St. Bernard|力 muscle|頁 head|立 vase|衣 clothes|斤 axe|欠 yawn|由 sprout|己 snake|方 compass|酉 whiskey bottle|止 footprint|士 samurai|里 computer|卜 magic wand|且 shelf|足 wooden leg|示 altar|乙 fishhook|丁 nail|羽 wings|非 jail cell|莫 graveyard|臣 slave|云 rising cloud|生 cell|辰 dragon sign|尺 shaku-hachi|疋 zoo|至 climax|肖 candle|尚 outhouse|卯 hare sign|圭 ivy|余 scales|也 scorpion|巴 mosaic|斗 Big Dipper|申 monkey|勿 knot|午 pantomime horse|喬 angel|尭 strawman|胡 zombie|川 stream|川巛 stream|王玉 jewel|月肉 flesh|日曰 wagging tongue|亻人 person|儿八 human legs|⺍つ owl|⺍巛 owl|⺍吅 owl|士土 samurai|人^ umbrella|八_ animal legs|寺 Buddhist temple|兄 elder brother|召 seduce|亥 hog sign|寅 tiger sign|貞 upright|或 a certain pope|元 beginning|免 rabbit|兆 omen|朱 vermilion|吾 I (five mouths)|此 this here|菫 violet|巽 southeast|孟 dish child|舜 birdcage|朕 royal me|龍 old dragon|冫二 ice|冫氷 ice|耳聶 ear|匸匚 box|黒黑 black|歯齒 tooth|乃 fist|尤 one-legged dog|𦥑臼 staples|攵 taskmaster|頃 head tilt|西襾 whiskey bottle|戻 return|毋母 mother|乞 beg|而 comb|甫 dog tag|曽 increase|斉齊 altar cloth|弋 arrow|之 zigzag|公 public elbows|曼 mandala|酋 chieftain|某 so-and-so|叔 uncle|其 hamper|去 gone|内 inside'''
TY={'water':'氵水氺冫雨氷川巛永泉魚𩵋舟气酉','fire':'火灬炎光黒黑赤炭焦熱𬀷昜尞','plant':'木艹竹禾米禾林𡗗未末本束朱生麦麻其果桼耒青由甫菫堇瓜丰卉屮豆香黍才','earth':'土石山田厂⻖⻏里穴谷圭辰坴原丘岡甲井厓','blade':'刂刀斤戈金矢矛干弋辛殳几匕士士弓戊戌戍戎刃丁亅乙工斗且','human':'亻人女子儿大夫王臣父母毋毎者兄民童老耂尸匕厶己吏君廴⻌彳走行','flesh':'口目手扌月心忄耳足自止又攵⺤骨皮舌欠疋身血肉歹寸頁首面⺗爪疒長毛彡牙歯','beast':'馬牛羊犬⺨虫鳥隹豕鹿虎虍龍竜巴卯亥寅也禺羽角貝⺷羔申象鼠尭革韋','house':'宀广門戸家囗冂冖亠高京尚倉舎寺屋匚匸㓁古凵皿罒覀西車廾冊','sky':'日月白夕早旦昔星云風立音⺍⺌小少天光乎寒明是易旬','spirit':'礻示鬼卜占厷凶兆申死若咅幺糸玄衤衣巾言文方亡云丷巽可'}
FT={}
for t,s in TY.items():
    for c in s: FT.setdefault(c,t)
TL=list(TY)
nm={}
for s in (NAMES,OV):
    for x in s.split('|'):
        a,b=x.split(' ',1); nm[a]=b
def num(v):
    t=('%.1f'%v).removesuffix('.0')
    if t in('-0','0'): return '0'
    return t.replace('0.','.',1) if t.startswith(('0.','-0.')) else t
def rnd(d):
    o=''
    for c,a in re.findall(r'([a-zA-Z])([^a-zA-Z]*)',d):
        n=[num(float(v)) for v in re.findall(r'-?(?:\d+\.\d*|\.\d+|\d+)',a)]
        st={'M':2,'L':2,'C':6,'S':4,'Q':4,'T':2,'H':1,'V':1,'Z':0}[c.upper()]
        assert (len(n)%st==0 and n) if st else not n,(d,)
        o+=c+','.join(n).replace(',-','-')
    return o
import math
def bbox(ds):
    # approximate: evaluate path points
    X=[];Y=[]
    for d in ds:
        x=y=0
        for cmd,args in re.findall(r'([a-zA-Z])([^a-zA-Z]*)',d):
            n=[float(v) for v in re.findall(r'-?(?:\d+\.\d*|\.\d+|\d+)',args)]
            u=cmd.upper();rel=cmd!=u;st={'M':2,'L':2,'C':6,'S':4,'Q':4,'T':2,'H':1,'V':1}.get(u,0)
            for i in range(0,len(n) if st else 0,st or 1):
                a=n[i:i+st]
                if len(a)<st: break
                if u=='H': x=a[0]+(x if rel else 0)
                elif u=='V': y=a[0]+(y if rel else 0)
                else:
                    ox,oy=x,y
                    x=a[-2]+(ox if rel else 0);y=a[-1]+(oy if rel else 0)
                X.append(x);Y.append(y)
    return min(X),min(Y),max(X),max(Y)
P={};order=[]
def ptype(e,depth=0):
    if e in FT: return FT[e]
    g=load(e) if len(e)==1 else None
    if g is not None and depth<3:
        for x,o,s in split(g)[1]:
            t=ptype(x,depth+1) if x!=e else None
            if t: return t
    return None if depth else TL[sum(map(ord,e))%len(TL)]
SAME={'礻示':'礻','⺨犬':'⺨','飠食':'飠','衤衣':'衤','⻌辶':'⻌','艹艸':'艹'}
def part(e,o,pos,ds):
    key=e
    if o and o!=e and e+o in nm: key=e+o
    if e=='人' and pos=='top': key='人^'
    if e=='八' and pos=='bottom': key='八_'
    if key not in P:
        n=nm.get(key) or nm.get(e) or (R[e]['keyword_6th_ed'] if e in R else None)
        if not n: print('NONAME',key)
        n=re.sub(r'\s*\(.*?\)','',n or '?') if key!='吾' else 'five mouths'
        g=load(e) if len(e)==1 and key not in('月肉','人^') else None
        raw=strokes(g) if g is not None else ds
        if len(raw)!=len(ds): print('count',key,len(raw),len(ds))
        b=bbox(raw);
        P[key]=dict(i=len(P),g=e if len(e)==1 else '',n=n,t=ptype(e),b=[round(v,1) for v in b],s=[rnd(d) for d in raw])
    return P[key]['i']
BAD=re.compile(r'\b(kill|suicid|rape|sex|murder|naked|breast|penis|hitler|nazi|corpse|drunk|whore|bitch|damn|shit|fuck|jap|negro|genital|vagina|porn|prostitut|incest|condom|semen|anus|buttock|urin|faec|fec)',re.I)
V=defaultdict(list)
Js=set(J)
for l in '54321':
    v=json.load(open(f'/tmp/d5/o/data/json/vocab/n{l}.json'));v=v if isinstance(v,list) else list(v.values())[-1]
    for w in v:
        w['_l']=int(l)
        for c in set(w['word'])&Js: V[c].append(w)
def gl(ms):
    m='; '.join(ms[:2]) if len('; '.join(ms[:2]))<30 else ms[0]
    m=re.sub(r'\s*\([^)]*\)','',m).strip(' ;,')
    if len(m)>38: m=re.split(r'[,;]',m)[0]
    return m[:44]
db=sqlite3.connect('/tmp/d4/jamdict_data-1.5/jamdict_data/jamdict.db')
pri={}
for idq,t,tags in db.execute("select k.idseq,k.text,group_concat(p.text) from Kanji k join KJP p on p.kid=k.ID group by k.ID"):
    if re.search('ichi1|news1|spec1',tags) and len(t)<=4:
        m=re.search(r'nf(\d+)',tags);pri.setdefault(t,(idq,int(m[1]) if m else 30 if 'ichi1' in tags else 45))
bych=defaultdict(list)
for t,(i,r) in pri.items():
    for c in set(t)&Js: bych[c].append((r+len(t)*2,t,i))
def jm(t,i):
    rd=db.execute("select text from Kana where idseq=? order by ID limit 1",(i,)).fetchone()[0]
    sid=db.execute("select ID from Sense where idseq=? order by ID limit 1",(i,)).fetchone()[0]
    g=[x[0] for x in db.execute("select text from SenseGloss where sid=? and (lang='eng' or lang='' or lang is null)",(sid,))]
    uk=db.execute("select 1 from misc where sid=? and text like '%kana%'",(sid,)).fetchone()
    return rd,g,uk
def rare(k):
    r=[]
    for i,t,kid in db.execute("select idseq,text,ID from Kanji where text like ?",('%'+k+'%',)):
        if len(t)<=4:
            tg=[x[0] for x in db.execute("select text from KJP where kid=?",(kid,))]
            if tg: r.append((len(t),t,i))
    return sorted(r)
def sent(w,k):
    c=[e for e in w.get('examples') or [] if k in e['ja'] and len(e['ja'])<=24 and not BAD.search(e['en']) and len(e['en'])<70]
    if not c: return None
    e=min(c,key=lambda e:len(e['ja'])-(5 if e['ja'][-1] in '！!' else 0)); f=e.get('furigana') or e['ja']
    return [f,e['en']]
out=defaultdict(list);miss=[];cov=Counter();ns=0
for k in J:
    lv=K[k]['jlpt_new'];g=load(k);allp,ps,loose=split(g);ds=[rnd(p.get('d')) for p in allp];raw=[p.get('d') for p in allp]
    poss={}
    for c in g.iter():
        e=c.get(N+'element')
        if e: poss.setdefault(e,c.get(N+'position'))
    pl=[]
    if len(ps)>=2:
        for e,o,s in ps: pl.append([part(e,o,poss.get(e),[raw[i] for i in s]),sorted(set(s))])
    ws=[]
    c=sorted(V[k],key=lambda w:(len(w['word'])>4,max(0,lv-0-w['_l'])*-.0+(0 if w['_l']>=lv else 2)+len(w['word'])*.4+(0 if w.get('examples') else 1.2)+(1 if w['word'][0]!=k else 0)*.5,))
    seen=set()
    for w in c:
        m=gl(w['meanings'])
        if BAD.search(m) or m.lower() in seen or w['word'] in seen or len(w['word'])>6 or not m: continue
        seen|={m.lower(),w['word']};ws.append([w['word'],w['reading'].split('/')[0].split('、')[0].strip(),m,sent(w,k)])
        if len(ws)==3: break
    if len(ws)<3:
        for r,t,i in sorted(bych[k])+(rare(k) if not ws and not bych[k] else []):
            if t in seen: continue
            rd,gs,uk=jm(t,i)
            if not gs or (uk and bych[k]): continue
            m=gl(gs)
            if BAD.search(m) or m.lower() in seen or not m: continue
            seen|={m.lower(),t};ws.append([t,rd,m,None])
            if len(ws)==3: break
    cov[len(ws)]+=1
    if not ws: miss.append(k)
    if not ws: continue
    ws=[w if w[3] else w[:3] for w in ws]; ns+=any(len(w)>3 for w in ws)
    on=K[k]['readings_on'][:2];ku=K[k]['readings_kun'][:2]
    out[lv].append(dict(k=k,w=R[k]['keyword_6th_ed'] or K[k]['meanings'][0],r=[on,[x.strip('-') for x in ku]],s=ds,p=pl,v=ws))
print('words',cov,'none:',''.join(miss),'with sentence',ns)
out_dir='/tmp/w/site';os.makedirs(out_dir,exist_ok=True)
def dump(f,rows): open(f'{out_dir}/{f}','w',encoding='utf8').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n')
dump('parts.json',[{k:v for k,v in p.items() if k!='i'} for p in P.values()])
for l in out: dump(f'n{l}.json',out[l])
print(len(P),Counter(p['t'] for p in P.values()))
dn=Counter(p['n'] for p in P.values());print('dup',[(n,[k for k in P if P[k]['n']==n]) for n,c in dn.items() if c>1])
sig=defaultdict(list)
for l in out:
    for r in out[l]:
        if r['p']: sig[tuple(sorted(x[0] for x in r['p']))].append(r['k'])
print('same recipe',[v for v in sig.values() if len(v)>1])
wk=Counter(r['w'] for l in out for r in out[l]);print('dupkw',[w for w,c in wk.items() if c>1])
print('solo',Counter((l,not r['p']) for l in out for r in out[l]))
print('total',sum(map(len,out.values())),{l:len(v) for l,v in out.items()})
for r in []: print(json.dumps({**r,'s':r['s'][:2]},ensure_ascii=False))
