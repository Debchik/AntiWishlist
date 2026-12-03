/* Shared deterministic room rules; data only, never raw model SVG. */
(function(root){
"use strict";
const categories={book:"Книги",figure:"Фигурки",tech:"Техника",decor:"Декор",hobby:"Хобби",game:"Настольные игры",clothing:"Одежда",music:"Музыка",other:"Другое"};
const slots=[
["s1","shelf",361,176,43,64],["s2","shelf",409,176,43,64],["s3","shelf",465,176,43,64],
["s4","shelf",361,266,43,65],["s5","shelf",409,266,43,65],["s6","shelf",465,266,43,65],
["s7","shelf",361,356,43,65],["s8","shelf",409,356,43,65],["s9","shelf",465,356,43,65],
["d1","desk",603,303,57,76],["d2","desk",663,303,57,76],["d3","desk",724,303,57,76],
["c1","sofa",165,387,51,48],["c2","sofa",211,387,40,48],
["f1","floor",326,480,72,82],["f2","floor",550,497,78,88],["f3","floor",707,473,79,94],["f4","floor",426,541,78,88]
].map(([id,zone,x,y,w,h])=>({id,zone,x,y,w,h}));
const preferred={book:["shelf","desk"],figure:["shelf","desk"],tech:["desk","shelf"],decor:["shelf","floor"],hobby:["floor","desk"],game:["desk","shelf"],clothing:["shelf","sofa"],music:["desk","shelf"],other:["shelf","sofa","floor"]};
const zoneNames={shelf:"Полка",desk:"Стол",sofa:"Диван",floor:"Ковёр / пол"};
const MAX=1000;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const str=(v,n)=>typeof v==="string"?v.slice(0,n):"";
const color=v=>typeof v==="string"&&/^#[0-9a-f]{6}$/i.test(v)?v:"#a8795e";
const validArt=raw=>{
 if(!raw||!Array.isArray(raw.shapes))return null;
 const shapes=raw.shapes.slice(0,50).flatMap(s=>{
 if(!s||!Array.isArray(s.p))return [];
 const p=s.p.slice(0,36).flatMap(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite)?[[Math.round(clamp(q[0],0,100)),Math.round(clamp(q[1],0,100))]]:[]);
 if(p.length<3)return [];
 return [{c:color(s.c),p}];
 });
 return shapes.length?{shapes}:null;
};
const P=(c,...p)=>({c,p});
const icons={
 book:[P("#624e48",[20,14],[76,12],[82,87],[24,90]),P("#b66c58",[25,14],[75,12],[75,78],[25,81]),P("#f2d9a8",[28,82],[78,79],[78,87],[28,90]),P("#efd19a",[35,27],[65,26],[65,31],[35,32]),P("#efd19a",[35,37],[59,36],[59,40],[35,41])],
 figure:[P("#705346",[29,88],[72,88],[81,96],[19,96]),P("#bc8266",[28,49],[72,49],[78,85],[22,85]),P("#dfb78a",[28,18],[49,8],[73,18],[77,39],[62,56],[39,56],[23,39]),P("#614e48",[36,30],[43,30],[43,36],[36,36]),P("#614e48",[57,30],[64,30],[64,36],[57,36])],
 tech:[P("#665851",[8,20],[92,20],[92,73],[8,73]),P("#8fa7a1",[14,26],[86,26],[86,65],[14,65]),P("#a57c66",[44,73],[56,73],[56,88],[73,92],[27,92],[44,88])],
 decor:[P("#749278",[47,52],[22,19],[15,8],[34,12],[48,36],[60,8],[76,7],[73,26],[55,52]),P("#b56f52",[24,52],[76,52],[66,94],[34,94]),P("#e1a375",[24,52],[76,52],[76,60],[24,60])],
 hobby:[P("#98745b",[18,23],[78,15],[90,77],[29,90]),P("#b8a081",[28,29],[69,22],[79,70],[36,79]),P("#775747",[43,39],[60,37],[68,61],[49,65])],
 other:[P("#ab785d",[19,30],[50,15],[83,31],[82,77],[50,93],[19,77]),P("#d8af86",[19,30],[50,45],[83,31],[50,15]),P("#89644f",[50,45],[83,31],[82,77],[50,93])]
};
const themes={home:{name:"Гостиная",base:0},library:{name:"Библиотека",base:1},games:{name:"Игровая",base:2},wardrobe:{name:"Гардеробная",base:3},studio:{name:"Студия",base:4},gallery:{name:"Галерея",base:5},workshop:{name:"Мастерская",base:6}};
const themeFor={book:"library",game:"games",clothing:"wardrobe",music:"studio",figure:"gallery",hobby:"workshop",tech:"studio",decor:"home",other:"home"};
const roomTheme=n=>Object.keys(themes)[n%7]||"home";
const roomName=n=>themes[roomTheme(n)].name+(n>=7?" "+(Math.floor(n/7)+1):"");
function rooms(items){return [...new Set([0,...items.map(i=>i.room)])].sort((a,b)=>a-b)}
const seasons={auto:"Авто",spring:"Весна",summer:"Лето",autumn:"Осень",winter:"Зима",holiday:"Новый год"};
function seasonAt(value,date=new Date()){if(value!=="auto"&&Object.hasOwn(seasons,value))return value;const m=date.getMonth();return m===11?"holiday":m<2?"winter":m<5?"spring":m<8?"summer":"autumn"}
const garmentTypes={top:"Верх",bottom:"Низ",outer:"Верхняя одежда",shoes:"Обувь",head:"Головной убор",accessory:"Аксессуар",dress:"Цельный образ"};
const hairTypes=["short","long","curly","buzz","bald","bob","ponytail"];
const garmentStyles={top:["tee","shirt","sweater"],bottom:["pants","shorts","skirt"],outer:["jacket","coat","hoodie"],shoes:["sneakers","boots"],head:["cap","beanie","hat"],accessory:["glasses","scarf","bag"],dress:["dress","overall"]};
const defaults={name:"Я",skin:"#e5b58d",hair:"#63473b",eyes:"#4a3931",hairStyle:"short",glasses:false,beard:false,top:"#a4a882",bottom:"#667d75",public:false};
function hex(v,f){return typeof v==="string"&&/^#[0-9a-f]{6}$/i.test(v)?v:f}
function avatar(raw){const r=raw&&typeof raw==="object"?raw:{};return {name:str(r.name,60).trim()||defaults.name,skin:hex(r.skin,defaults.skin),hair:hex(r.hair,defaults.hair),eyes:hex(r.eyes,defaults.eyes),hairStyle:hairTypes.includes(r.hairStyle)?r.hairStyle:defaults.hairStyle,glasses:r.glasses===true,beard:r.beard===true,top:hex(r.top,defaults.top),bottom:hex(r.bottom,defaults.bottom),public:r.public===true}}
function garment(raw){const r=raw&&typeof raw==="object"?raw:{};const type=Object.hasOwn(garmentTypes,r.type)?r.type:"top";return {type,style:garmentStyles[type].includes(r.style)?r.style:garmentStyles[type][0],color:hex(r.color,"#a4a882"),accent:hex(r.accent,"#e4d6bb"),pattern:["solid","stripe","check","graphic"].includes(r.pattern)?r.pattern:"solid"}}
function outfit(raw,items){const result={};for(const [type,id] of Object.entries(raw&&typeof raw==="object"?raw:{})){if(Object.hasOwn(garmentTypes,type)&&items.some(i=>i.id===id&&i.category==="clothing"&&i.garment.type===type))result[type]=id}if(result.dress){delete result.top;delete result.bottom}return result}
function equip(raw,item){const next={...raw};if(next[item.garment.type]===item.id){delete next[item.garment.type];return next}next[item.garment.type]=item.id;if(item.garment.type==="dress"){delete next.top;delete next.bottom}else if(["top","bottom"].includes(item.garment.type))delete next.dress;return next}
function garmentArt(raw){const g=garment(raw),c=g.color,a=g.accent;const shapes={
top:[P(c,[29,17],[12,31],[6,55],[24,62],[30,46],[30,88],[70,88],[70,46],[76,62],[94,55],[88,31],[71,17],[60,26],[40,26])],
bottom:[P(c,[27,12],[73,12],[77,92],[56,92],[50,44],[44,92],[23,92])],
outer:[P(c,[32,10],[14,20],[5,68],[24,72],[31,51],[30,91],[70,91],[69,51],[76,72],[95,68],[86,20],[68,10]),P(a,[48,21],[52,21],[52,91],[48,91])],
shoes:[P(c,[14,32],[44,32],[46,62],[49,76],[5,76],[5,61],[14,54]),P(c,[56,32],[86,32],[86,54],[95,61],[95,76],[51,76],[54,62])],
head:[P(c,[12,56],[17,28],[35,14],[65,14],[84,30],[88,56],[97,65],[7,65])],
accessory:[P(c,[19,36],[40,24],[60,24],[81,36],[81,85],[19,85]),P(a,[30,46],[70,46],[70,54],[30,54])],
dress:[P(c,[34,12],[46,18],[54,18],[66,12],[69,49],[89,91],[11,91],[31,49])]
}[g.type];if(g.type==="top"&&g.pattern!=="solid"){shapes.push(P(a,[34,35],[66,35],[66,41],[34,41]),P(a,[34,52],[66,52],[66,58],[34,58]),P(a,[34,69],[66,69],[66,75],[34,75]))}return {shapes}}
function defaultArt(cat){return {shapes:icons[cat]||icons[cat==="game"?"hobby":cat==="music"?"tech":cat==="clothing"?"figure":"other"]}}
function available(items,exclude,cat){const occupied=new Set(items.filter(i=>i.id!==exclude).map(i=>i.room+":"+i.slot));const target=themeFor[cat]||"home";const keys=cat?[target]:Object.keys(themes);const out=[];for(const theme of keys){const base=themes[theme].base;const existing=items.filter(i=>roomTheme(i.room)===theme&&i.id!==exclude).map(i=>i.room);const last=Math.max(base,...existing);for(let room=base;room<=Math.min(last+7,399);room+=7)for(const s of slots)if(!occupied.has(room+":"+s.id))out.push({...s,room,theme,key:room+":"+s.id})}return out}
function choose(items,cat,requested,exclude){
 const a=available(items,exclude,cat), ranking=preferred[cat]||preferred.other;
 const match=typeof requested==="string"&&requested.match(/^(\d{1,3}):([sdcf]\d)$/);
 if(match){const room=Number(match[1]),s=slots.find(s=>s.id===match[2]);if(room<=399&&roomTheme(room)===(themeFor[cat]||"home")&&s&&!items.some(i=>i.id!==exclude&&i.room===room&&i.slot===s.id))return {...s,room,key:room+":"+s.id}}
 const rank=z=>ranking.includes(z)?ranking.indexOf(z):ranking.length;
 return a.sort((x,y)=>x.room-y.room||rank(x.zone)-rank(y.zone))[0];
}
function normalize(raw){if(!raw||raw.version!==1||!Array.isArray(raw.items)||raw.items.length>MAX)throw Error("Некорректный формат коллекции");const items=[],seen=new Set();for(const r of raw.items){if(!r||typeof r!=="object")continue;const cat=Object.hasOwn(categories,r.category)?r.category:"other";const id=str(r.id,80)||"item-"+items.length;if(seen.has(id))continue;seen.add(id);const s=choose(items,cat,Number.isInteger(r.room)&&typeof r.slot==="string"?r.room+":"+r.slot:"");if(!s)break;items.push({id,name:str(r.name,100).trim()||"Без названия",brand:str(r.brand,100),description:str(r.description,400),story:str(r.story,400),category:cat,art:validArt(r.art)||(cat==="clothing"?garmentArt(r.garment):defaultArt(cat)),room:s.room,slot:s.id,visible:r.visible!==false,demo:r.demo===true,...(cat==="clothing"?{garment:garment(r.garment)}:{})})}return {version:1,items,avatar:avatar(raw.avatar),outfit:outfit(raw.outfit,items),season:Object.hasOwn(seasons,raw.season)?raw.season:"auto"}}
function snapshot(data){const items=data.items.filter(i=>i.visible&&!i.demo).map(({visible,demo,...i})=>i);const a=avatar(data.avatar);return {version:1,items,avatar:a.public?a:avatar(null),outfit:outfit(data.outfit,items),season:Object.hasOwn(seasons,data.season)?data.season:"auto"}}
function demo(){return normalize({version:1,items:[{id:"demo1",name:"Книга с историей",category:"book",description:"Демо-экспонат. Замени своими вещами.",room:0,slot:"s1",demo:true},{id:"demo2",name:"Маленький герой",category:"figure",description:"Демо-фигурка для примера.",room:0,slot:"s5",demo:true},{id:"demo3",name:"Старый монитор",category:"tech",description:"Демо-предмет.",room:0,slot:"d1",demo:true},{id:"demo4",name:"Зелёный уголок",category:"decor",description:"Демо-растение.",room:0,slot:"s9",demo:true}]})}
function pack(data){const bytes=new TextEncoder().encode(JSON.stringify(data));let binary="";for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function unpack(s){if(s.length>2000000)throw Error("Слишком большой снимок");return normalize(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)))))}
const api={garmentArt,themes,themeFor,roomTheme,roomName,rooms,seasons,seasonAt,garmentTypes,garmentStyles,hairTypes,avatar,garment,outfit,equip,categories,slots,zoneNames,MAX,validArt,defaultArt,available,choose,normalize,snapshot,demo,pack,unpack};
if(typeof module!=="undefined")module.exports=api;else root.RoomCore=api;
})(globalThis);