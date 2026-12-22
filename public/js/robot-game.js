(function(){
"use strict";
var $=function(i){return document.getElementById(i)},KEY="nar-progress-v1",TOTAL=5,SCORE=[100,85,70,55,40,20];
var LABEL=["Certified Human","Very Human","Mostly Human","Suspiciously Human","Possibly a Toaster","Beep Boop"];
var rnd=function(n){return Math.floor(Math.random()*n)},pick=function(a){return a[rnd(a.length)]};
var shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t}return a};
var pct=function(m){return SCORE[Math.min(m,5)]};
var S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
S=S&&typeof S.level==="number"&&typeof S.mistakes==="number"?S:{level:0,mistakes:0,done:false,id:null,started:false};
var save=function(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
var stage=$("stage"),msg=$("msg");
function say(t,ok){msg.textContent=t;msg.className=ok?"ok":"bad"}
function hud(){$("lvl").textContent=Math.min(S.level+1,TOTAL);$("mis").textContent=S.mistakes;$("bar").style.width=(S.level/TOTAL*100)+"%"}
function wrong(t){S.mistakes++;save();hud();say(t,false);stage.classList.remove("shake");void stage.offsetWidth;stage.classList.add("shake")}
function pass(){S.level++;save();say("Correct!",true);hud();setTimeout(next,700)}
function show(id){["intro","play","result"].forEach(function(x){$(x).hidden=x!==id})}
var CATS={animals:["🐶","🐱","🐸","🦊","🐼","🐧","🦁","🐵"],vehicles:["🚗","🚌","🚲","🚂","✈️","🚁","🛵","🚢"],fruits:["🍎","🍌","🍇","🍓","🍉","🍒","🥝","🍍"]};
function l1(){stage.innerHTML='<h2>Level 1 · Human Check</h2><label class="chk" id="chk"><span class="box" id="box"></span><span>I\'m not a robot</span></label>';
 var busy=false,box=$("box");$("chk").onclick=function(){if(busy)return;busy=true;box.className="box spin";setTimeout(function(){box.className="box done";box.textContent="✓";pass()},1400)}}
function l2(){var names=Object.keys(CATS),t=pick(names),oth=names.filter(function(n){return n!==t});
 var good=shuffle(CATS[t]).slice(0,3+rnd(2)),bad=shuffle(oth.reduce(function(a,n){return a.concat(CATS[n])},[])).slice(0,9-good.length);
 var cells=shuffle(good.map(function(e){return{e:e,ok:1}}).concat(bad.map(function(e){return{e:e,ok:0}})));
 stage.innerHTML='<h2>Level 2 · Image Selection</h2><p>Select all <b>'+t+'</b>.</p><div class="imgs" id="g"></div><button class="btn" id="go">Verify</button>';
 cells.forEach(function(c){var b=document.createElement("button");b.textContent=c.e;b.setAttribute("aria-pressed","false");b.onclick=function(){c.s=!c.s;b.classList.toggle("sel",c.s);b.setAttribute("aria-pressed",c.s)};c.b=b;$("g").appendChild(b)});
 $("go").onclick=function(){if(cells.every(function(c){return !!c.s===!!c.ok}))pass();else{wrong("Not quite. Check every picture and try again.");cells.forEach(function(c){c.s=false;c.b.classList.remove("sel")})}}}
function l3(){var CH="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",code="";
 stage.innerHTML='<h2>Level 3 · Text Check</h2><p>Type the characters you see.</p><canvas id="cv" width="280" height="90"></canvas><div class="row"><input id="ans" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Captcha text"><button class="btn ghost" id="rf" aria-label="New image">↻</button></div><button class="btn" id="go">Verify</button>';
 function draw(){code="";for(var i=0;i<5;i++)code+=CH[rnd(CH.length)];var c=$("cv").getContext("2d");c.fillStyle="#1b2233";c.fillRect(0,0,280,90);
  for(i=0;i<8;i++){c.strokeStyle="hsla("+rnd(360)+",60%,60%,.5)";c.lineWidth=1+rnd(2);c.beginPath();c.moveTo(rnd(280),rnd(90));c.bezierCurveTo(rnd(280),rnd(90),rnd(280),rnd(90),rnd(280),rnd(90));c.stroke()}
  c.font="bold 44px monospace";c.textBaseline="middle";
  for(i=0;i<5;i++){c.save();c.translate(34+i*49,45+rnd(14)-7);c.rotate((rnd(60)-30)*Math.PI/180);c.fillStyle="hsl("+rnd(360)+",70%,75%)";c.fillText(code[i],-14,0);c.restore()}}
 draw();$("rf").onclick=function(){draw();$("ans").value=""};
 $("go").onclick=function(){if($("ans").value.trim().toUpperCase()===code)pass();else{wrong("Not quite. Here is a new image.");draw();$("ans").value=""}}}
function l4(){var w=280,h=140,s=44,ty=48,tx=110+rnd(130);
 stage.innerHTML='<h2>Level 4 · Slide to Fit</h2><p>Drag the slider until the piece fills the gap.</p><canvas id="cv" width="280" height="140"></canvas><input type="range" id="sl" min="0" max="'+(w-s)+'" value="0" aria-label="Puzzle slider">';
 var bg=document.createElement("canvas");bg.width=w;bg.height=h;var b=bg.getContext("2d"),g=b.createLinearGradient(0,0,w,h);g.addColorStop(0,"#3b5bdb");g.addColorStop(1,"#e8590c");b.fillStyle=g;b.fillRect(0,0,w,h);
 for(var i=0;i<14;i++){b.fillStyle="hsla("+rnd(360)+",70%,70%,.6)";b.beginPath();b.arc(rnd(w),rnd(h),8+rnd(22),0,7);b.fill()}
 var c=$("cv").getContext("2d"),sl=$("sl");
 function draw(v){c.drawImage(bg,0,0);c.fillStyle="rgba(0,0,0,.55)";c.fillRect(tx,ty,s,s);c.drawImage(bg,tx,ty,s,s,v,ty,s,s);c.strokeStyle="#fff";c.lineWidth=2;c.strokeRect(v,ty,s,s)}
 draw(0);sl.oninput=function(){draw(+sl.value)};
 sl.onchange=function(){if(Math.abs(+sl.value-tx)<=6){sl.disabled=true;draw(tx);pass()}else{wrong("The piece doesn't fit. Try again.");sl.value=0;draw(0)}}}
var PZ=[{q:"What comes next?",s:["🔴","🔵","🔴","🔵","🔴"],a:"🔵",o:["🔴","🔵","🟢"]},{q:"What comes next?",s:["⬆️","➡️","⬇️","⬅️","⬆️"],a:"➡️",o:["⬅️","➡️","⬇️"]},{q:"Which one is the odd one out?",s:["🍎","🍎","🍎","🚗","🍎"],a:"🚗",o:["🍎","🚗","🍌"]},{q:"What comes next?",s:["1️⃣","2️⃣","3️⃣","4️⃣"],a:"5️⃣",o:["3️⃣","5️⃣","7️⃣"]}];
function l5(){var p=pick(PZ);stage.innerHTML='<h2>Level 5 · Logic Check</h2><p>'+p.q+'</p><div class="seq">'+p.s.join(" ")+(p.q[0]==="W"&&p.q[5]==="c"?" ❓":"")+'</div><div class="opts" id="o"></div>';
 shuffle(p.o).forEach(function(x){var b=document.createElement("button");b.textContent=x;b.onclick=function(){if(x===p.a)pass();else{wrong("That's not it. Here's another puzzle.");l5()}};$("o").appendChild(b)})}
var LV=[l1,l2,l3,l4,l5];
function next(){say("");if(S.level>=TOTAL)return finish();hud();LV[S.level]()}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function card(){var cv=$("card"),c=cv.getContext("2d"),W=720,H=960,m=S.mistakes,h=pct(m),F="system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
 var g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,"#1b2250");g.addColorStop(1,"#0b0e18");c.fillStyle=g;c.fillRect(0,0,W,H);
 c.strokeStyle="#3d4a78";c.lineWidth=4;rr(c,24,24,W-48,H-48,28);c.stroke();c.textAlign="center";
 c.fillStyle="#9fb0ff";c.font="700 26px "+F;c.fillText("DOODLE ARCADE",W/2,96);var pn=playerName();
 c.fillStyle="#fff";c.font="800 56px "+F;c.fillText("I'M NOT A ROBOT",W/2,172);
 var gg=c.createLinearGradient(0,250,0,430);gg.addColorStop(0,"#7c8cff");gg.addColorStop(1,"#5eead4");c.fillStyle=gg;c.font="900 190px "+F;c.fillText(h+"%",W/2,430);
 c.fillStyle="#e5e9ff";c.font="700 42px "+F;c.fillText("HUMAN",W/2,492);c.fillStyle="#9fb0ff";c.font="600 32px "+F;c.fillText(LABEL[Math.min(m,5)],W/2,544);
 c.fillStyle="#fbbf24";c.font="700 40px "+F;c.fillText("🤖 Robot: "+(100-h)+"%",W/2,632);
 c.fillStyle="#e5e9ff";c.font="600 32px "+F;c.fillText("Mistakes: "+m,W/2,706);c.fillStyle="#4ade80";c.fillText("✓ Verification complete",W/2,764);
 c.fillStyle="#9aa3bd";c.font="600 26px monospace";c.fillText("Result ID: "+S.id,W/2,840);if(pn){c.fillStyle="#e5e9ff";c.font="700 30px "+F;c.fillText("Player: "+pn,W/2,806)}c.fillStyle="#9aa3bd";c.font="500 20px "+F;c.fillText("Entertainment score only. Not a real test of humanity.",W/2,894)}
function finish(){S.done=true;S.id=S.id||"NAR-"+Math.random().toString(36).slice(2,8).toUpperCase();save();
 if(!S.sent){S.sent=1;save();trackEvent("captcha_complete","not-a-robot",{mistakes:S.mistakes,result_id:S.id})}
 $("rs").textContent=pct(S.mistakes)+"% Human · "+(100-pct(S.mistakes))+"% Robot";card();show("result")}
function begin(){show("play");S.started=true;save();next()}
$("start").onclick=function(){if(!S.started||S.done){S={level:0,mistakes:0,done:false,id:null,started:true};trackPlay("not-a-robot")}begin()};
$("again").onclick=function(){S={level:0,mistakes:0,done:false,id:null,started:true};save();trackPlay("not-a-robot");begin()};
$("dl").onclick=function(){$("card").toBlob(function(b){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="not-a-robot-"+S.id+".png";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},5000)},"image/png")};
if(S.done)finish();else if(S.started&&S.level>0){$("start").textContent="Continue Verification";}
bindName("pname");window.__nar={get:function(){return S},pct:pct};
})();
