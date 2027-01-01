import sys,re,unicodedata
p='/home/claude/gmcfi-website/docs/jarai-sanasto.md'; s=open(p,encoding='utf8').read()
J=" (luettu suoraan JBSV14:stä)"
f=lambda x:unicodedata.normalize('NFC',x).strip().lower()
ORD="1 Moos.|2 Moos.|3 Moos.|4 Moos.|5 Moos.|Joos.|Tuom.|Ruut|1 Sam.|2 Sam.|1 Kun.|2 Kun.|1 Aik.|2 Aik.|Esra|Neh.|Est.|Job|Ps.|Sananl.|Saarn.|Laul. l.|Jes.|Jer.|Valit.|Hes.|Dan.|Hoos.|Joel|Aam.|Ob.|Joona|Miika|Nah.|Hab.|Sef.|Hagg.|Sak.|Mal.|Matt.|Mark.|Luuk.|Joh.|Ap. t.|Room.|1 Kor.|2 Kor.|Gal.|Ef.|Fil.|Kol.|1 Tess.|2 Tess.|1 Tim.|2 Tim.|Tit.|Filem.|Hepr.|Jaak.|1 Piet.|2 Piet.|1 Joh.|2 Joh.|3 Joh.|Juud.|Ilm.".split("|")
def key(c):
    b,n=c.rsplit(" ",1); return ORD.index(b),int(n)
have={}
for l in s.split("\n"):
    c=[x.strip() for x in l.strip().strip("|").split("|")]
    if l.startswith("|") and len(c)==3: have.setdefault(f(c[0]),(c[0],c[1],c[2]))
hj={f(v[1]):v[0] for v in have.values()}
out="";n=mg=0;rows="";title=None;ch=[];ch2=[]
def flush():
    global out,rows
    if title and rows: out+=f"### {title}{J}\n| Suomi | Jarai | Kohta |\n|---|---|---|\n{rows}\n"
    rows=""
for l in open(sys.argv[1],encoding='utf8').read().split("\n"):
    l=l.strip()
    if not l: continue
    if l[0]=="#": flush(); title=l[1:].strip(); continue
    if l[0]=="&": ch2+=[x.strip() for x in l[1:].split(",")]; continue
    if l[0]=="@": ch+= [x.strip() for x in l[1:].split(",")]; continue
    r=[x.strip() for x in l.split("|")]; assert len(r)==3,l
    b=re.sub(r" \d.*$","",r[2]); assert b in ORD,(l,b)
    if f(r[1]) in hj: print("SAMA JARAI:",r[0],"|",hj[f(r[1])],"|",r[1]); continue
    if f(r[0]) in have:
        o=have[f(r[0])]; row=f"| {o[0]} | {o[1]} | {o[2]} |"
        if s.count(row)==1 and len(o[1].split(","))<3 and f(r[1]) not in f(o[1]) :
            s=s.replace(row,f"| {o[0]} | {o[1]}, {r[1]} | {o[2]}, {r[2]} |"); mg+=1; print("LIITETTY:",o[0],"|",o[1],"+",r[1]); have[f(r[0])]=(o[0],o[1]+", "+r[1],o[2]+", "+r[2]); hj[f(r[1])]=o[0]
        else: print("ON JO:",o)
        continue
    hj[f(r[1])]=r[0]; have[f(r[0])]=tuple(r); rows+="| "+" | ".join(r)+" |\n"; n+=1
flush()
m="### Epävarmat (älä käytä tarkistamatta)\n"; assert s.count(m)==1; s=s.replace(m,out+m)
g=re.search(r"(Kokonaan tekstinä: )(.*?)(\. Osittain: )",s); L=[x.strip() for x in g.group(2).split(",")]
for c in ch:
    key(c)
    if c in L: print("LUKU JO:",c)
    else: L.append(c)
L.sort(key=key); s=s[:g.start(2)]+", ".join(L)+s[g.end(2):]
M="\n\nUudet sanat poimittu (luku käyty läpi sana sanalta, koko tekstiä ei luettu): "
if ch2:
    if M not in s:
        i=s.index("\n",s.index("Kokonaan tekstinä: ")); s=s[:i]+M+"."+s[i:]
    i=s.index(M)+len(M); j=s.index("\n",i); L2=[x.strip() for x in s[i:j].rstrip(".").split(",") if x.strip()]
    for c in ch2:
        key(c); assert c not in L,("jo luettu",c)
        if c not in L2: L2.append(c)
    L2.sort(key=key); s=s[:i]+", ".join(L2)+"."+s[j:]; print("läpikäytyjä",len(L2),"yhteensä",len(L)+len(L2))
assert "Ɓ" not in s
open(p,'w',encoding='utf8').write(s); print("uusia",n,"liitetty",mg,"lukuja",len(L),"rivejä",len(have))
