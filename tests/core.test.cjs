const test=require("node:test");
const assert=require("node:assert/strict");
const C=require("../docs/core.js");
const item=(id,extra={})=>({id,name:"Книга "+id,category:"book",...extra});
test("category preferred; manual free slot; collisions rejected",()=>{
 assert.equal(C.choose([],"book").zone,"shelf");
 assert.equal(C.choose([],"tech").zone,"desk");
 assert.equal(C.choose([],"hobby").zone,"floor");
 const placed=C.normalize({version:1,items:[item("a",{room:0,slot:"s1"}),item("b",{room:0,slot:"s1"})]});
 assert.equal(placed.items[0].slot,"s1");
 assert.notEqual(placed.items[1].slot,"s1");
 assert.equal(C.choose(placed.items,"book","0:s1","a").key,"0:s1");
});
test("room expansion does not overwrite; sparse snapshot positions survive",()=>{
 const data=C.normalize({version:1,items:Array.from({length:42},(_,i)=>item(String(i)))});
 assert.equal(data.items.length,42);
 assert.equal(new Set(data.items.map(i=>i.room+":"+i.slot)).size,42);
 assert.equal(Math.max(...data.items.map(i=>i.room)),2);
 assert.equal(C.normalize({version:1,items:[item("x",{room:5,slot:"s1"})]}).items[0].room,5);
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
