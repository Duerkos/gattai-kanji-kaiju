import xml.etree.ElementTree as ET,json,csv,glob,os
from collections import Counter,defaultdict
N='{http://kanjivg.tagaini.net}'
D=glob.glob('/tmp/d3/*/kanji')[0]
def load(ch):
    f=f'{D}/{ord(ch):05x}.svg'
    if not os.path.exists(f): return None
    s=open(f,encoding='utf8').read(); i=s.index('<svg')
    s=s[i:].replace('https://kanjivg.tagaini.net/','http://kanjivg.tagaini.net').replace('<svg','<svg xmlns:kvg="http://kanjivg.tagaini.net"',1) if 'xmlns:kvg' not in s[i:i+300] else s[i:].replace('https://kanjivg.tagaini.net/','http://kanjivg.tagaini.net')
    r=ET.fromstring(s); return r[0][0]
def strokes(g): return [p.get('d') for p in g.iter() if p.tag.endswith('path')]
def info(g): return g.get(N+'element'),g.get(N+'original'),g.get(N+'part'),g.get(N+'number'),g.get(N+'position')
def split(g):
    """first-level parts: list of [element,original,strokeidx list]"""
    allp=[p for p in g.iter() if p.tag.endswith('path')]; ix={id(p):i for i,p in enumerate(allp)}
    out=[];loose=[];merge={}
    def walk(n):
        for c in n:
            if c.tag.endswith('path'): loose.append(ix[id(c)]);continue
            e,o,pt,num,pos=info(c)
            if not e: walk(c);continue
            st=[ix[id(p)] for p in c.iter() if p.tag.endswith('path')]
            if pt:
                k=(e,num)
                if k in merge and pt!='1': merge[k][2]+=st;continue
                r=[e,o,st];merge[k]=r;out.append(r)
            else: out.append([e,o,st])
    walk(g); return allp,out,loose
