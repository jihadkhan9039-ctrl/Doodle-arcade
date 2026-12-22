
"use strict";

/* Preserve clean project source for ZIP export. */

const originalSource =
 "<!DOCTYPE html>\n"+document.documentElement.outerHTML;

const $ = id=>document.getElementById(id);

const canvas = $("battle");
const ctx = canvas.getContext("2d");

const demo = $("demo");
const dc = demo.getContext("2d");

let W=1,H=1,DW=1,DH=1;

let units=[];
let tiles=[];
let shots=[];
let effects=[];
let undoStack=[];
let saved=null;

let mode="edit";
let tool="draw";
let tab="Army";
let choice="Knight";
let playing=false;
let speed=1;
let clock=0;
let gameTime=0;
let drawing=false;
let pointer=null;
let lastPoint=null;
let sound=true;
let audio=null;
let messageTimer;

/* SVG tool icons. */

const icons={
 draw:'<path d="M4 20l4-1L21 6l-3-3L5 16zM14 7l3 3"/>',
 eraser:'<path d="M3 13l10-10 8 8-10 10H8zM7 9l8 8M11 21h10"/>',
 clear:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
 random:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 7h.1M17 7h.1M12 12h.1M7 17h.1M17 17h.1" stroke-width="3"/>',
 undo:'<path d="M9 5L3 11l6 6M3 11h11a6 6 0 010 12"/>',
 reset:'<path d="M4 4v6h6M4 10a9 9 0 11-1 5"/>',
 audio:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 010 8M19 5a10 10 0 010 14"/>',
 muted:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6M22 9l-6 6"/>'
};

function setIcon(id,name=id){
 $(id).innerHTML=
 `<svg viewBox="0 0 24 24">${icons[name]}</svg>`;
}

["draw","eraser","clear","random","undo","reset","audio"]
.forEach(id=>setIcon(id));

function fit(el,c){

 const rect=el.getBoundingClientRect();
 const w=Math.max(1,rect.width);
 const h=Math.max(1,rect.height);
 const d=Math.min(devicePixelRatio||1,2);

 el.width=Math.round(w*d);
 el.height=Math.round(h*d);

 c.setTransform(d,0,0,d,0,0);

 return [w,h];
}

function resize(){

 if(!playing){

  [DW,DH]=fit(demo,dc);

 }else{

  const oldW=W,oldH=H;

  [W,H]=fit(canvas,ctx);

  for(const u of [...units,...tiles,...shots]){
   u.x*=W/oldW;
   u.y*=H/oldH;
  }
 }
}

/* Animated landing page. */

function drawCloud(c,x,y,s){

 c.save();
 c.translate(x,y);
 c.scale(s,s);

 oval(c,0,0,36,12,"#ffffff",null);
 dot(c,-15,-7,14,"#ffffff");
 dot(c,5,-12,20,"#ffffff");
 dot(c,25,-4,12,"#ffffff");

 c.restore();
}

function landingAnimation(t){

 const c=dc,w=DW,h=DH;

 c.clearRect(0,0,w,h);

 const gradient=c.createLinearGradient(0,0,0,h);

 gradient.addColorStop(0,"#fffcf2");
 gradient.addColorStop(.65,"#d7f1fa");
 gradient.addColorStop(1,"#b5e1ed");

 c.fillStyle=gradient;
 c.fillRect(0,0,w,h);

 /* Sun. */

 const sunX=w*.8;
 const sunY=h*.24;

 dot(c,sunX,sunY,25,"#ffe58c");

 for(let i=0;i<12;i++){

  const a=i*TAU/12+t*.18;

  line(c,
   sunX+Math.cos(a)*32,
   sunY+Math.sin(a)*32,
   sunX+Math.cos(a)*38,
   sunY+Math.sin(a)*38,
   "#efbf51",2.5);
 }

 for(let i=0;i<5;i++){

  const x=((i*w*.29+t*(7+i*2))%(w+150))-75;

  drawCloud(c,x,55+(i%3)*34,.75+i*.08);
 }

 /* Rolling landscape. */

 c.beginPath();
 c.moveTo(0,h*.72);
 c.quadraticCurveTo(w*.2,h*.35,w*.5,h*.7);
 c.quadraticCurveTo(w*.8,h*.39,w,h*.65);
 c.lineTo(w,h);
 c.lineTo(0,h);
 c.closePath();

 c.fillStyle="#b9dca1";
 c.fill();

 c.beginPath();
 c.moveTo(0,h*.76);
 c.quadraticCurveTo(w*.5,h*.61,w,h*.76);
 c.lineTo(w,h);
 c.lineTo(0,h);
 c.closePath();

 c.fillStyle="#94c77d";
 c.fill();

 c.strokeStyle="#679d5e";
 c.lineWidth=2;
 c.stroke();

 for(let i=0;i<42;i++){

  const x=(i*83)%w;
  const y=h*.78+(i*37)%(h*.2);

  line(c,x,y,x-3,y-5,"#6ca85a",1.5);
  line(c,x,y,x+3,y-4,"#6ca85a",1.5);
 }

 const s=Math.max(.95,Math.min(2.65,w/310));

 const mid=w/2;
 const ground=h*.74;

 const attack=(Math.sin(t*5)+1)/2;

 fighter(c,"Archer",
  mid-111*s,ground+5,
  0,s,t,true,attack,1);

 fighter(c,"Knight",
  mid-38*s+Math.sin(t*5)*5,
  ground+7,0,s*1.1,t,true,attack,1);

 fighter(c,"Viking",
  mid+38*s+Math.cos(t*5)*4,
  ground+7,1,s*1.1,t+.7,true,1-attack,-1);

 fighter(c,"Wizard",
  mid+111*s,ground+5,
  1,s,t+.5,true,1-attack,-1);

 fighter(c,"Rabbit",
  mid-72*s,ground+28,
  0,s*.75,t,true,0,1);

 fighter(c,"Wolf",
  mid+75*s,ground+28,
  1,s*.8,t,true,0,-1);

 const a=(t*.8)%1;

 const px=mid-90*s+a*175*s;
 const py=ground-22*s-Math.sin(a*Math.PI)*33*s;

 line(c,px-17,py,px,py,INK,2);

 poly(c,[px,py-3,px+6,py,px,py+3],"#eeeaf1");

 const m=(t*.7)%1;

 const mx=mid+93*s-m*170*s;
 const my=ground-21*s-Math.sin(m*Math.PI)*22*s;

 dot(c,mx,my,9,"#71baff4d");
 dot(c,mx,my,5,"#70b7ff",INK);
 dot(c,mx-1,my-2,1.5,"white");

 for(let i=0;i<5;i++){

  const a=t*4+i*1.26;
  const r=7+Math.sin(t*10)*5;

  line(c,
   mid+Math.cos(a)*r,
   ground-7+Math.sin(a)*r,
   mid+Math.cos(a)*(r+6),
   ground-7+Math.sin(a)*(r+6),
   "#ffcf45",2);
 }
}

/* Menu artwork and character selection. */

function thumbnail(name,width=110){

 const el=document.createElement("canvas");

 el.width=width*2;
 el.height=width*2;

 const c=el.getContext("2d");

 c.scale(2,2);

 if(groups.Terrain.includes(name)){

  terrainArt(c,name,width/2,width*.55,width/48);

 }else{

  fighter(c,name,width*.45,width*.61,0,
   width/54,.7,false,0,1);
 }

 return el;
}

for(const name of [
 "Knight","Archer","Wolf","Wizard",
 "Dragon","Golem","Ninja","Rabbit"
]){

 const article=document.createElement("article");

 article.appendChild(thumbnail(name,90));

 const label=document.createElement("small");

 label.textContent=name;

 article.appendChild(label);

 $("preview").appendChild(article);
}

function menu(){

 $("tabs").replaceChildren();

 for(const key of Object.keys(groups)){

  const b=document.createElement("button");

  b.textContent=key;
  b.classList.toggle("active",key===tab);

  b.onclick=()=>{

   tab=key;
   choice=groups[key][0];
   setTool("draw");
   menu();

   $("palette").scrollLeft=0;
  };

  $("tabs").appendChild(b);
 }

 $("palette").replaceChildren();

 for(const name of groups[tab]){

  const b=document.createElement("button");

  b.className="unit";

  b.classList.toggle("active",name===choice);

  b.appendChild(thumbnail(name,60));

  const label=document.createElement("small");

  label.textContent=name;

  b.appendChild(label);

  b.onclick=()=>{

   choice=name;
   setTool("draw");

   document.querySelectorAll(".unit")
   .forEach(el=>el.classList.remove("active"));

   b.classList.add("active");

   info();
   tone(620,.05);
  };

  $("palette").appendChild(b);
 }

 info();
}

function info(){

 if(tab==="Terrain"){

  $("info").textContent=
   choice+" • "+terrainText[choice];

 }else{

  const d=stats[choice];

  $("info").textContent=
   `${choice}  •  HP ${d[0]}  •  ATK ${d[1]}  •  RANGE ${d[3]}`;
 }
}

/* Audio system. */

function initAudio(){

 if(!sound)return;

 try{

  if(!audio){

   audio=new (
    window.AudioContext||
    window.webkitAudioContext
   )();
  }

  if(audio.state==="suspended"){
   audio.resume().catch(()=>{});
  }

 }catch(e){}
}

document.addEventListener("pointerdown",initAudio);

function tone(freq=400,duration=.07,type="sine",vol=.025){

 if(!sound||!audio)return;

 try{

  const o=audio.createOscillator();
  const g=audio.createGain();
  const now=audio.currentTime;

  o.frequency.value=freq;
  o.type=type;

  g.gain.setValueAtTime(vol,now);

  g.gain.exponentialRampToValueAtTime(
   .0001,now+duration
  );

  o.connect(g);
  g.connect(audio.destination);

  o.start();
  o.stop(now+duration);

 }catch(e){}
}

function notify(text){

 $("notice").textContent=text;
 $("notice").style.opacity=1;

 clearTimeout(messageTimer);

 messageTimer=setTimeout(()=>{
  $("notice").style.opacity=0;
 },1600);
}

/* Game logic. */

function make(name,team,x,y){

 const d=stats[name];

 return{
  name,team,x,y,
  hp:d[0],
  max:d[0],
  damage:d[1],
  speed:d[2],
  range:d[3],
  cooldown:d[4],
  size:d[5],
  timer:Math.random()*.25,
  attack:0,
  phase:Math.random()*9,
  walking:false,
  dir:team===0?1:-1,
  flash:0,
  slow:1
 };
}

function count(team){

 let n=0;

 for(const u of units){
  if(u.team===team&&u.hp>0)n++;
 }

 return n;
}

function updateUI(){

 $("red").textContent=count(0);
 $("blue").textContent=count(1);

 $("hint").hidden=
  units.length>0||tiles.length>0||mode!=="edit";

 $("start").textContent=
  mode==="run"?"PAUSE":
  mode==="pause"?"RESUME":"START";

 $("start").style.background=
  mode==="run"?"#7755df":RED;

 for(const key of [
  "draw","eraser","clear","random","undo"
 ]){
  $(key).disabled=mode!=="edit";
 }
}

function setTool(name){

 tool=name;

 $("draw").classList.toggle(
  "active",name==="draw"
 );

 $("eraser").classList.toggle(
  "active",name==="eraser"
 );

 canvas.style.cursor=
  name==="draw"?"crosshair":"cell";
}

function snapshot(){

 return{
  units:units.map(u=>({
   name:u.name,
   team:u.team,
   x:u.x/W,
   y:u.y/H
  })),

  tiles:tiles.map(u=>({
   name:u.name,
   x:u.x/W,
   y:u.y/H
  }))
 };
}

function restore(data){

 if(!data)return;

 units=data.units.map(u=>
  make(u.name,u.team,u.x*W,u.y*H)
 );

 tiles=data.tiles.map(u=>({
  name:u.name,
  x:u.x*W,
  y:u.y*H
 }));

 shots=[];
 effects=[];

 mode="edit";
 gameTime=0;

 updateUI();
}

function remember(){

 undoStack.push(snapshot());

 if(undoStack.length>25){
  undoStack.shift();
 }
}

function save(){

 if(mode!=="edit")return;

 try{
  localStorage.setItem(
   "doodleWarsV1",
   JSON.stringify(snapshot())
  );
 }catch(e){}
}

function load(){

 try{

  const data=JSON.parse(
   localStorage.getItem("doodleWarsV1")
  );

  if(!data)return;

  const valid=u=>
   Number.isFinite(u.x)&&
   Number.isFinite(u.y)&&
   u.x>=0&&u.x<=1&&
   u.y>=0&&u.y<=1;

  data.units=data.units.filter(u=>
   valid(u)&&
   Object.hasOwn(stats,u.name)&&
   (u.team===0||u.team===1)
  ).slice(0,140);

  data.tiles=data.tiles.filter(u=>
   valid(u)&&groups.Terrain.includes(u.name)
  ).slice(0,50);

  restore(data);

 }catch(e){}
}

function deploy(x,y){

 if(mode!=="edit")return;

 if(tool==="eraser"){

  units=units.filter(u=>
   Math.hypot(u.x-x,u.y-y)>25
  );

  tiles=tiles.filter(u=>
   Math.hypot(u.x-x,u.y-y)>27
  );

  updateUI();

  return;
 }

 if(x<14||x>W-14||y<19||y>H-15)return;

 if(tab==="Terrain"){

  if(tiles.length>=50){
   notify("Terrain limit reached");
   return;
  }

  if(tiles.some(u=>
   Math.hypot(u.x-x,u.y-y)<30
  ))return;

  tiles.push({name:choice,x,y});

 }else{

  const team=x<W/2?0:1;

  if(count(team)>=70){
   notify("Maximum 70 fighters per team");
   return;
  }

  if(units.some(u=>
   Math.hypot(u.x-x,u.y-y)<25
  ))return;

  units.push(make(choice,team,x,y));
 }

 updateUI();
}

function point(e){

 const r=canvas.getBoundingClientRect();

 return{
  x:e.clientX-r.left,
  y:e.clientY-r.top
 };
}

canvas.addEventListener("pointerdown",e=>{

 if(mode!=="edit"||drawing)return;

 drawing=true;
 pointer=e.pointerId;

 canvas.setPointerCapture(pointer);

 remember();

 lastPoint=point(e);

 deploy(lastPoint.x,lastPoint.y);
});

canvas.addEventListener("pointermove",e=>{

 if(!drawing||e.pointerId!==pointer)return;

 const p=point(e);

 const dx=p.x-lastPoint.x;
 const dy=p.y-lastPoint.y;

 const n=Math.max(
  1,Math.ceil(Math.hypot(dx,dy)/10)
 );

 for(let i=1;i<=n;i++){

  deploy(
   lastPoint.x+dx*i/n,
   lastPoint.y+dy*i/n
  );
 }

 lastPoint=p;
});

function stop(e){

 if(e.pointerId!==pointer)return;

 drawing=false;
 pointer=null;

 save();
}

["pointerup","pointercancel","lostpointercapture"]
.forEach(type=>canvas.addEventListener(type,stop));

function randomBattle(){

 if(mode!=="edit")return;

 remember();

 units=[];
 tiles=[];

 const names=Object.keys(stats);

 const rows=Math.max(
  1,Math.min(7,Math.floor(H/52))
 );

 const cols=Math.max(
  1,Math.min(4,Math.floor(W/110))
 );

 for(let team=0;team<2;team++){

  for(let i=0;i<rows;i++){

   for(let j=0;j<cols;j++){

    const name=names[
     Math.floor(Math.random()*names.length)
    ];

    const x=(j+1)*W*.42/(cols+1);

    units.push(make(
     name,team,
     team===0?x:W-x,
     (i+1)*H/(rows+1)
    ));
   }
  }
 }

 updateUI();
 save();

 notify("Armies ready!");
}

function start(){

 if(mode==="run"){

  mode="pause";

 }else if(mode==="pause"){

  mode="run";

 }else if(mode==="edit"){

  if(!count(0)||!count(1)){
   notify("Draw fighters on both sides!");
   return;
  }

  saved=snapshot();

  save();
  if(window.trackPlay)trackPlay("animal-battle");

  mode="run";
  gameTime=0;

  tone(350,.12,"square");

  setTimeout(()=>{
   tone(650,.15,"square");
  },120);
 }

 updateUI();
}

/* Particle effects. */

function burst(x,y,color,n=7){

 for(let i=0;i<n;i++){

  if(effects.length>=300)return;

  const angle=Math.random()*TAU;

  const velocity=30+Math.random()*90;

  effects.push({
   x,y,
   vx:Math.cos(angle)*velocity,
   vy:Math.sin(angle)*velocity,
   life:.2+Math.random()*.32,
   size:2+Math.random()*3,
   color
  });
 }
}

function hurt(u,amount){

 if(u.hp<=0)return;

 u.hp-=amount;
 u.flash=.09;

 if(u.hp<=0){

  burst(u.x,u.y,u.team===0?RED:BLUE,12);
  burst(u.x,u.y,"#ffc94e",5);
 }
}

function fire(u,target){

 u.timer=u.cooldown;
 u.attack=.32;

 if(u.range>70){

  shots.push({
   x:u.x,
   y:u.y-5,
   target,
   damage:u.damage,
   team:u.team,
   kind:u.name,
   velocity:u.name==="Archer"?310:235,
   angle:0,
   life:4
  });

 }else{

  hurt(target,u.damage);

  burst(
   target.x,target.y,
   "#f5bd45",5
  );

  if(Math.random()<.15){
   tone(150+Math.random()*80,.04,"triangle",.014);
  }
 }
}

function updateShots(dt){

 for(let i=shots.length-1;i>=0;i--){

  const p=shots[i];
  const target=p.target;

  p.life-=dt;

  if(target.hp<=0||p.life<=0){
   shots.splice(i,1);
   continue;
  }

  const dx=target.x-p.x;
  const dy=target.y-p.y;
  const d=Math.hypot(dx,dy);

  p.angle=Math.atan2(dy,dx);

  if(d<=p.velocity*dt+8){

   hurt(target,p.damage);

   const color=
    p.kind==="Dragon"?"#ff8437":
    p.kind==="Wizard"?"#8d65ee":"#d5a54c";

   burst(target.x,target.y,color,8);

   if(p.kind==="Dragon"||p.kind==="Wizard"){

    for(const enemy of units){

     if(enemy.team===p.team||enemy===target)continue;

     if(Math.hypot(
      enemy.x-target.x,
      enemy.y-target.y
     )<36){

      hurt(enemy,p.damage*.3);
     }
    }
   }

   shots.splice(i,1);

  }else{

   p.x+=dx/d*p.velocity*dt;
   p.y+=dy/d*p.velocity*dt;
  }
 }
}

function terrainEffects(dt){

 for(const u of units)u.slow=1;

 for(let i=tiles.length-1;i>=0;i--){

  const tile=tiles[i];

  for(const u of units){

   if(u.hp<=0)continue;

   if(Math.hypot(
    u.x-tile.x,u.y-tile.y
   )>26)continue;

   if(tile.name==="Water"){
    u.slow=.4;
   }

   if(tile.name==="Ice"){
    u.slow=1.6;
   }

   if(tile.name==="Tree"){
    u.slow=.55;
   }

   if(tile.name==="Lava"){
    hurt(u,34*dt);
   }

   if(tile.name==="Spring"){
    u.hp=Math.min(u.max,u.hp+12*dt);
   }

   if(tile.name==="Mine"){

    for(const other of units){

     if(Math.hypot(
      other.x-tile.x,other.y-tile.y
     )<54){

      hurt(other,85);
     }
    }

    burst(tile.x,tile.y,"#ff782c",25);

    tone(95,.2,"sawtooth",.025);

    tiles.splice(i,1);

    break;
   }
  }
 }
}

/* Soft collision separation. */

function collide(){
 for(let pass=0;pass<2;pass++){

 for(let i=0;i<units.length;i++){

  const a=units[i];

  if(a.hp<=0)continue;

  for(let j=i+1;j<units.length;j++){

   const b=units[j];

   if(b.hp<=0)continue;

   let dx=b.x-a.x;
   let dy=b.y-a.y;

   const min=(a.size+b.size)*12.5;

   if(Math.abs(dx)>min||Math.abs(dy)>min){
    continue;
   }

   let d=Math.hypot(dx,dy);

   if(d===0){
    dx=.01;
    d=.01;
   }

   if(d>=min)continue;

   const push=(min-d)*.5;

   a.x-=dx/d*push;
   a.y-=dy/d*push;

   b.x+=dx/d*push;
   b.y+=dy/d*push;
  }
 }

 }
 for(const u of units){

  u.x=Math.max(13,Math.min(W-13,u.x));
  u.y=Math.max(18,Math.min(H-13,u.y));
 }
}

function update(dt){

 gameTime+=dt;

 terrainEffects(dt);

 const order=units.slice();

 for(let i=order.length-1;i>0;i--){

  const j=Math.floor(Math.random()*(i+1));

  [order[i],order[j]]=[order[j],order[i]];
 }

 for(const u of order){

  if(u.hp<=0)continue;

  u.timer-=dt;

  u.attack=Math.max(0,u.attack-dt);
  u.flash=Math.max(0,u.flash-dt);

  u.walking=false;

  let target=null;
  let best=Infinity;

  for(const enemy of units){

   if(enemy.team===u.team||enemy.hp<=0)continue;

   const dx=enemy.x-u.x;
   const dy=enemy.y-u.y;

   const d=dx*dx+dy*dy;

   if(d<best){
    best=d;
    target=enemy;
   }
  }

  if(!target)continue;

  const distance=Math.sqrt(best);

  if(Math.abs(target.x-u.x)>1){
   u.dir=target.x>u.x?1:-1;
  }

  if(distance>u.range){

   const movement=Math.min(
    u.speed*u.slow*dt,
    distance-u.range
   );

   u.x+=(target.x-u.x)/distance*movement;
   u.y+=(target.y-u.y)/distance*movement;

   u.walking=true;

  }else if(u.timer<=0){

   fire(u,target);
  }
 }

 updateShots(dt);

 collide();

 const previous=units.length;

 units=units.filter(u=>u.hp>0);

 if(previous!==units.length){
  updateUI();
 }

 for(const p of effects){

  p.x+=p.vx*dt;
  p.y+=p.vy*dt;
  p.vy+=110*dt;

  p.life-=dt;
 }

 effects=effects.filter(p=>p.life>0);

 if(!count(0)||!count(1)||gameTime>=180){
  finish();
 }
}

/* Main rendering. */

function render(){

 const c=ctx;

 c.clearRect(0,0,W,H);

 if(mode==="edit"){

  c.fillStyle="#fa505a06";
  c.fillRect(0,0,W/2,H);

  c.fillStyle="#4388fa06";
  c.fillRect(W/2,0,W/2,H);

  c.setLineDash([3,7]);

  line(c,W/2,0,W/2,H,"#bcb5c4",2);

  c.setLineDash([]);
 }

 const t=mode==="edit"?clock:gameTime;

 for(const tile of tiles){

  terrainArt(c,tile.name,tile.x,tile.y,1,t);
 }

 for(const u of units){

  fighter(
   c,u.name,u.x,u.y,
   u.team,u.size,
   t+u.phase,
   u.walking,
   u.attack>0?1-u.attack/.32:0,
   u.dir,u.flash
  );

  if(u.hp<u.max||mode==="run"||mode==="pause"){

   const y=u.y-28*u.size;
   const width=24*u.size;

   c.fillStyle="#302c4055";
   c.fillRect(u.x-width/2,y,width,4);

   c.fillStyle=u.team===0?RED:BLUE;

   c.fillRect(
    u.x-width/2,y,
    width*Math.max(0,u.hp/u.max),4
   );
  }
 }

 for(const p of shots){

  c.save();

  c.translate(p.x,p.y);
  c.rotate(p.angle);

  if(p.kind==="Archer"){

   line(c,-12,0,7,0,"#734c36",2);

   poly(c,[5,-3,12,0,5,3],"#c5d5df");

   line(c,-12,-3,-8,0,INK,1.5);
   line(c,-12,3,-8,0,INK,1.5);

  }else{

   const color=p.kind==="Dragon"?
    "#ff883b":"#9f71ff";

   dot(c,-7,0,4,color+"66");
   dot(c,-3,0,7,color+"55");
   dot(c,0,0,5,color,INK);
   dot(c,1,-1,2,"white");
  }

  c.restore();
 }

 for(const p of effects){

  c.globalAlpha=Math.min(1,p.life*4);

  dot(c,p.x,p.y,p.size,p.color);
 }

 c.globalAlpha=1;

 if(mode==="pause"){

  c.fillStyle="#29253825";
  c.fillRect(0,0,W,H);

  c.textAlign="center";
  c.textBaseline="middle";
  c.font="900 29px system-ui";
  c.fillStyle=INK;

  c.fillText("PAUSED",W/2,H/2);
 }
}

function finish(){

 mode="finished";

 const red=count(0);
 const blue=count(1);

 const winner=red===blue?-1:red>blue?0:1;

 $("winner").textContent=
  winner===-1?"It's a Draw!":
  winner===0?"Red Team Wins!":"Blue Team Wins!";

 $("winner").style.color=
  winner===-1?INK:winner===0?RED:BLUE;

 $("summary").textContent=
  `${gameTime>=180?"Time limit reached. ":""}`+
  `${red} Red survivors • ${blue} Blue survivors • `+
  `${gameTime.toFixed(1)} seconds`+(window.playerName&&playerName()?` • Player: ${playerName()}`:"");

 const c=$("champion").getContext("2d");

 c.clearRect(0,0,220,170);

 const champion=units.find(u=>u.team===winner);

 fighter(c,champion?.name||"Knight",
  105,105,winner===1?1:0,3.1,.4,false,0,1);

 $("result").hidden=false;

 updateUI();

 tone(440,.12);

 setTimeout(()=>tone(554,.12),120);
 setTimeout(()=>tone(660,.28),240);
}

/* Navigation. */

let initialized=false;

function openGame(){

 playing=true;

 $("landing").hidden=true;
 $("gamePage").hidden=false;

 document.body.style.overflow="hidden";

 resize();

 if(!initialized){

  load();

  initialized=true;
 }

 menu();
 updateUI();

 window.scrollTo(0,0);
}

function home(){

 if(mode==="run")mode="pause";

 $("result").hidden=true;

 if(mode==="finished"&&saved){
  restore(saved);
 }

 playing=false;

 $("gamePage").hidden=true;
 $("landing").hidden=false;

 document.body.style.overflow="";

 resize();

 window.scrollTo(0,0);
}

["play","navPlay","playBottom"]
.forEach(id=>$(id).onclick=openGame);

$("home").onclick=()=>{location.href="../games/"};
$("backHome").onclick=()=>{location.href="../games/"};

$("draw").onclick=()=>setTool("draw");

$("eraser").onclick=()=>setTool("eraser");

$("random").onclick=randomBattle;

$("start").onclick=start;

$("clear").onclick=()=>{

 if(mode!=="edit")return;

 remember();

 units=[];
 tiles=[];
 shots=[];
 effects=[];

 updateUI();
 save();

 notify("Battlefield cleared");
};

$("undo").onclick=()=>{

 if(mode!=="edit")return;

 if(!undoStack.length){
  notify("Nothing to undo");
  return;
 }

 restore(undoStack.pop());

 save();
};

$("reset").onclick=()=>{

 if(mode==="edit"||!saved){
  notify("Start a battle first");
  return;
 }

 restore(saved);
};

$("speed").onclick=()=>{

 speed=speed===1?2:speed===2?3:1;

 $("speed").textContent=speed+"×";
};

$("audio").onclick=()=>{

 sound=!sound;

 setIcon("audio",sound?"audio":"muted");

 if(sound){

  initAudio();
  tone(570);
 }
};

$("expand").onclick=async()=>{try{if(!document.fullscreenElement){await $("gamePage").requestFullscreen();}else{await document.exitFullscreen();}}catch(e){notify("Fullscreen is not supported in this browser");}};
document.addEventListener("fullscreenchange",()=>{$("expand").textContent=document.fullscreenElement?"⤢":"⛶";});
$("help").onclick=()=>{

 if(mode==="run"){
  mode="pause";
  updateUI();
 }

 $("instructions").hidden=false;
};

$("closeHelp").onclick=()=>{
 $("instructions").hidden=true;
};

$("again").onclick=()=>{

 $("result").hidden=true;

 restore(saved);

 start();
};

$("edit").onclick=()=>{

 $("result").hidden=true;

 restore(saved);
};

$("new").onclick=()=>{

 $("result").hidden=true;

 units=[];
 tiles=[];
 effects=[];
 shots=[];
 undoStack=[];

 mode="edit";
 saved=null;

 updateUI();
 save();
};

document.addEventListener("visibilitychange",()=>{

 if(document.hidden&&mode==="run"){

  mode="pause";
  updateUI();
 }
});

window.addEventListener("resize",resize);

new ResizeObserver(resize).observe($("field"));

/* Built-in ZIP exporter.
   Creates a valid uncompressed ZIP using CRC32.
   No external library required. */

function crc32(bytes){

 let crc=0xffffffff;

 for(const byte of bytes){

  crc^=byte;

  for(let i=0;i<8;i++){

   crc=(crc>>>1)^(
    (crc&1)?0xedb88320:0
   );
  }
 }

 return (crc^0xffffffff)>>>0;
}

function makeZip(files){

 const encoder=new TextEncoder();

 const locals=[];
 const central=[];

 let offset=0;
 let centralSize=0;

 for(const file of files){

  const name=encoder.encode(file.name);
  const data=encoder.encode(file.content);
  const crc=crc32(data);

  const local=new Uint8Array(30+name.length);
  const lv=new DataView(local.buffer);

  lv.setUint32(0,0x04034b50,true);
  lv.setUint16(4,20,true);
  lv.setUint16(6,0x0800,true);
  lv.setUint16(8,0,true);
  lv.setUint16(12,33,true);
  lv.setUint32(14,crc,true);
  lv.setUint32(18,data.length,true);
  lv.setUint32(22,data.length,true);
  lv.setUint16(26,name.length,true);

  local.set(name,30);

  const entry=new Uint8Array(46+name.length);
  const cv=new DataView(entry.buffer);

  cv.setUint32(0,0x02014b50,true);
  cv.setUint16(4,20,true);
  cv.setUint16(6,20,true);
  cv.setUint16(8,0x0800,true);
  cv.setUint16(10,0,true);
  cv.setUint16(14,33,true);
  cv.setUint32(16,crc,true);
  cv.setUint32(20,data.length,true);
  cv.setUint32(24,data.length,true);
  cv.setUint16(28,name.length,true);
  cv.setUint32(42,offset,true);

  entry.set(name,46);

  locals.push(local,data);
  central.push(entry);

  offset+=local.length+data.length;
  centralSize+=entry.length;
 }

 const end=new Uint8Array(22);
 const ev=new DataView(end.buffer);

 ev.setUint32(0,0x06054b50,true);
 ev.setUint16(8,files.length,true);
 ev.setUint16(10,files.length,true);
 ev.setUint32(12,centralSize,true);
 ev.setUint32(16,offset,true);

 return new Blob(
  [...locals,...central,end],
  {type:"application/zip"}
 );
}

$("download").onclick=()=>{

 const readme=[
  "# Doodle Wars",
  "",
  "A self-contained cartoon battle simulator.",
  "",
  "## Run",
  "Open index.html in a modern browser.",
  "",
  "## Deploy",
  "Upload index.html to the repository root.",
  "Connect the repository to Cloudflare Pages.",
  "",
  "Framework: None",
  "Build command: Leave empty",
  "Output directory: .",
  "",
  "No backend, database or external dependencies."
 ].join("\n");

 const zip=makeZip([
  {
   name:"index.html",
   content:originalSource
  },
  {
   name:"README.md",
   content:readme
  }
 ]);

 const url=URL.createObjectURL(zip);

 const a=document.createElement("a");

 a.href=url;
 a.download="Doodle-Wars.zip";

 document.body.appendChild(a);

 a.click();
 a.remove();

 setTimeout(()=>URL.revokeObjectURL(url),30000);
};

/* Animation loop. */

let previous=performance.now();

function loop(now){

 const dt=Math.min(
  .05,(now-previous)/1000
 );

 previous=now;

 clock+=dt;

 if(playing){

  if(mode==="run"){

   let remaining=dt*speed;

   while(remaining>0&&mode==="run"){

    const step=Math.min(1/60,remaining);

    update(step);

    remaining-=step;
   }
  }

  render();

 }else{

  landingAnimation(clock);
 }

 requestAnimationFrame(loop);
}

resize();
openGame();
if(window.bindName)bindName("pname");

requestAnimationFrame(loop);
