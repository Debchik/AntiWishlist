/* Safe, original layered SVG character and decorative scene elements. */
(function(root){
"use strict";
const NS="http://www.w3.org/2000/svg";
function node(tag,a={},parent){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(a))e.setAttribute(k,v);if(parent)parent.append(e);return e}
function drawAvatar(target,profile,items,look){
 const C=RoomCore,a=C.avatar(profile);target.replaceChildren();const g=node("g",{stroke:"#59483f","stroke-width":2.2,"stroke-linejoin":"round","stroke-linecap":"round"},target);
 const p=(d,fill)=>node("path",{d,fill},g),r=(x,y,w,h,fill,rx=0)=>node("rect",{x,y,width:w,height:h,rx,fill},g),c=(cx,cy,r,fill)=>node("circle",{cx,cy,r,fill},g);
 const worn=t=>items.find(i=>i.id===look?.[t]&&i.category==="clothing")?.garment;
 const top=worn("top"),bottom=worn("bottom"),dress=worn("dress"),outer=worn("outer"),shoes=worn("shoes"),head=worn("head"),acc=worn("accessory");
 node("ellipse",{cx:0,cy:84,rx:32,ry:7,fill:"#795b49",opacity:.22,stroke:"none"},g);
 if(["long","ponytail","bob"].includes(a.hairStyle))p(a.hairStyle==="ponytail"?"M15 -22Q45 -24 42 21L25 29L15 10Z":"M-26 -5Q-34 25 -26 39H27Q35 13 26 -6Z",a.hair);
 p(bottom?.style==="skirt"?"M-20 41L-30 70H30L20 41Z":"M-19 39L-24 76H-8L0 56L9 76H24L19 39Z",bottom?.color||a.bottom);
 if(bottom?.style==="shorts"){p("M-21 62L-23 76H-10L-9 62ZM10 62L9 76H23L21 62Z",a.skin)}
 if(bottom?.style==="skirt"){p("M-15 70V78H-7V70M8 70V78H16V70",a.skin)}
 r(-25,72,19,10,shoes?.color||"#604e43",4);r(7,72,19,10,shoes?.color||"#604e43",4);
 if(shoes?.style==="boots"){r(-23,65,16,12,shoes.color,2);r(8,65,16,12,shoes.color,2)}
 const body=dress||top,bc=body?.color||a.top;
 p("M-17 17Q-28 17 -31 33L-33 48L-23 51L-18 33H18L23 51L33 48L31 33Q28 17 17 17Z",body?.style==="tee"?a.skin:bc);if(body?.style==="tee")p("M-17 17Q-28 17 -31 33L-20 38L-15 29H15L20 38L31 33Q28 17 17 17Z",bc);
 if(dress)p(dress.style==="overall"?"M-18 20H18V60H8L0 50L-8 60H-18Z":"M-18 20H18L29 69H-29Z",bc);else r(-23,18,46,34,bc,10);
 const pattern=(item,y1,y2)=>{if(!item)return;if(item.pattern==="stripe"||item.pattern==="check"){for(let y=y1;y<y2;y+=7)node("path",{d:"M-15 "+y+"H15",stroke:item.accent,"stroke-width":2},g)}if(item.pattern==="check"){for(let x=-10;x<=10;x+=10)node("path",{d:"M"+x+" "+y1+"V"+y2,stroke:item.accent,"stroke-width":2},g)}if(item.pattern==="graphic")node("path",{d:"M0 26L4 33L12 34L6 39L8 47L0 43L-8 47L-6 39L-12 34L-4 33Z",fill:item.accent,stroke:"none"},g)};
 pattern(body,24,dress?55:48);
 if(top?.style==="shirt")p("M-10 18L0 28L10 18M0 28V49","none");
 if(outer){p(outer.style==="coat"?"M-25 18L-34 66H-9V25L0 19L9 25V66H34L25 18Z":"M-25 18L-33 48H-11V26L0 18L11 26V48H33L25 18Z",outer.color);if(outer.style==="hoodie")p("M-17 20Q0 37 17 20","none");}
 c(0,0,25,a.skin);c(-25,2,5,a.skin);c(25,2,5,a.skin);
 const hair={short:"M-25 -2Q-34 -32 0 -29Q30 -31 26 0L16 -9L8 -18L-6 -8Z",long:"M-25 9Q-37 -34 0 -31Q37 -34 26 12L19 -11L3 -19L-19 -3Z",bob:"M-25 12Q-34 -32 0 -31Q32 -32 26 12L18 -13L-16 -9Z",curly:"M-25 -3Q-38 -19 -23 -25Q-24 -39 -9 -32Q3 -42 12 -32Q32 -36 32 -17L26 1L12 -11L0 -16L-15 -8Z",buzz:"M-25 -5Q-26 -29 0 -29Q25 -29 25 -5Q0 -17 -25 -5Z",ponytail:"M-25 1Q-30 -32 0 -30Q32 -30 25 0L17 -13L-17 -12Z"};
 if(hair[a.hairStyle])p(hair[a.hairStyle],a.hair);
 c(-9,2,2.4,a.eyes);c(9,2,2.4,a.eyes);
 if(a.beard)p("M-19 9Q-17 25 0 25Q17 25 19 9L10 15L0 13L-10 15Z",a.hair);
 p("M-4 10Q0 14 4 10","none");
 if(a.glasses||acc?.style==="glasses"){const color=acc?.color||"#59483f";node("rect",{x:-17,y:-3,width:15,height:12,rx:4,fill:"none",stroke:color},g);node("rect",{x:2,y:-3,width:15,height:12,rx:4,fill:"none",stroke:color},g);node("path",{d:"M-2 2H2",stroke:color},g)}
 if(head){p(head.style==="beanie"?"M-28 -8Q-29 -40 0 -40Q29 -40 28 -8Z":"M-28 -9Q-26 -38 0 -38Q24 -38 26 -9L38 -6L-28 -6Z",head.color);if(head.style==="hat")r(-35,-12,70,7,head.accent,3)}
 if(acc?.style==="scarf"){r(-18,17,36,9,acc.color,4);r(7,23,9,22,acc.color,2)}
 if(acc?.style==="bag"){p("M-20 18L23 53","none");r(13,42,19,18,acc.color,3)}
}
function avatarPreview(profile,items,outfit){const s=node("svg",{viewBox:"-55 -48 110 142",role:"img","aria-label":"Персонаж"});drawAvatar(s,profile,items,outfit);return s}
const themes={
home:{wall:["#f8e9ca","#e8c9a6"],floor:["#c39370","#e4b98e"],sign:"HOME",color:"#956749"},
library:{wall:["#e9dfbc","#cfba8f"],floor:["#99744f","#caac7d"],sign:"LIBRARY",color:"#6b7751"},
games:{wall:["#ddd9eb","#bfb5cf"],floor:["#87788d","#b6a4ae"],sign:"GAME ROOM",color:"#75618b"},
wardrobe:{wall:["#f4dfdf","#e4bdc3"],floor:["#b28b87","#e0b7ad"],sign:"WARDROBE",color:"#a16678"},
studio:{wall:["#dce4df","#b9cbc6"],floor:["#768e8b","#afc6b6"],sign:"STUDIO",color:"#577e79"},
gallery:{wall:["#f5e1cc","#dcbda4"],floor:["#b08a73","#dec1a1"],sign:"GALLERY",color:"#a56948"},
workshop:{wall:["#e2dfbd","#c9c09a"],floor:["#9a805c","#c5ae85"],sign:"WORKSHOP",color:"#7e7852"}
};
function decorate(theme,season){
 const t=themes[theme]||themes.home,doc=document;
 const stops=(id,colors)=>doc.getElementById(id).querySelectorAll("stop").forEach((s,i)=>s.setAttribute("stop-color",colors[i]));
 stops("wall",t.wall);stops("floor",t.floor);
 const sky={spring:["#badfd2","#f3d9bd"],summer:["#8dcad8","#ffedba"],autumn:["#c4b5a3","#edb16f"],winter:["#9ebcd6","#e1ecf5"],holiday:["#a5bcd7","#f2e8de"]};stops("sky",sky[season]||sky.spring);
 const g=doc.getElementById("themeDecor");g.replaceChildren();const sign=node("g",{},g);node("rect",{x:333,y:38,width:185,height:29,rx:6,fill:t.color,stroke:"#694d40"},sign);const title=node("text",{x:425,y:57,"text-anchor":"middle",fill:"#fff5df","font-size":13,"font-weight":700,"letter-spacing":2},sign);title.textContent=t.sign;
 const wall=node("g",{stroke:"#765646","stroke-width":2,"stroke-linejoin":"round"},g);
 if(theme==="library"){node("rect",{x:611,y:78,width:160,height:106,fill:"#b78d65",rx:4},wall);for(let i=0;i<11;i++)node("rect",{x:620+i*13,y:91+(i%3)*7,width:11,height:76-(i%3)*7,fill:["#81987a","#b46d53","#d5b67e","#857c91"][i%4]},wall);}
 if(theme==="games"){node("rect",{x:611,y:78,width:160,height:106,fill:"#eee0c7",rx:4},wall);for(let i=0;i<8;i++)for(let j=0;j<5;j++)node("rect",{x:623+i*16,y:89+j*16,width:16,height:16,fill:(i+j)%2?"#7f8e82":"#e6c6a0",stroke:"none"},wall);}
 if(theme==="wardrobe"){node("rect",{x:611,y:78,width:160,height:106,fill:"#d5b2a1",rx:6},wall);node("path",{d:"M625 95H758M649 96V105L632 119H666L649 105M704 96V105L685 119H723L704 105",fill:"none"},wall);node("path",{d:"M632 119L618 137L630 145L637 136V172H662V136L669 145L681 137L666 119Z",fill:"#9da58b"},wall);node("path",{d:"M688 120H720L729 171H679Z",fill:"#a96c78"},wall);}
 if(theme==="studio"){node("rect",{x:611,y:78,width:160,height:106,fill:"#5e6664",rx:5},wall);for(let i=0;i<16;i++){const h=12+(i*19%62);node("rect",{x:621+i*8.6,y:165-h,width:5,height:h,fill:"#a9c5a5",stroke:"none"},wall)}}
 if(theme==="gallery"){for(let i=0;i<3;i++){node("rect",{x:613+i*53,y:88,width:45,height:80,rx:3,fill:"#f1dfba"},wall);node("circle",{cx:635+i*53,cy:123,r:14,fill:["#9ba58c","#c18067","#a59cb4"][i]},wall)}}
 if(theme==="workshop"){node("rect",{x:611,y:78,width:160,height:106,fill:"#b5a57d",rx:3},wall);for(let i=0;i<9;i++)for(let j=0;j<6;j++)node("circle",{cx:622+i*17,cy:89+j*16,r:1.6,fill:"#765646",stroke:"none"},wall);node("path",{d:"M642 109V158M628 109H656M685 105L710 155M699 105L674 155",stroke:"#78604d","stroke-width":7},wall)}
 const s=doc.getElementById("seasonDecor");s.replaceChildren();
 const snow=season==="winter"||season==="holiday";
 if(snow){for(let i=0;i<19;i++){const x=76+(i*47%165),y=88+(i*37%169);node("circle",{cx:x,cy:y,r:1.6+(i%3),fill:"#fff",opacity:.88},s)}node("path",{d:"M67 249Q100 239 138 250T251 244V264H67Z",fill:"#f3f5ef"},s)}
 if(season==="spring"||season==="autumn"){for(let i=0;i<12;i++){const x=78+(i*29%165),y=93+(i*41%159);node("ellipse",{cx:x,cy:y,rx:3,ry:5,transform:"rotate("+(i*37)+" "+x+" "+y+")",fill:season==="spring"?"#f6c1ca":"#d78e4f",opacity:.9},s)}}
 if(season==="summer"){node("circle",{cx:202,cy:115,r:26,fill:"#ffe4a0",opacity:.8},s)}
 if(season==="holiday"){node("path",{d:"M289 46Q450 85 609 46",fill:"none",stroke:"#587459","stroke-width":5},s);for(let i=0;i<15;i++){const x=291+i*22.5,y=48+37*Math.sin(i/14*Math.PI);node("circle",{cx:x,cy:y,r:4,fill:["#edc56b","#b76b63","#e9e9c6"][i%3],stroke:"#6e624d","stroke-width":.6},s)}node("path",{d:"M791 401L818 349L845 401H833L854 432H782L803 401Z",fill:"#5d8265",stroke:"#48624e","stroke-width":2},s);node("rect",{x:810,y:432,width:16,height:18,fill:"#91664d"},s);for(let i=0;i<8;i++)node("circle",{cx:803+(i*13%31),cy:387+(i*11%41),r:3,fill:i%2?"#e2b85c":"#c26c65"},s)}
}
root.Appearance={drawAvatar,avatarPreview,decorate};
})(globalThis);
