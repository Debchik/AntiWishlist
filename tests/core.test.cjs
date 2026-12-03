const test=require("node:test");
const assert=require("node:assert/strict");
const C=require("../docs/core.js");
const item=(id,extra={})=>({id,name:"Книга "+id,category:"book",...extra});
test("category preferred; manual free slot; collisions rejected",()=>{
 assert.equal(C.choose([],"book").zone,"shelf");
 assert.equal(C.choose([],"tech").zone,"desk");
 assert.equal(C.choose([],"hobby").zone,"floor");
 const placed=C.normalize({version:1,items:[item("a",{room:1,slot:"s1"}),item("b",{room:0,slot:"s1"})]});
 assert.equal(placed.items[0].slot,"s1");
 assert.notEqual(placed.items[1].slot,"s1");
 assert.equal(C.choose(placed.items,"book","1:s1","a").key,"1:s1");
});
test("room expansion does not overwrite; sparse snapshot positions survive",()=>{
 const data=C.normalize({version:1,items:Array.from({length:42},(_,i)=>item(String(i)))});
 assert.equal(data.items.length,42);
 assert.equal(new Set(data.items.map(i=>i.room+":"+i.slot)).size,42);
 assert.equal(Math.max(...data.items.map(i=>i.room)),15);
 assert.equal(C.normalize({version:1,items:[item("x",{room:8,slot:"s1"})]}).items[0].room,8);
});
test("public export excludes demos and private items, only whitelisted fields survive",()=>{
 const d=C.normalize({version:1,items:[item("a",{visible:false}),item("b",{demo:true}),item("c",{photo:"secret",brand:"Бренд"})]});
 const p=C.snapshot(d);assert.equal(p.items.length,1);assert.equal(p.items[0].id,"c");assert.equal(p.items[0].photo,undefined);assert.equal(p.items[0].visible,undefined);
 assert.deepEqual(C.unpack(C.pack(p)),C.normalize(p));
});
test("invalid artwork cannot inject raw SVG or attributes",()=>{
 const art=C.validArt({shapes:[{c:'url(javascript:bad)',p:[[0,0],[100,100],[300,-50]],onload:"bad"},{c:"#ffffff",p:[[0,0]]}]});
 assert.deepEqual(art,{shapes:[{c:"#a8795e",p:[[0,0],[100,100],[100,0]]}]});
 assert.equal(C.validArt({shapes:[{p:[[0,0],[NaN,0],[0,2]]}]}),null);
 assert.throws(()=>C.normalize({version:2,items:[]}));
});

test("first item unlocks the correct thematic room, old room positions migrate",()=>{
 const d=C.normalize({version:1,items:[item("b",{room:0,slot:"s1"}),item("game",{category:"game"}),item("shirt",{category:"clothing"}),item("music",{category:"music"})]});
 assert.deepEqual(C.rooms(d.items),[0,1,2,3,4]);assert.equal(C.roomTheme(d.items[0].room),"library");
 assert.equal(C.choose(d.items,"book","2:d1").theme,"library");
 assert.deepEqual(C.rooms(C.normalize({version:1,items:[]}).items),[0]);
});
test("outfit toggles, dress conflict, deletion and private publication",()=>{
 const clothes=[item("shirt",{category:"clothing",garment:{type:"top",style:"shirt"}}),item("pants",{category:"clothing",garment:{type:"bottom",style:"pants"},visible:false}),item("dress",{category:"clothing",garment:{type:"dress",style:"dress"}})];
 const d=C.normalize({version:1,items:clothes,avatar:{name:"secret",hair:"#123456"},outfit:{top:"shirt",bottom:"pants"}});
 assert.deepEqual(C.equip(d.outfit,d.items[2]),{dress:"dress"});
 assert.deepEqual(C.equip({dress:"dress"},d.items[0]),{top:"shirt"});
 assert.deepEqual(C.equip({top:"shirt"},d.items[0]),{});
 const p=C.snapshot(d);assert.equal(p.avatar.name,"Я");assert.deepEqual(p.outfit,{top:"shirt"});
 assert.equal(C.snapshot({...d,avatar:{...d.avatar,public:true}}).avatar.name,"secret");
 assert.deepEqual(C.normalize({...d,items:[]}).outfit,{});
});
test("season automatic calendar and appearance sanitation",()=>{
 assert.equal(C.seasonAt("auto",new Date(2026,11,3)),"holiday");
 assert.equal(C.seasonAt("auto",new Date(2026,0,3)),"winter");
 assert.equal(C.seasonAt("summer",new Date(2026,11,3)),"summer");
 assert.equal(C.avatar({hair:"url(bad)",hairStyle:"bad"}).hairStyle,"short");
 assert.equal(C.garment({type:"bottom",style:"tee"}).style,"pants");
 assert.ok(C.garmentArt({type:"top"}).shapes.length);
});
