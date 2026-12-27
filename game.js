'use strict';
const game=document.getElementById('game'), c=game.getContext('2d');
c.scale(2,2);
const navy='#102444',milk='#fff4d8',gold='#ffd76e',coral='#ff7859',blue='#51d9d8';
const sin=Math.sin,cos=Math.cos,pi=Math.PI;
function rect(x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function disk(x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
function line(x,y,u,v,f,w=1){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function shape(p,f){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=f;c.fill()}
function txt(s,x,y,size,color=milk,align='center',weight=700){c.textAlign=align;c.fillStyle=color;c.font=weight+' '+size+'px Arial, sans-serif';c.fillText(s,x,y)}
function gradient(y,h,colors){const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));rect(0,y,432,h,g)}
let tide,t,delivered,misses,phase,parcel,wait,flash,paused,effects,combo,best=0,sound=false,ac;
try{best=Number(localStorage.getItem('harborPostBest'))||0}catch{}
function reset(){tide=2.6;t=0;delivered=misses=combo=wait=0;phase='swing';parcel=null;flash='';paused=false;effects=[]}
reset();
function boat(){return {x:216+106*sin(tide),w:126-5*delivered}}
function cargo(){
 const rate=1.36+delivered*.039,a=t*rate,angle=.79*sin(a),spin=.79*rate*cos(a);
 return {x:216+184*sin(angle),y:137+184*cos(angle),vx:184*cos(angle)*spin,vy:-184*sin(angle)*spin}
}
function beep(hz){
 if(!sound||!ac)return;
 const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.075,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.24);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.25)
}
function release(){
 if(paused){paused=false;return}
 if(phase==='end'){reset();return}
 if(phase!=='swing')return;
 parcel=cargo();phase='fall';beep(440)
}
function finish(hit){
 if(hit){delivered++;combo++;flash=combo>1?'On deck  × '+combo:'On deck!';beep(790)}
 else{misses++;combo=0;flash=parcel.x<boat().x?'Splash!  Aim farther right':'Splash!  Aim farther left';beep(154)}
 for(let i=0;i<20;i++)effects.push({x:parcel.x,y:parcel.y,vx:cos(i*2.4)*(40+i*4),vy:-65-i*7,life:.65,color:hit?[gold,coral,milk][i%3]:blue});
 parcel=null;phase='wait';wait=1.13;
 if(delivered>best){best=delivered;try{localStorage.setItem('harborPostBest',String(best))}catch{}}
}
function step(dt){
 if(paused||phase==='end')return;
 t+=dt;tide+=dt*(.7+delivered*.034);
 effects=effects.filter(b=>{b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=395*dt;return b.life>0});
 if(phase==='fall'){
  parcel.x+=parcel.vx*dt;parcel.y+=parcel.vy*dt+410*dt*dt;parcel.vy+=820*dt;
  if(parcel.y>=518){
   const b=boat();
   if(!parcel.passed&&Math.abs(parcel.x-b.x)<=b.w/2-10)finish(true);
   else {parcel.passed=true;if(parcel.y>=573)finish(false)}
  }
 }else if(phase==='wait'&&(wait-=dt)<=0){phase=misses>=3||delivered>=8?'end':'swing';flash=''}
}
function harbor(){
 gradient(0,492,['#10254b','#2c5182','#a6738c','#ffad77']);
 disk(317,390,58,'#ffd695');
 for(let j=0;j<30;j++)disk(12+j*71%409,120+j*61%185,j%4===0?1.4:.72,'#ffe8ba99');
 for(let i=0;i<6;i++){let x=(i*119+t*5)%570-65,y=338+i*17;rect(x,y,74,3,'#ffe9c04a',2);rect(x+22,y-6,65,2,'#ffe9c035',1)}
 for(let j=0;j<2;j++)for(let i=0;i<20;i++){
  const y=421+j*28+32*sin(i*13.2)+i%4*6,x=i*24-12;
  rect(x,y,25,500-y,j?'#273757':'#6d5673');
  for(let k=0;k<4;k++)if((i+k)%3)rect(x+5+k%2*10,y+6+Math.floor(k/2)*10,4,5,'#ffc883')
 }
 shape([9,484,23,355,43,355,57,484],milk);shape([20,390,46,390,50,420,16,420],coral);
 rect(20,342,26,18,navy);rect(25,344,16,12,gold);shape([14,342,33,328,52,342],coral);
 shape([33,350,202,326,202,362],'#ffde961f');
 gradient(484,236,['#457596','#154869','#0c233d']);
 for(let j=0;j<96;j++){let x=(j*97+t*13)%480-25,y=486+((j*41)%220);rect(x,y,6+j%5*5,1.8,Math.abs(x-317)<33?'#ffc68799':'#8dccdd57',1)}
}
function ship(){
 const {x,w}=boat(),left=x-w/2;
 for(let i=0;i<3;i++)rect(left-29+i*8,577+i*5,w+63-i*15,2.5,'#86dbdf',2);
 shape([left-15,537,left+w+15,537,left+w-1,573,left+3,573],navy);
 shape([left-10,549,left+w+10,549,left+w+5,559,left-4,559],coral);
 rect(left,533,w,8,gold,3);
 for(let i=0;i<5;i++)rect(left+6+i*(w-7)/5,534,6,5,navy);
 for(let i=-1;i<=1;i++){disk(x+i*24,566,4,milk);disk(x+i*24,566,2,navy)}
 shape([x-9,495+sin(5*t)*3,x+9,495+sin(5*t)*3,x,504+sin(5*t)*3],gold)
}
function draw(){
 harbor();ship();
 const load=phase==='swing'?cargo():parcel;
 line(0,132,432,132,navy,6);rect(188,121,56,20,navy,6);disk(216,134,10,gold);disk(216,134,4,navy);
 if(phase==='swing')line(216,137,load.x,load.y,navy,3);
 if(load){
 const x=load.x,y=load.y;
 rect(x-21,y-15,42,30,navy,4);rect(x-19,y-13,38,26,milk,3);
 line(x-18,y-11,x,y+3,coral,2);line(x+18,y-11,x,y+3,coral,2);disk(x,y+3,4,coral)
 }
 for(let p of effects)rect(p.x,p.y,4,6,p.color);
 txt('HARBOR POST',22,41,23,milk,'left',900);txt('EVENING ROUTE',23,62,10,gold,'left');
 txt('POST   '+delivered+' / 8',22,101,17,milk,'left');
 txt('MISSES',296,100,12,milk,'right');
 for(let j=0;j<3;j++){disk(316+26*j,95,8,j<misses?coral:'#637a98');disk(316+26*j,95,4,navy)}
 txt(sound?'SOUND ON':'SOUND OFF',335,43,11,blue,'right');rect(359,20,50,40,'#ffffff19',10);
 if(!paused){rect(376,32,5,16,milk);rect(387,32,5,16,milk)}else shape([378,31,393,40,378,49],milk);
 rect(14,601,404,91,'#0c233dbf',15);txt(flash||(phase==='fall'?'Air mail!':'Tap to drop the letter'),216,640,21,gold);
 txt('Land 8 letters. Three misses end the route.',216,669,14,milk,'center',400);
 if(paused||phase==='end'){
 rect(0,0,432,720,'#071b36a8');rect(35,228,362,244,navy,23);
 txt(paused?'On a break':delivered===8?'Route complete!':'Last boat gone',216,293,30,gold);
 txt(delivered+' delivered    /    Best '+best,216,339,18);
 rect(76,375,280,60,blue,16);txt(paused?'Tap to resume':'Tap to replay',216,412,20,navy)
 }
}
game.addEventListener('pointerdown',e=>{
 e.preventDefault();const b=game.getBoundingClientRect(),x=(e.clientX-b.left)*432/b.width,y=(e.clientY-b.top)*720/b.height;
 if(y<76&&x>352&&phase!=='end')paused=!paused;
 else if(y<76&&x>235&&x<=352){sound=!sound;if(sound&&window.AudioContext){ac??=new AudioContext();ac.resume();beep(670)}}
 else release()
});
document.addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='Space'||e.code==='Enter'){e.preventDefault();release()}if(e.code==='KeyP'&&phase!=='end')paused=!paused});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase!=='end')paused=true});
let prev;
function frame(ts){
 let dt=Math.min(.08,(ts-(prev??ts))/1000);prev=ts;
 while(dt>0){let d=Math.min(dt,1/120);step(d);dt-=d}
 draw();requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
