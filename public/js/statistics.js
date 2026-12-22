(function(){
"use strict";
var el=document.getElementById("stats"),base=new URL("../",document.currentScript.src);
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
Promise.all([getStats(),fetch(new URL("data/games.json",base)).then(function(r){return r.json()})]).then(function(a){
 var s=a[0],t={};a[1].forEach(function(g){t[g.slug]=g.title});
 var nm=function(x){return esc(t[x]||x)},top=s.games[0];
 var st=function(v,l){return '<div class="stat"><b>'+v+'</b><small>'+l+'</small></div>'};
 el.innerHTML='<div class="counters">'+st(s.visitors.toLocaleString(),"Total visitors")+st(s.plays.toLocaleString(),"Total games played")+st(top?nm(top.game):"—","Most played game")+st(s.today.visitors+" / "+s.today.plays,"Today (visitors / plays)")+st(s.month.visitors+" / "+s.month.plays,"This month (visitors / plays)")+st(s.captcha.completed,"CAPTCHA game completions")+'</div>'+
 '<h2 style="margin-top:34px">Plays per game</h2><table>'+(s.games.map(function(g){return '<tr><td>'+nm(g.game)+'</td><td>'+g.plays+'</td></tr>'}).join("")||'<tr><td>No plays yet</td></tr>')+'</table>'+
 '<h2 style="margin-top:34px">Recently played</h2><table>'+(s.recent.map(function(g){return '<tr><td>'+nm(g.game)+'</td><td>'+esc(g.at)+' UTC</td></tr>'}).join("")||'<tr><td>Nothing yet</td></tr>')+'</table>'+
 '<p class="note" style="margin-top:20px">Global statistics, stored in Cloudflare D1. Visitors are counted once per day per anonymous, salted hash; no IP addresses are stored.</p>'
}).catch(function(){el.innerHTML='<p class="note">Global statistics are unavailable: the Cloudflare D1 backend is not connected or not reachable. No numbers are shown rather than invented ones. See README.md → “Set up D1”.</p>'});
})();
