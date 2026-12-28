"""Makes every root match what the player sees. Run after build.py and before clans.py.

1. Strokes that no root covered become a root of their own, so a kanji is always the sum of its roots.
2. Roots that look alike, or that share a glyph or a name, get the same class (field e in parts.json).
   The game accepts any member of the class and never uses one as a decoy.
"""
import json, os, re, sys
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ST = {'M': 2, 'L': 2, 'C': 6, 'S': 4, 'Q': 4, 'T': 2, 'H': 1, 'V': 1}
def points(d, n=9):
    out, x, y, pc = [], 0, 0, None
    for c, a in re.findall(r'([a-zA-Z])([^a-zA-Z]*)', d):
        v = [float(q) for q in re.findall(r'-?(?:\d+\.\d*|\.\d+|\d+)', a)]; u = c.upper(); rel = c != u; s = ST.get(u, 0)
        for i in range(0, len(v) if s else 0, s or 1):
            q = v[i:i + s]; dx, dy = (x, y) if rel else (0, 0)
            p = [(q[0] + dx, y)] if u == 'H' else [(x, q[0] + dy)] if u == 'V' else [(q[j] + dx, q[j + 1] + dy) for j in range(0, s, 2)]
            if u == 'M' and i == 0: out.append(p[0])
            else:
                if u == 'S': p = [(2 * x - pc[0], 2 * y - pc[1]) if pc else (x, y)] + p
                for t in np.linspace(.05, 1, 20):
                    if u in 'CS': out.append(tuple((1 - t) ** 3 * o + 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3 * e for o, a, b, e in zip((x, y), *p)))
                    else: out.append(tuple(o + (e - o) * t for o, e in zip((x, y), p[-1])))
                pc = p[1] if u in 'CS' else None
            x, y = p[-1]
    a = np.array(out); l = np.r_[0, np.cumsum(np.hypot(*np.diff(a, axis=0).T))]; t = np.linspace(0, l[-1], n)
    return np.c_[np.interp(t, l, a[:, 0]), np.interp(t, l, a[:, 1])]
def shape(ds):
    a = np.array([points(d) for d in ds]); lo, hi = a.min((0, 1)), a.max((0, 1)); return (a - (lo + hi) / 2) / max((hi - lo).max(), 28)
def far(a, b):  # the worst stroke decides, so one different stroke keeps two roots apart
    return 9 if a.shape != b.shape else np.sqrt(((a - b) ** 2).sum(2)).mean(1).max()
if __name__ == '__main__':
    load = lambda f: json.load(open(os.path.join(ROOT, f)))
    P = load('parts.json'); L = {l: load(f'n{l}.json') for l in range(1, 6)}
    N = [shape(p['s']) for p in P]; added = 0
    for rows in L.values():
        for k in rows:
            if not k['p']: continue
            used = {i for q in k['p'] for i in q[1]}; rest = [i for i in range(len(k['s'])) if i not in used]
            if not rest: continue
            runs = [[rest[0]]]
            for i in rest[1:]: runs[-1].append(i) if i == runs[-1][-1] + 1 else runs.append([i])
            if len(k['p']) + len(runs) > 5: runs = [rest]
            for r in runs:
                ds = [k['s'][i] for i in r]; s = shape(ds); d, j = min((far(s, n), j) for j, n in enumerate(N))
                if d > .12:
                    a = np.array([points(q) for q in ds]); j = len(P); N.append(s); added += 1
                    P.append(dict(g='', n=f"rest of {k['k']}", t='sign', b=[round(float(v), 1) for v in (*a.min((0, 1)), *a.max((0, 1)))], s=ds))
                k['p'].append([j, r])
            k['p'].sort(key=lambda q: q[1][0])
    up = list(range(len(P)))
    def top(i):
        while up[i] != i: i = up[i]
        return i
    pairs = []
    for i, p in enumerate(P):
        for j in range(i):
            q = P[j]; d = far(N[i], N[j])
            if (p['g'] and p['g'] == q['g']) or p['n'] == q['n'] or d < .085:
                if d < .085 and p['g'] != q['g'] and p['n'] != q['n']: pairs.append(f"{q['g'] or q['n']}{p['g'] or p['n']}{d:.2f}")
                a, b = sorted((top(i), top(j))); up[b] = a
    for g in ('口囗', '土士', '己巳', '戊戌戍', '千干于', '未末', '王玉主'):  # near twins at pit size
        ids = [i for i, p in enumerate(P) if p['g'] and p['g'] in g]
        for i in ids[1:]:
            a, b = sorted((top(ids[0]), top(i))); up[b] = a
    for i, p in enumerate(P): p['e'] = top(i)
    dump = lambda f, rows: open(os.path.join(ROOT, f), 'w', encoding='utf8').write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows) + '\n]\n')
    if '-n' not in sys.argv:
        dump('parts.json', P)
        for l, rows in L.items(): dump(f'n{l}.json', rows)
    print('new roots', added, 'most roots', max(len(k['p']) for r in L.values() for k in r)); print('lookalikes', *pairs)
    print('uncovered', sum(len({i for q in k['p'] for i in q[1]}) != len(k['s']) for r in L.values() for k in r if k['p']))
    print([(k['k'], [P[q[0]]['g'] or P[q[0]]['n'] for q in k['p']]) for r in L.values() for k in r if k['k'] in '年前今師舞妻楽求在事南夜旅'])
    from collections import defaultdict
    C = defaultdict(list)
    for p in P: C[p['e']].append(p['g'] or p['n'])
    print('classes', [''.join(c) for c in C.values() if len(c) > 2])
