(function(){
"use strict";
const canvas=document.getElementById("dwScene");if(!canvas||typeof fighter!=="function")return;
const ctx=canvas.getContext("2d");let w=1,h=1,t=0;
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)}
function draw(){
 t+=.016;const c=ctx;c.clearRect(0,0,w,h);
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#fffcf2");g.addColorStop(.62,"#d7f1fa");g.addColorStop(1,"#b5e1ed");c.fillStyle=g;c.fillRect(0,0,w,h);
 function cloud(x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle="#fff";[[0,0,35,12],[-15,-7,14,14],[5,-12,20,20],[25,-4,12,12]].forEach(a=>{c.beginPath();c.arc(a[0],a[1],a[2],0,Math.PI*2);c.fill()});c.restore()}
 for(let i=0;i<4;i++)cloud((i*w*.34+t*13)%(w+130)-60,35+(i%2)*30,.7);
 c.fillStyle="#b9dca1";c.beginPath();c.moveTo(0,h*.68);c.quadraticCurveTo(w*.2,h*.38,w*.5,h*.68);c.quadraticCurveTo(w*.8,h*.4,w,h*.65);c.lineTo(w,h);c.lineTo(0,h);c.fill();
 c.fillStyle="#94c77d";c.beginPath();c.moveTo(0,h*.77);c.quadraticCurveTo(w*.5,h*.58,w,h*.76);c.lineTo(w,h);c.lineTo(0,h);c.fill();
 const s=Math.max(.9,Math.min(2.5,w/390)),mid=w/2,ground=h*.73,attack=(Math.sin(t*4)+1)/2;
 fighter(c,"Archer",mid-120*s,ground,0,s,t,true,attack,1);
 fighter(c,"Knight",mid-42*s,ground+5,0,s*1.15,t,true,attack,1);
 fighter(c,"Viking",mid+42*s,ground+5,1,s*1.15,t+.7,true,1-attack,-1);
 fighter(c,"Wizard",mid+120*s,ground,1,s,t+.5,true,1-attack,-1);
 fighter(c,"Rabbit",mid-78*s,ground+27,0,s*.8,t,true,0,1);
 fighter(c,"Wolf",mid+78*s,ground+27,1,s*.85,t,true,0,-1);
 requestAnimationFrame(draw)
}
new ResizeObserver(resize).observe(canvas);resize();requestAnimationFrame(draw);
})();