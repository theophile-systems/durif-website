"""Regenerate editorial social cards (new typographic artwork, no third-party photos).
Optional tool: Python 3 + Pillow; no build dependency.
Use DURIF_SERIF / DURIF_SANS to override TrueType font paths on Windows.
"""
from pathlib import Path
import os, math
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parents[1]/'public'/'assets'/'social'
ROOT.mkdir(parents=True,exist_ok=True)
def font_path(env,options):
    return os.environ.get(env) or next((x for x in options if Path(x).is_file()),options[-1])
serif=font_path('DURIF_SERIF',['/usr/share/fonts/truetype/artifacts/playfair-display/PlayfairDisplay_700Bold.ttf','C:/Windows/Fonts/georgia.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'])
sans=font_path('DURIF_SANS',['/usr/share/fonts/truetype/artifacts/inter/Inter_400Regular.ttf','C:/Windows/Fonts/segoeui.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'])
topics={
 'arthurien':('Merlin et l’Homme vert','Merlin and the Green Man','Merlín y el Hombre Verde'),
 'propheties':('Grand Monarque et prophéties','The Grand Monarch and prophecies','Gran Monarca y profecías'),
 'cosmologies':('Cosmologies et spiritualité','Cosmologies and spirituality','Cosmologías y espiritualidad'),
 'cooperation':('Information et coopération','Information and cooperation','Información y cooperación'),
 'institutions':('Institutions et société','Institutions and society','Instituciones y sociedad'),
 'elvita':('Elvita : le projet documenté','Elvita: the documented project','Elvita: el proyecto documentado'),
 'references':('Bibliothèque documentaire','Reference library','Biblioteca documental'),
 'authors':('Auteurs et personnalités','Authors and figures','Autores y figuras'),
 'updates':('Nouvelles parutions','New publications','Nuevas publicaciones'),
 'timeline':('Chronologie','Timeline','Cronología'),
 'encyclopedia':('Index encyclopédique','Encyclopedic index','Índice enciclopédico'),
}
bg='#173e36'; ink='#fffaf0'; gold='#d5b77c'; pale='#a8c3b2'; tone='#285c50'
def wrap(draw,txt,f,maxwidth):
    lines=[]; line=''
    for word in txt.split():
        trial=f'{line} {word}'.strip()
        if draw.textlength(trial,font=f)>maxwidth and line:
            lines.append(line);line=word
        else:line=trial
    return lines+[line]
for idx,(key,titles) in enumerate(topics.items()):
 for i,lang in enumerate(('fr','en','es')):
    im=Image.new('RGB',(1200,630),bg);d=ImageDraw.Draw(im)
    # Original editorial geometric motif, distinct for every topic.
    d.rectangle((0,0,17,629),fill=gold);d.rectangle((915,0,1199,629),fill='#1e6864')
    cx,cy=1030,315
    if idx in (0,1,2):
        for j in range(1,5):
            r=35+j*40;d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=pale if j==4 else tone,width=2)
        for a in range(0,360,45 if idx==0 else 60 if idx==1 else 30):
            rad=math.radians(a+idx*10);x=cx+160*math.cos(rad);y=cy+160*math.sin(rad)
            d.line((cx,cy,x,y),fill=gold,width=2)
            d.ellipse((x-5,y-5,x+5,y+5),fill=gold)
    elif idx in (3,4,5):
        pts=[(950,135),(1080,165),(1000,255),(1140,320),(955,420),(1100,475)]
        for j,p in enumerate(pts):
            for q in pts[j+1:]:
                if (j+idx)%2==0 or (p[1]-q[1])**2<40000:d.line((*p,*q),fill=pale,width=2)
            d.ellipse((p[0]-9,p[1]-9,p[0]+9,p[1]+9),fill=gold)
    else:
        for j in range(5):
            x=940+j*14;y=102+j*78
            d.rounded_rectangle((x,y,1160,y+62),radius=4,outline=pale,width=2)
            d.line((x+20,y+20,1110,y+20),fill=gold,width=2)
            d.line((x+20,y+40,1070,y+40),fill=tone,width=2)
    small=ImageFont.truetype(sans,26)
    brand=ImageFont.truetype(serif,37)
    d.text((68,52),'SYLVAIN DURIF',font=small,fill=gold)
    d.line((67,99,852,99),fill=gold,width=2)
    title=titles[i]
    size=78
    while size>46:
        f=ImageFont.truetype(serif,size)
        lines=wrap(d,title,f,790)
        if len(lines)<=3 and all(d.textlength(x,font=f)<=790 for x in lines):break
        size-=2
    y=160
    for line in lines:
        d.text((65,y),line,font=f,fill=ink)
        y+=size+13
    d.line((67,509,852,509),fill=gold,width=2)
    d.text((68,535),('Portail documentaire indépendant','Independent documentary portal','Portal documental independiente')[i],font=small,fill=pale)
    d.text((68,571),'durif.theophile.systems',font=small,fill=ink)
    im.save(ROOT/f'{key}-{lang}.jpg',quality=88,optimize=True,progressive=True)
