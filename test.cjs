const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const game=require('@napi-rs/canvas').createCanvas(864,1440);
let size=324,events={},ctx={gameElement:game,localStorage:{getItem(){},setItem(){}},window:{},requestAnimationFrame(){},document:{getElementById(){return game},addEventListener(k,f){events[k]=f}}};
game.addEventListener=(k,f)=>events[k]=f;
game.getBoundingClientRect=()=>({left:7,top:8,width:size,height:size*5/3});
vm.createContext(ctx);
function run(s){return vm.runInContext(s,ctx)}
run(fs.readFileSync('game.js','utf8'));
run('step(.68);draw()');fs.writeFileSync('preview.png',game.toBuffer('image/png'));
for(size of [300,432,640]){
 run('reset()');
 function tap(x,y){events.pointerdown({preventDefault(){},clientX:7+x*size/432,clientY:8+y*size/432})}
 tap(382,34);run('step(.01)');assert.equal(run('t'),0);tap(201,349);
 run('function advance(n){for(let i=0;i<n;i++)step(1/120)}');
 for(let i=0;i<3;i++){
  run('while(phase==="swing"&&Math.abs(cargo().vx)<155)advance(1)');
  if(i===0)events.keydown({code:'Space',preventDefault(){}});else tap(106,427);
  run('advance(300)');
 }
 console.log(size,run('[phase,misses,delivered]'));
 assert.equal(run('phase'),'end');tap(111,394);
 const wins=run(`(()=>{
 let times=[];
 for(let i=0;i<8;i++){
  for(let j=0;j<1400;j++){
   let p=cargo(),u=(Math.sqrt(p.vy*p.vy+1640*(518-p.y))-p.vy)/820;
   let hold=tide;tide+=u*(.7+delivered*.034);let b=boat();tide=hold;
   if(Math.abs(p.x+u*p.vx-b.x)<b.w/2-20){times.push(t);release();advance(300);break}
   advance(1);
  }
 }
 return delivered
 })()`);
 assert.equal(wins,8);assert.equal(run('phase'),'end');run('draw()');console.log(size,'eight deliveries OK');
}
