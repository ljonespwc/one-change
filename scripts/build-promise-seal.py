"""Rebuild the scalable homepage promise seal with FontTools (authoring only).

The approved soft 3D concept is recreated with editable vector surfaces.
Text uses the project's licensed Jakarta font outlines, so the SVG has no
runtime font or embedded bitmap dependency. All copy is set here.
"""
from pathlib import Path
from math import sin, cos, degrees
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen

root=Path(__file__).resolve().parents[1]
font=TTFont(root/'public/fonts/jakarta-extrabold.ttf')
glyphs=font.getGlyphSet(); cmap=font.getBestCmap(); advances=font['hmtx'].metrics
units=font['head'].unitsPerEm
defs={}
def n(value):return f'{value:.2f}'.rstrip('0').rstrip('.') or '0'
def s(value):return f'{value:.6f}'.rstrip('0').rstrip('.') or '0'
def glyph(char):
    name=cmap[ord(char)]
    key=f'g{ord(char)}'
    if key not in defs:
        pen=SVGPathPen(glyphs,ntos=n);glyphs[name].draw(pen)
        defs[key]=f'<path id="{key}" d="{pen.getCommands()}"/>'
    return key,advances[name][0]
def width(text,size,spacing=0):
    return sum(advances[cmap[ord(c)]][0] for c in text)*size/units+spacing*(len(text)-1)
def line(text,size,baseline,spacing=0):
    scale=size/units;x=200-width(text,size,spacing)/2;out=[]
    for char in text:
        key,advance=glyph(char)
        if char!=' ':out.append(f'<use href="#{key}" transform="translate({n(x)} {n(baseline)}) scale({s(scale)} -{s(scale)})"/>')
        x+=advance*scale+spacing
    return ''.join(out)
def arc(text,size,radius,center_y,spacing):
    total=width(text,size,spacing);cursor=-total/2;out=[];scale=size/units
    for char in text:
        key,advance=glyph(char);w=advance*scale
        angle=(cursor+w/2)/radius
        if char!=' ':
            x=200+radius*sin(angle);y=center_y-radius*cos(angle)
            out.append(f'<use href="#{key}" transform="translate({n(x)} {n(y)}) rotate({n(degrees(angle))}) translate({n(-w/2)} 0) scale({s(scale)} -{s(scale)})"/>')
        cursor+=w+spacing
    return ''.join(out)

promise=arc('OUR PROMISE',26,138,208,1.4)
number=line('100',130,214,-3)
opinions=line('opinions',38,268,-.6)
deadline=line('within 72 hours',27,303,-.4)
defs['number']=f'<g id="number">{number}</g>'
extrusion=''.join(f'<use href="#number" transform="translate({n(i*.42)} {n(i)})"/>' for i in range(7,0,-1))

svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" role="img" aria-labelledby="title desc">
<title id="title">Our promise: 100 opinions within 72 hours</title>
<desc id="desc">A softly rounded orange seal, tilted to the left, with raised cream numerals and purple lettering.</desc>
<defs>
<linearGradient id="edge" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#ffad35"/><stop offset=".55" stop-color="#ed7e0a"/><stop offset="1" stop-color="#ad4c00"/></linearGradient>
<linearGradient id="rim" x1=".1" y1="0" x2=".7" y2="1"><stop stop-color="#ffdc88"/><stop offset=".3" stop-color="#ffb345"/><stop offset=".72" stop-color="#f58a12"/><stop offset="1" stop-color="#d96800"/></linearGradient>
<radialGradient id="face" cx=".35" cy=".25" r=".85"><stop stop-color="#ffb23c"/><stop offset=".56" stop-color="#ff961c"/><stop offset=".87" stop-color="#f98309"/><stop offset="1" stop-color="#e57100"/></radialGradient>
<linearGradient id="rimLight" x1=".2" y1="0" x2=".65" y2="1"><stop stop-color="#ffe5a4" stop-opacity=".9"/><stop offset=".48" stop-color="#ffd17a" stop-opacity=".2"/><stop offset="1" stop-color="#ffd17a" stop-opacity="0"/></linearGradient>
<linearGradient id="creamSide" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#e9be6d"/><stop offset="1" stop-color="#b8792d"/></linearGradient>
<linearGradient id="creamFace" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#fff9df"/><stop offset=".48" stop-color="#fff0c4"/><stop offset="1" stop-color="#f7dba1"/></linearGradient>
<filter id="sealShadow" x="-25%" y="-25%" width="160%" height="160%" color-interpolation-filters="sRGB"><feDropShadow dx="6" dy="11" stdDeviation="9" flood-color="#5b310d" flood-opacity=".27"/></filter>
<filter id="letterShadow" x="-20%" y="-30%" width="150%" height="170%" color-interpolation-filters="sRGB"><feDropShadow dx="2" dy="6" stdDeviation="3" flood-color="#914304" flood-opacity=".47"/></filter>
<filter id="softEdge" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.5"/></filter>
<filter id="softNumber" x="-10%" y="-15%" width="130%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="2.3" result="bump"/><feSpecularLighting in="bump" surfaceScale="5" specularConstant=".6" specularExponent="18" lighting-color="#fff9e4" result="light"><fePointLight x="100" y="30" z="150"/></feSpecularLighting><feComposite in="light" in2="SourceAlpha" operator="in" result="highlight"/><feComposite in="SourceGraphic" in2="highlight" operator="arithmetic" k2="1" k3=".75"/></filter>
{''.join(defs.values())}
</defs>
<g id="seal" transform="rotate(-8 200 200)">
<g id="body" filter="url(#sealShadow)"><circle cx="200" cy="201" r="164" fill="url(#edge)"/><circle cx="200" cy="190" r="164" fill="url(#rim)"/></g>
<circle cx="200" cy="189" r="157" fill="url(#face)" filter="url(#softEdge)"/>
<circle cx="200" cy="190" r="159" fill="none" stroke="url(#rimLight)" stroke-width="5" filter="url(#softEdge)"/>
<g id="raised-number" stroke-linejoin="round" stroke-linecap="round">
<g fill="url(#creamSide)" stroke="#d39a4b" stroke-width="40" filter="url(#letterShadow)">{extrusion}</g>
<use href="#number" fill="url(#creamFace)" stroke="#fff1c9" stroke-width="40" filter="url(#softNumber)"/>
</g>
<g id="copy" fill="#34204f">{promise}{opinions}{deadline}</g>
</g>
</svg>'''
target=root/'public/brand/promise-seal.svg'
target.write_text(svg+'\n')
print(f'{target}: {target.stat().st_size:,} bytes; deadline width {width("within 72 hours",27,-.4):.1f}/400')
