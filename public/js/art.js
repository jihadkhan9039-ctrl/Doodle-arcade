"use strict";
/* Shared Doodle Wars artwork + stats (extracted unchanged). */
const TAU=Math.PI*2;
const INK = "#292538";
const RED = "#f6535b";
const BLUE = "#4385ee";



const groups={

 Army:[
  "Knight","Archer","Guard",
  "Ninja","Viking","Spearman"
 ],

 Animals:[
  "Wolf","Bear","Boar",
  "Tiger","Rabbit","Rhino"
 ],

 Mythical:[
  "Wizard","Dragon","Ghost",
  "Slime","Golem","Demon"
 ],

 Terrain:[
  "Water","Ice","Lava",
  "Mine","Tree","Spring"
 ]
};

/*
HP, Damage, Speed, Range,
Attack interval, Drawing scale
*/

const stats={
 Knight:[130,22,52,29,.72,1],
 Archer:[75,15,43,155,.93,.94],
 Guard:[225,14,32,30,.84,1.1],
 Ninja:[88,15,88,27,.44,.95],
 Viking:[155,28,44,30,.87,1.05],
 Spearman:[108,18,53,48,.65,1],

 Wolf:[90,15,82,27,.5,.96],
 Bear:[225,30,35,32,.95,1.13],
 Boar:[135,21,65,29,.65,1],
 Tiger:[128,24,76,28,.58,1],
 Rabbit:[55,10,105,26,.35,.85],
 Rhino:[270,29,41,34,.97,1.16],

 Wizard:[82,32,39,148,1.2,1],
 Dragon:[265,37,52,125,1.12,1.2],
 Ghost:[85,19,75,32,.52,1],
 Slime:[115,13,55,27,.5,.92],
 Golem:[380,42,23,35,1.35,1.2],
 Demon:[190,31,57,30,.77,1.08]
};

const terrainText={
 Water:"Slows nearby fighters",
 Ice:"Increases movement speed",
 Lava:"Damages nearby fighters",
 Mine:"Explodes on contact",
 Tree:"Slows units passing through",
 Spring:"Restores nearby health"
};

/* Canvas drawing helpers. */

function oval(c,x,y,rx,ry,fill,stroke=INK,lw=1.7){
 c.beginPath();
 c.ellipse(x,y,rx,ry,0,0,TAU);
 c.fillStyle=fill;
 c.fill();

 if(stroke){
  c.strokeStyle=stroke;
  c.lineWidth=lw;
  c.stroke();
 }
}

function dot(c,x,y,r,color,stroke=null){
 oval(c,x,y,r,r,color,stroke);
}

function poly(c,points,fill,stroke=INK,lw=1.7){
 c.beginPath();
 c.moveTo(points[0],points[1]);

 for(let i=2;i<points.length;i+=2){
  c.lineTo(points[i],points[i+1]);
 }

 c.closePath();
 c.lineJoin="round";
 c.fillStyle=fill;
 c.fill();

 if(stroke){
  c.lineWidth=lw;
  c.strokeStyle=stroke;
  c.stroke();
 }
}

function line(c,x,y,X,Y,color=INK,width=2){
 c.beginPath();
 c.moveTo(x,y);
 c.lineTo(X,Y);
 c.lineWidth=width;
 c.strokeStyle=color;
 c.lineCap="round";
 c.stroke();
}

function curve(c,x,y,cx,cy,X,Y,color=INK,width=2){
 c.beginPath();
 c.moveTo(x,y);
 c.quadraticCurveTo(cx,cy,X,Y);
 c.lineWidth=width;
 c.strokeStyle=color;
 c.lineCap="round";
 c.stroke();
}

function eyes(c,x=4,y=-3,angry=false){

 oval(c,x-4,y,3.1,3.9,"white",INK,1.2);
 oval(c,x+3,y,3.1,3.9,"white",INK,1.2);

 dot(c,x-3,y+.3,1.6,INK);
 dot(c,x+4,y+.3,1.6,INK);

 dot(c,x-3.4,y-.4,.45,"white");
 dot(c,x+3.6,y-.4,.45,"white");

 if(angry){
  line(c,x-7,y-5,x-2,y-3,INK,1.5);
  line(c,x+6,y-5,x+2,y-3,INK,1.5);
 }
}

/* Original procedural cartoon fighter artwork. */

function fighter(c,name,x,y,team,scale,t,
 walk=false,attack=0,dir=1,flash=0){

 const teamColor=team===0?RED:BLUE;

 const step=walk?Math.sin(t*13):0;
 const bounce=walk?
  Math.abs(Math.sin(t*13))*2.1:
  Math.sin(t*3)*.75;

 const swing=Math.sin(attack*Math.PI);

 c.save();

 c.translate(x,y);
 c.scale(scale*dir,scale);
 c.lineJoin="round";
 c.lineCap="round";

 oval(c,0,13,13,3.5,"#29253823",null);

 c.translate(swing*2,-bounce);

 if(flash>0){
  c.globalAlpha=.68;
 }

 /* Team scarf. */

 poly(c,[
  -8,0,-19,-3+Math.sin(t*7)*2,
  -15,2,-19,6,-7,5
 ],teamColor);

 /* Animated feet. */

 if(name!=="Ghost" && name!=="Slime"){

  oval(c,-5+step*3,11,4.5,2.8,"#483744");
  oval(c,5-step*3,11,4.5,2.8,"#483744");
 }

 if(groups.Army.includes(name)){

  oval(c,0,-1,12,12,teamColor);

  oval(c,2,-3,10,9,"#ffdbab");

  /* Helmet and outfit. */

  if(name==="Knight" || name==="Guard"){

   poly(c,[
    -12,-5,-11,-12,-6,-17,
    4,-17,10,-12,12,-5,
    7,-6,-1,-8,-9,-5
   ],"#a6b9cc");

   line(c,-12,-6,12,-7,INK,2.5);

   line(c,-7,-12,-3,-15,"#e2f3ff",2);

   poly(c,[-4,-17,-5,-24,2,-26,6,-22,0,-17],
    teamColor);

   eyes(c,4,-2,true);

   curve(c,-1,4,3,6,7,3,INK,1.3);

   if(name==="Guard"){

    poly(c,[
     2,0,10,-4,17,0,
     16,9,10,15,3,9
    ],"#bd8c46");

    poly(c,[
     5,1,10,-1,14,1,
     13,8,10,11,6,8
    ],teamColor);

    line(c,10,1,10,9,"#ffe87b",2);
    line(c,7,5,13,5,"#ffe87b",2);

   }else{

    c.save();
    c.translate(10,4);
    c.rotate(-.4+swing*1.45);

    line(c,0,5,0,-8,"#875237",3);

    poly(c,[
     -2,-7,-2,-20,0,-25,
     2,-20,2,-7
    ],"#e6f4ff");

    line(c,-5,-6,5,-6,"#d6a336",3);

    c.restore();
   }

  }else if(name==="Archer"){

   poly(c,[
    -13,-4,-10,-13,-3,-18,
    6,-15,12,-7,4,-8
   ],"#63a654");

   poly(c,[-4,-16,-7,-23,0,-20,2,-15],
    "#efbc46");

   eyes(c,4,-3);

   const pull=swing*5;

   curve(c,13,-13,26,0,13,13,"#925331",2.5);

   line(c,13,-13,10-pull,0,INK,1);
   line(c,10-pull,0,13,13,INK,1);

   line(c,6-pull,0,24-pull,0,"#68472c",1.6);

   poly(c,[24-pull,-3,29-pull,0,24-pull,3],
    "#a4b6c9",INK,1);

  }else if(name==="Ninja"){

   oval(c,0,-2,12,12,"#3d3852");

   poly(c,[
    -11,-6,11,-7,12,-1,-10,0
   ],teamColor);

   eyes(c,4,-4,true);

   line(c,8,6,21,1+swing*8,"#d9edf5",3);

   poly(c,[-10,-5,-18,-9,-16,-3],teamColor);

  }else if(name==="Viking"){

   oval(c,1,4,10,7,"#a55b36");

   oval(c,-1,-10,12,7,"#94a8b8");

   poly(c,[-9,-11,-17,-16,-16,-8,-10,-6],
    "#fff3ce");

   poly(c,[7,-12,15,-17,15,-9,10,-7],
    "#fff3ce");

   eyes(c,4,-3,true);

   c.save();
   c.translate(11,4);
   c.rotate(-.2+swing*1.4);

   line(c,0,5,0,-16,"#855332",3);

   poly(c,[0,-15,9,-20,11,-10,0,-9],
    "#a9becd");

   c.restore();

  }else{

   poly(c,[-11,-6,-7,-15,3,-17,11,-8],
    "#e2ba4c");

   eyes(c,4,-3,true);

   line(c,4,5,27+swing*8,-6,"#895632",2.5);

   poly(c,[
    25+swing*8,-10,
    33+swing*8,-9,
    27+swing*8,-3
   ],"#c5d6e2");
  }

 }else if(groups.Animals.includes(name)){

  const colors={
   Wolf:"#8f9eae",
   Bear:"#a57450",
   Boar:"#a17a65",
   Tiger:"#f6a23d",
   Rabbit:"#f1e5ed",
   Rhino:"#9fabb4"
  };

  const col=colors[name];

  /* Tail. */

  curve(c,-8,2,-20,0,-17,-7+step*2,col,5);

  if(name==="Rabbit"){

   oval(c,-5,-16,3.4,10,col);
   oval(c,3,-17,3.5,10,col);

   oval(c,-5,-16,1.4,7,"#f1a6b4",null);
   oval(c,3,-17,1.4,7,"#f1a6b4",null);

  }else if(name==="Bear"){

   oval(c,-7,-10,5,5,col);
   oval(c,6,-10,5,5,col);

   dot(c,-7,-10,2.5,"#d6a47d");
   dot(c,6,-10,2.5,"#d6a47d");

  }else{

   poly(c,[-11,-4,-10,-16,-3,-9],col);
   poly(c,[1,-8,8,-16,10,-4],col);
  }

  oval(c,-1,1,13,10,col);

  oval(c,6,-3,10,9,col);

  if(name==="Tiger"){

   line(c,-8,-7,-5,-2,INK,2);
   line(c,-2,-9,0,-4,INK,2);
   line(c,-9,1,-5,3,INK,2);

  }

  oval(c,12,1+swing*2,6,4.5,
   name==="Boar"?"#eea5a1":"#f4dfbd");

  dot(c,16,-.5+swing*2,2,INK);

  eyes(c,7,-5,name!=="Rabbit");

  if(name==="Boar"){
   poly(c,[12,4,17,5,19,-2,15,2],
    "#fff7df");
  }

  if(name==="Rhino"){
   poly(c,[13,-2,19,-13,20,-1],
    "#fff3ce");
  }

  if(name==="Wolf"){
   poly(c,[10,4,13,9,15,4],"white");
  }

  line(c,-3,5,6,7,teamColor,4);

 }else if(name==="Wizard"){

  oval(c,0,-1,12,12,"#8464c9");

  oval(c,3,-3,9,8,"#f3ce9d");

  poly(c,[-7,1,1,4,9,0,3,14,-4,8],
   "#ecedf5");

  poly(c,[
   -14,-7,-7,-12,1,-26,
   5,-19,9,-10,15,-7
  ],"#654aa9");

  line(c,-11,-8,12,-8,teamColor,3);

  dot(c,1,-17,2,"#ffd94f");

  eyes(c,4,-3);

  line(c,14,11,17,-16,"#8c5839",3);

  dot(c,17,-17,6+swing*3,"#a9edff80");

  dot(c,17,-17,3.5,"#64ddff",INK);

  dot(c,16,-18,1.2,"white");

 }else if(name==="Dragon"){

  /* Animated wings. */

  const flap=Math.sin(t*8)*5;

  poly(c,[
   -4,0,-18,-16+flap,
   -22,-5+flap,-16,-5+flap,
   -15,4,-7,5
  ],"#8b4ca6");

  poly(c,[
   -10,5,-22,6,-26,1,-24,10,-9,10
  ],"#65ae68");

  oval(c,-2,1,13,10,"#66b86e");

  oval(c,1,4,7,6,"#f2d786");

  oval(c,8,-7,10,8,"#66b86e");

  poly(c,[2,-12,0,-21,7,-14],"#ffdf83");

  poly(c,[9,-14,12,-21,14,-12],"#ffdf83");

  oval(c,16,-4,7,4,"#86c97a");

  eyes(c,9,-9,true);

  dot(c,20,-5,1,INK);

  if(swing>.25){

   poly(c,[21,-5,29,-10,27,-6,37,-5,
    28,-1,29,2],"#ff8d31","#e45337");
  }

  line(c,0,1,8,3,teamColor,3);

 }else if(name==="Ghost"){

  c.translate(0,Math.sin(t*4)*2);

  c.beginPath();
  c.moveTo(-12,9);
  c.lineTo(-12,-3);
  c.bezierCurveTo(-12,-20,12,-20,12,-3);
  c.lineTo(12,9);
  c.lineTo(6,6);
  c.lineTo(1,11);
  c.lineTo(-5,6);
  c.closePath();

  c.fillStyle="#e8e7ff";
  c.fill();
  c.strokeStyle=INK;
  c.lineWidth=2;
  c.stroke();

  eyes(c,3,-4);

  oval(c,5,2,2,2.5,INK);

  line(c,-10,4,-3,6,teamColor,3);

 }else if(name==="Slime"){

  const squash=1+Math.sin(t*5)*.09;

  c.scale(1/squash,squash);

  oval(c,0,2,13,10,
   team===0?"#f68bb0":"#7ccced");

  oval(c,-5,-3,3,1.5,"#ffffffac",null);

  eyes(c,3,0);

  curve(c,1,5,4,8,7,5,INK,1.5);

 }else if(name==="Golem"){

  poly(c,[
   -12,-10,-7,-15,8,-14,
   13,-7,11,9,3,12,-10,9
  ],"#9e9ba3");

  poly(c,[-12,-4,-19,-3,-18,8,-11,8],
   "#83818d");

  poly(c,[9,-4,16,-3,18+swing*4,7,10,8],
   "#83818d");

  line(c,-5,-4,0,-3,teamColor,3);
  line(c,4,-3,9,-5,teamColor,3);

  line(c,2,2,6,2,INK,2);

  line(c,-6,-13,-3,-8,"#6c6973",1.5);

 }else if(name==="Demon"){

  poly(c,[-11,-6,-14,-20,-4,-12],
   "#e6c5a0");

  poly(c,[4,-12,12,-20,10,-6],
   "#e6c5a0");

  oval(c,0,-1,12,12,"#a75170");

  eyes(c,4,-4,true);

  poly(c,[1,3,4,8,6,3],"white");

  line(c,14,12,14,-16,teamColor,3);

  line(c,9,-13,14,-8,INK,2);
  line(c,19,-13,14,-8,INK,2);
 }

 /* Team badge. */

 oval(c,-8,7,3.6,3.6,teamColor,"white",1.2);

 c.restore();
}

/* Terrain artwork. */

function terrainArt(c,name,x,y,s=1,t=0){

 c.save();
 c.translate(x,y);
 c.scale(s,s);

 if(name==="Water" || name==="Spring"){

  const color=name==="Water"?"#6cc7f1":"#70d5a0";

  oval(c,0,4,17,10,color);

  curve(c,-12,1,-7,-3,-2,1,"white",1.6);
  curve(c,1,6,7,2,12,5,"white",1.6);

  if(name==="Spring"){
   line(c,0,-12,0,2,"#238857",4);
   line(c,-7,-5,7,-5,"#238857",4);
  }

 }else if(name==="Ice"){

  poly(c,[-13,-7,0,-14,13,-7,0,0],
   "#daefff");

  poly(c,[-13,-7,0,0,0,14,-13,7],
   "#8ac8ea");

  poly(c,[0,0,13,-7,13,7,0,14],
   "#b8e5f7");

  line(c,-7,-7,1,-11,"white",2);

 }else if(name==="Lava"){

  poly(c,[-15,-4,-10,11,10,11,15,-4],
   "#654c51");

  oval(c,0,-4,15,7,"#ef7130");

  oval(c,0,-4,9,4,"#ffcc3c",null);

  line(c,1,1,-2,6,"#ffb23d",2);
  line(c,-2,6,3,10,"#ffb23d",2);

  dot(c,5,-10+Math.sin(t*4)*2,2,"#ff9b2b");

 }else if(name==="Mine"){

  oval(c,0,4,16,9,"#6d7755");
  oval(c,0,0,15,7,"#9aa274");
  oval(c,0,-3,6,4,"#484e38");

  dot(c,0,-4,2.5,
   Math.sin(t*5)>0?"#ff4a48":"#b32d35");

 }else if(name==="Tree"){

  poly(c,[-4,14,-3,-2,3,-2,5,14],
   "#94633b");

  oval(c,-7,-6,10,9,"#6db366");
  oval(c,7,-6,10,9,"#77bc69");
  oval(c,0,-13,11,10,"#8dca6d");

  curve(c,-5,-15,-3,-19,2,-18,
   "#c6eb96",2);
 }

 c.restore();
}

/* Responsive setup. */

