"""Deterministic campaign pressure check. Python 3.10+. No game engine dependencies."""
import json
WORLD = 'sla nor gre egy jap cel azt chi'.split()
HP = [108, 128, 148, 168, 188]
LIGHT = [9, 10, 11, 12, 13]
HEAVY = [24, 27, 30, 33, 36]
STANCES = ['guard', 'rush', 'read']
# Offsets rotate the first heavy blow between turns 2, 3 and 4.
def fight(w, role, act, offset, policy, *, trace=False):
    cap=100+{'gre': 8, 'jap': 4, 'cel': -2, 'azt': -6, 'chi': -3, 'nor': 2}.get(w,0)+[16,-7,-10,-8,0,0,-7,-7][role]
    hp=cap
    energy=3 if role==7 else 4
    enemy=HP[act]
    guard_chain=0
    last=''
    chain=0
    first=True
    for t in range(1,31):
        heavy=t>=offset and (t-offset)%3==0
        weak=t>offset and (t-offset)%3==1
        free=w=='gre' and first
        spell=energy>=3 or free
        if heavy and policy!='rush':
            a='G'
        elif policy=='read' and w=='jap' and last=='G':
            a='S'
        elif policy=='read' and w in ('chi','azt','sla','egy') and last=='M':
            a='S'
        elif policy=='read' and spell and not weak and t==offset-1 and not free:
            a='S'
        else:
            a='M' if spell else 'S'
        chain = chain+1 if last==a else 1
        wounded=2*hp<cap
        if w=='cel' and (t%2 or a=='G'): hp=min(cap,hp+2)
        if w=='nor' and t%4==0 and a!='G': hp-=2
        if w=='jap' and heavy and a!='G': hp-=3
        if role==6 and weak and a=='G': energy=max(0,energy-1)
        d=0
        if a=='G':
            guard_chain+=1
            if role==5 and guard_chain==1: hp=min(cap,hp+6)
            if role!=0 or guard_chain==1: energy+=3
        else:
            if a=='S':
                energy+=1
                d=18+(-2 if role==5 else 4 if role==1 else 0)
                if role==1 and chain>=3: hp-=3
            else:
                d=24+(6 if role==2 else 0)
                if free: hp-=5
                else: energy-=3
                first=False
                if role==2 and chain>=2: hp-=4
            if role==0: d-=2
            if role==3 and t==1: d+=17
            if role==4: d+=-1+6*(guard_chain==1)
            if role==7 and wounded: d+=4
            if w=='sla' and a==last: hp-=7
            if w=='egy' and a==last and not weak: energy-=1
            if w=='nor' and wounded and a=='S': d*=1.5
            if w=='jap' and last=='G' and a=='S': d*=1.7
            if w=='chi' and {last,a}=={'M','S'}:
                d*=1.4
                energy-=1
            if weak: d=d*(2 if w=='egy' else 1.6)+9*(role==6)
            d=int(d+0.5)
            if hp<=0: return False,t,0
            if w=='azt':
                if a!=last: hp=min(cap,hp+min(d,enemy)//5)
                else: hp-=4
            enemy-=d
            guard_chain=0
        energy=max(0,min(6,energy))
        # Standard scenario saves ancestor calls, sustaining the early defensive bonus.
        if enemy>0:
            incoming=HEAVY[act] if heavy else LIGHT[act]
            if w=='sla': incoming=max(0,incoming-3)
            if a=='G': incoming=(incoming+3)//4
            hp-=incoming
        if trace: print(t,a,d,hp,enemy,energy)
        if hp<=0: return False,t,0
        if enemy<=0: return True,t,hp
        last=a
    return False,30,hp

def grid():
    out=[]
    for w in WORLD:
        for role in range(8):
            for act in range(5):
                for offset in (2,3,4):
                    for p in STANCES:
                        win,t,hp=fight(w,role,act,offset,p)
                        out.append(dict(w=w,role=role,act=act,offset=offset,policy=p,win=win,turns=t,hp=hp))
    return out
def metrics(rows):
    return [round(100*sum(r['win'] for r in rows)/len(rows),1),round(sum(r['turns'] for r in rows)/len(rows),1)]
def report():
    rows=grid()
    assert len(rows)==2880
    return {k:{str(v):metrics([r for r in rows if r[k]==v]) for v in dict.fromkeys(r[k] for r in rows)} for k in ['w','role','act','policy']}
if __name__=='__main__':
    print(json.dumps(report(),indent=2))
