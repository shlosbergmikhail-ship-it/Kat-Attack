'use strict';
const assert=require('node:assert/strict');
const jump=require('../js/zimmer-sprung.js');
const layouts=[
  [404,538,{bank:[59,43],schrank:[12,71.4],baum:[82.6,31.9],karton:[59.2,22],maus:[87.5,14],wolle:[52,4.5],wolle2:[91,4.5],sessel:[26.3,14.9]}],
  [860,570,{bank:[52,36.4],schrank:[10,74.2],baum:[72.8,33.2],karton:[51.75,15.7],maus:[77,13],wolle:[50.4,3],wolle2:[75.6,3],sessel:[17,13.4]}]
];
let count=0;
for(const [width,height,layout] of layouts){
  const pt=k=>({x:layout[k][0]*width/100,y:height*(1-layout[k][1]/100),height});
  for(const a in layout)for(const b in layout)if(a!==b){
    const path=jump.route(a,b);
    assert.equal(path.length, (a==='schrank'||b==='schrank')&&a!=='bank'&&b!=='bank'?3:2);
    for(let i=1;i<path.length;i++){
      const p=jump.plan(pt(path[i-1]),pt(path[i]),width);
      const land=jump.pose(p,p.contact);
      assert(Math.abs(land.y-p.B.y)<.01 && land.front[1]===0);
      assert(land.back[1]<0 && Math.abs(jump.pose(p,p.contact+100).back[1])<.001);
      for(let ms=0;ms<=p.total;ms+=16){
        const P=jump.pose(p,ms);
        assert(Math.abs(P.back[1])<42);
        assert(P.x>0&&P.x<width&&P.y>0&&P.y<=height);
        for(const id of ['rot','sw','grau','creme'])assert(!/NaN|undefined|Infinity/.test(jump.frame(id,P)));
      }
    }
    count++;
  }
}
// DOM-Stellvertreter für Lebenszyklus und abgebrochene Sprünge.
let callback, reduced=false, overlay=0, finished=0;
global.Image=class {naturalWidth=640};
global.requestAnimationFrame=f=>{callback=f;return 1};
global.cancelAnimationFrame=()=>{callback=null};
global.matchMedia=()=>({matches:reduced});
global.document={createElementNS(){return {style:{},setAttribute(){},lastElementChild:{},remove(){if(this.shown){overlay--;this.shown=false}}}}};
const box={clientWidth:404,clientHeight:538,appendChild(el){el.shown=true;overlay++}};
const el={querySelector(){return {style:{removeProperty(){}}}},isConnected:true,offsetParent:box,style:{removeProperty(){}},dataset:{platz:'baum'},classList:{remove(){}},
  get offsetLeft(){return layouts[0][2][this.dataset.platz][0]*4.04},
  get offsetTop(){return 538-layouts[0][2][this.dataset.platz][1]*5.38-64},offsetHeight:64};
let run=jump.mount(el,'rot',()=>{});
let h=run('schrank',()=>finished++);
assert.equal(run('sessel',()=>finished++),h);
for(let i=0;callback&&i<4000;i+=16)callback(i);
assert.equal(el.dataset.platz,'schrank');assert.equal(finished,1);assert.equal(overlay,0);
h=run('wolle',()=>finished++);callback(0);h.ab();assert.equal(overlay,0);assert.equal(finished,1);
reduced=true;run('bank',()=>finished++);callback(0);assert.equal(finished,2);assert.equal(overlay,0);
reduced=false;run('maus',()=>finished++);callback(0);box.clientWidth=780;callback(20);assert.equal(overlay,0);assert.equal(finished,3);
run('karton',()=>finished++);callback(0);el.isConnected=false;callback(16);assert.equal(overlay,0);assert.equal(finished,3);
console.log(count,'Strecken, je vier Felle, plus Abbruch, Doppeltipp, Resize, Raumwechsel und reduzierte Bewegung OK');
