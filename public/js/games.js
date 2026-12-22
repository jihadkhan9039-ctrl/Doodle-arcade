(function(){
"use strict";
var base=new URL("../",document.currentScript.src);
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var card=function(g){return '<a class="card" href="'+new URL(g.url,base).href+'"><span class="ico">'+g.icon+'</span><h3>'+esc(g.title)+'</h3><p>'+esc(g.desc)+'</p><span class="pill">'+esc(g.tag)+'</span></a>'};
fetch(new URL("data/games.json",base)).then(function(r){return r.json()}).then(function(games){
 document.querySelectorAll("[data-games]").forEach(function(el){
  var m=el.dataset.games;
  if(m==="all")el.innerHTML=games.map(card).join("");
  else if(m==="featured")el.innerHTML=games.filter(function(g){return g.featured}).map(card).join("");
  else if(m==="recent")el.innerHTML=games.slice().sort(function(a,b){return b.added.localeCompare(a.added)}).slice(0,3).map(card).join("");
  else if(m==="popular"){
   getStats().then(function(s){var order=s.games.map(function(x){return x.game});
    var list=games.filter(function(g){return order.indexOf(g.slug)>-1}).sort(function(a,b){return order.indexOf(a.slug)-order.indexOf(b.slug)}).slice(0,3);
    el.innerHTML=list.length?list.map(card).join(""):'<p class="note">No plays recorded yet. Be the first!</p>'
   }).catch(function(){el.innerHTML='<p class="note">Popular games will appear once the global statistics backend is connected.</p>'})}
 });
 var cs=document.getElementById("counters");
 if(cs)getStats().then(function(s){document.getElementById("c-v").textContent=s.visitors.toLocaleString();document.getElementById("c-p").textContent=s.plays.toLocaleString()}).catch(function(){cs.insertAdjacentHTML("beforeend",'<p class="note">Global counters unavailable: backend not connected.</p>')});
});
})();
