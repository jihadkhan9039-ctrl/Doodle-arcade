(function(){
"use strict";
var $=function(i){return document.getElementById(i)},MAX=20,MIN=2;
var POOL=[].concat(groups.Animals,groups.Mythical,groups.Army);
var rnd=function(n){return Math.floor(Math.random()*n)};
var shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t}return a};
var chosen=[],token=0,fast=false,duel=null,pops=[];
var cv=$("arena"),cx=cv.getContext("2d");
function tick(ms){var my=token;return new Promise(function(res,rej){setTimeout(function(){my===token?res():rej("stop")},fast?ms/10:ms)})}
function thumb(n){var c=document.createElement("canvas");c.width=c.height=120;var x=c.getContext("2d");x.scale(2,2);fighter(x,n,27,36.6,0,60/54,.7,false,0,1);return c}
function picker(){var g=$("grid");g.replaceChildren();
 POOL.forEach(function(n){var d=document.createElement("div");d.className="tile";var k=chosen.filter(function(x){return x===n}).length;
  var b=document.createElement("button");b.className="tbtn";b.setAttribute("aria-label","Add "+n);b.appendChild(thumb(n));var s=document.createElement("small");s.textContent=n;b.appendChild(s);
  b.onclick=function(){if(chosen.length<MAX){chosen.push(n);picker()}};d.appendChild(b);
  if(k){var c=document.createElement("b");c.textContent=k;d.appendChild(c);var m=document.createElement("button");m.className="minus";m.textContent="−";m.setAttribute("aria-label","Remove "+n);m.onclick=function(){chosen.splice(chosen.lastIndexOf(n),1);picker()};d.appendChild(m)}
  g.appendChild(d)});
 $("count").textContent=chosen.length+" / "+MAX+" selected (minimum "+MIN+")";$("go").disabled=chosen.length<MIN}
function draw(t){cx.clearRect(0,0,640,300);
 if(duel){[[duel.a,150,0,1],[duel.b,490,1,-1]].forEach(function(r){var u=r[0],x=r[1];if(u.hp<=0){u.fade-=.02;if(u.fade<=0)return}
  u.kb*=.85;u.enter=Math.max(0,u.enter-.04);var lunge=(u.att?Math.sin(u.att*Math.PI)*60*r[3]:0)-u.kb*r[3]-u.enter*160*r[3];cx.save();cx.globalAlpha=u.hp>0?1:Math.max(u.fade,0);
  fighter(cx,u.name,x+lunge,200+(u.hp>0?0:(1-u.fade)*14),r[2],2.6,t/1000,false,u.att,r[3],u.flash);cx.restore();
  cx.fillStyle="#0008";cx.fillRect(x-60,44,120,12);cx.fillStyle=u.hp/u.max>.3?"#4ade80":"#f87171";cx.fillRect(x-60,44,120*Math.max(u.hp,0)/u.max,12);
  cx.fillStyle="#fff";cx.font="700 16px system-ui";cx.textAlign="center";cx.fillText(u.name,x,34)})}
 pops=pops.filter(function(p){return p.a>0});pops.forEach(function(p){p.y-=1.2;p.a-=.02;cx.globalAlpha=Math.max(p.a,0);cx.fillStyle="#fde047";cx.font="900 24px system-ui";cx.textAlign="center";cx.fillText("-"+p.d,p.x,p.y)});cx.globalAlpha=1;
 requestAnimationFrame(draw)}
requestAnimationFrame(draw);
async function swing(u,v){for(var i=1;i<=8;i++){u.att=i/8;await tick(22)}u.att=0;var d=Math.round(u.dmg*(.7+Math.random()*.6));v.hp-=d;v.flash=1;v.kb=16;pops.push({x:duel.a===v?150:490,y:90,a:1,d:d});await tick(140);v.flash=0}
async function fight(A,B){A.hp=A.max;B.hp=B.max;A.fade=B.fade=1;A.enter=B.enter=1;A.kb=B.kb=0;pops=[];duel={a:A,b:B};await tick(500);
 while(A.hp>0&&B.hp>0){var f=Math.random()<A.spd/(A.spd+B.spd)?A:B,s=f===A?B:A;await swing(f,s);if(s.hp>0)await swing(s,f)}
 var w=A.hp>0?A:B;await tick(800);return w}
function log(t){var li=document.createElement("li");li.textContent=t;$("log").appendChild(li);$("log").scrollTop=1e5}
async function run(){var my=++token,results=[];
 $("setup").hidden=true;$("battle").hidden=false;$("result").hidden=true;$("log").replaceChildren();
 var alive=chosen.map(function(n,i){var d=stats[n];return{name:n,max:d[0],hp:d[0],dmg:d[1],spd:d[2],fade:1,att:0,flash:0,kb:0,enter:0}}),round=0;
 trackPlay("random-battle");
 try{while(alive.length>1){round++;$("round").textContent="Round "+round+" · "+alive.length+" fighters left";alive=shuffle(alive);var nx=[];
  if(alive.length%2){var by=alive.pop();nx.push(by);log("Round "+round+": "+by.name+" gets a bye")}
  for(var i=0;i<alive.length;i+=2){var A=alive[i],B=alive[i+1];$("vs").textContent=A.name+" vs "+B.name;var w=await fight(A,B);nx.push(w);var l=w===A?B:A;var line="Round "+round+": "+w.name+" defeated "+l.name;results.push(line);log(line)}
  alive=nx}
  duel=null;var ch=alive[0];$("winner").textContent="🏆 "+ch.name+" wins!";$("summary").textContent=(playerName()?"Player: "+playerName()+" · ":"")+chosen.length+" fighters · "+round+" round"+(round>1?"s":"")+" · "+results.length+" battles";
  $("res").innerHTML="";results.forEach(function(r){var li=document.createElement("li");li.textContent=r;$("res").appendChild(li)});$("result").hidden=false;$("vs").textContent="Battle over"
 }catch(e){if(e!=="stop")throw e}}
$("go").onclick=function(){fast=false;run()};
$("ff").onclick=function(){fast=!fast;$("ff").textContent=fast?"Normal speed":"Fast forward"};
$("clear").onclick=function(){chosen=[];picker()};
$("rand").onclick=function(){chosen=[];var n=MIN+rnd(7);for(var i=0;i<n;i++)chosen.push(POOL[rnd(POOL.length)]);picker()};
$("restart").onclick=function(){fast=false;run()};
$("change").onclick=function(){token++;duel=null;$("battle").hidden=true;$("setup").hidden=false};
bindName("pname");picker();
window.__rb={pick:function(a){chosen=a;picker()}};
})();
