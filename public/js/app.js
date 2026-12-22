/* Navigation + anonymous, privacy-friendly stats client. No secrets live here. */
(function(){
"use strict";
var api=new URL("../api/",document.currentScript.src).href;
function sid(){try{var s=sessionStorage.getItem("sid");if(!s){s=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+Date.now());sessionStorage.setItem("sid",s)}return s}catch(e){return "anon-"+Date.now()}}
window.trackEvent=function(type,game,extra){try{fetch(api+"track",{method:"POST",headers:{"content-type":"application/json"},keepalive:true,body:JSON.stringify(Object.assign({type:type,game:game,session:sid()},extra||{}))}).catch(function(){})}catch(e){}};
window.trackPlay=function(g){trackEvent("play",g)};
window.getStats=function(){return fetch(api+"stats").then(function(r){if(!r.ok)throw 0;return r.json()})};
window.playerName=function(){try{return (localStorage.getItem("player-name")||"").slice(0,16)}catch(e){return ""}};
window.bindName=function(id){var i=document.getElementById(id);if(!i)return;i.value=playerName();i.maxLength=16;i.oninput=function(){try{localStorage.setItem("player-name",i.value.replace(/[<>]/g,"").trim().slice(0,16))}catch(e){}}};
try{if(!sessionStorage.getItem("visited")){sessionStorage.setItem("visited","1");trackEvent("visit")}}catch(e){}
document.addEventListener("DOMContentLoaded",function(){
 var b=document.getElementById("menu"),n=document.getElementById("nav");
 if(b&&n){b.onclick=function(){var o=n.classList.toggle("open");b.setAttribute("aria-expanded",o)}}
});
})();
