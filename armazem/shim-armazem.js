/* Armazém Alameda — ligação ao Firebase (substitui o armazenamento do Claude).
   Mesmo projeto e mesmas contas da gestão; os dados do armazém ficam nas coleções arm_*. */
(function(){
"use strict";
var PRE="arm_";
function cfg(){ return (window.ALAMEDA_FIREBASE&&window.ALAMEDA_FIREBASE.apiKey)?window.ALAMEDA_FIREBASE:null; }
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var css=document.createElement("style");
css.textContent="#fb_gate{position:fixed;inset:0;z-index:9999;background:var(--bg,#fff);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:48px 16px}"+
"#fb_gate[hidden]{display:none}#fb_gate .box{background:var(--bg,#fff);border:1px solid var(--line,#e6dfe1);border-radius:14px;max-width:420px;width:100%;padding:28px 24px;font-family:Inter,system-ui,sans-serif;color:var(--ink,#1d1418)}"+
"#fb_gate h1{font:700 28px 'Barlow Semi Condensed',system-ui,sans-serif;margin:0 0 6px}#fb_gate p{margin:8px 0;color:var(--mut,#6c6266);font-size:14px;line-height:1.45}"+
"#fb_gate input{width:100%;box-sizing:border-box;margin:6px 0;padding:11px 12px;border:1px solid var(--line,#e6dfe1);border-radius:8px;font:inherit;font-size:16px;background:var(--bg,#fff);color:inherit}"+
"#fb_gate button,#fb_gate a.bt{display:block;text-align:center;text-decoration:none;box-sizing:border-box;width:100%;margin:6px 0;padding:12px;border-radius:8px;border:1px solid var(--line,#e6dfe1);background:var(--card,#faf7f7);font:inherit;font-weight:600;cursor:pointer;color:inherit}"+
"#fb_gate .pri{background:var(--wine,#7a1f33)!important;border-color:var(--wine,#7a1f33)!important;color:#fff!important}#fb_gate .err{color:#a3261f;font-size:13px;min-height:1em}#fb_gate .sep{text-align:center;color:var(--mut,#6c6266);font-size:12px;margin:10px 0}"+
"#fb_gate img.lg{height:60px;display:block;margin:0 0 14px}"+
"#fb_bar{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;font:13px Inter,system-ui,sans-serif;color:var(--mut,#6c6266);padding:24px 16px 96px;border-top:1px solid var(--line,#e6dfe1);margin-top:24px}#fb_bar button{font:inherit;border:1px solid var(--line,#e6dfe1);background:var(--bg,#fff);border-radius:999px;padding:5px 14px;cursor:pointer;color:inherit}"+
"#fb_off{position:fixed;left:50%;top:10px;transform:translateX(-50%);background:#3e5b4a;color:#fff;padding:8px 14px;border-radius:999px;font:13px Inter,system-ui,sans-serif;z-index:9998;max-width:calc(100% - 32px);text-align:center}";
document.head.appendChild(css);
var gateEl=null;
function gate(html){ if(!gateEl){gateEl=document.createElement("div"); gateEl.id="fb_gate"; (document.body||document.documentElement).appendChild(gateEl);}
  var logo=document.querySelector("img.logo"); gateEl.innerHTML='<div class="box">'+(logo?'<img class="lg" alt="Quinta da Alameda" src="'+logo.getAttribute("src")+'">':"")+html+'</div>'; gateEl.hidden=false; return gateEl;}
function onReady(fn){ if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",fn); else fn(); }
var C=cfg();
if(!C){ window.claude={use:function(){return Promise.resolve(null);}}; return; }
firebase.initializeApp(C);
var auth=firebase.auth(), fs=firebase.firestore();
if(C.emulator){ auth.useEmulator("http://127.0.0.1:9099"); }
try{fs.settings({ignoreUndefinedProperties:true,merge:true});}catch(e){}
if(C.emulator){ try{fs.useEmulator("127.0.0.1",8080);}catch(e){} }
if(!C.emulator){ try{fs.enablePersistence({synchronizeTabs:true}).catch(function(){});}catch(e){} }
var resolveCtx; var ctxP=new Promise(function(r){resolveCtx=r;});
var DB={collection:function(c){return fs.collection(PRE+c);}};
var DL={save:function(o){ return new Promise(function(res){ var b=o.data instanceof Blob?o.data:new Blob([o.data],{type:o.mimeType||"application/octet-stream"});
  var u=URL.createObjectURL(b), a=document.createElement("a"); a.href=u; a.download=o.filename||"ficheiro"; document.body.appendChild(a); a.click(); setTimeout(function(){URL.revokeObjectURL(u); a.remove();},4000); res(); }); }};
window.claude={use:function(k){return ctxP.then(function(ctx){ if(k==="db") return DB; if(k==="user") return ctx.user; if(k==="downloads") return DL; return null; });}};
window.ALAMEDA_FB={auth:auth,db:fs};

function loginScreen(msg){
  var g=gate('<h1>Armazém</h1><p>Entra com a tua conta para registar e ver o armazém.</p><div class="err" id="fb_err">'+esc(msg||"")+'</div>'+
   '<button class="pri" id="fb_g">Entrar com Google</button><div class="sep">ou com email</div>'+
   '<input type="email" id="fb_em" placeholder="Email" autocomplete="username"><input type="password" id="fb_pw" placeholder="Palavra-passe" autocomplete="current-password">'+
   '<button id="fb_in">Entrar</button><button id="fb_new">Criar conta com este email</button><button id="fb_rst" style="border:0;background:none;font-weight:400;text-decoration:underline">Esqueci-me da palavra-passe</button>');
  var E=function(t){g.querySelector("#fb_err").textContent=t;}, em=function(){return g.querySelector("#fb_em").value.trim();}, pw=function(){return g.querySelector("#fb_pw").value;};
  var tr=function(e){var c=(e&&e.code)||""; return /wrong-password|invalid-credential|invalid-login/.test(c)?"Email ou palavra-passe errados.":/user-not-found/.test(c)?"Não há conta com este email. Usa \"Criar conta\".":/email-already/.test(c)?"Já existe conta com este email. Usa \"Entrar\".":/weak-password/.test(c)?"A palavra-passe tem de ter pelo menos 6 caracteres.":/invalid-email/.test(c)?"O email não é válido.":/popup-closed|cancelled-popup/.test(c)?"":/unauthorized-domain/.test(c)?"Este endereço ainda não está autorizado no Firebase.":"Não foi possível entrar ("+c+").";};
  g.querySelector("#fb_g").onclick=function(){ var p=new firebase.auth.GoogleAuthProvider(); auth.signInWithPopup(p).catch(function(e){ if(/popup-blocked|operation-not-supported/.test(e.code||"")) auth.signInWithRedirect(p); else E(tr(e)); }); };
  g.querySelector("#fb_in").onclick=function(){ auth.signInWithEmailAndPassword(em(),pw()).catch(function(e){E(tr(e));}); };
  g.querySelector("#fb_new").onclick=function(){ var n=prompt("O teu nome (nome e apelido):",""); if(n===null) return; auth.createUserWithEmailAndPassword(em(),pw()).then(function(r){ return r.user.updateProfile({displayName:n.trim()}).then(function(){location.reload();}); }).catch(function(e){E(tr(e));}); };
  g.querySelector("#fb_rst").onclick=function(){ if(!em()){E("Escreve primeiro o email."); return;} auth.sendPasswordResetEmail(em()).then(function(){E("Enviámos um email para mudares a palavra-passe.");}).catch(function(e){E(tr(e));}); };
}
function bar(u){ if(document.getElementById("fb_bar")) return; var b=document.createElement("div"); b.id="fb_bar";
  b.innerHTML='<span>'+esc(u.displayName||u.email||"")+'</span><button type="button" id="fb_out">Sair</button>';
  var m=document.querySelector("main"); if(m&&m.parentNode) m.parentNode.insertBefore(b,m.nextSibling); else document.body.appendChild(b);
  b.querySelector("#fb_out").onclick=function(){auth.signOut().then(function(){location.reload();});};}
function online(){ var o=document.getElementById("fb_off"); if(navigator.onLine){ if(o) o.remove(); } else if(!o){ o=document.createElement("div"); o.id="fb_off"; o.textContent="Sem rede: o que registares fica guardado e é enviado quando a rede voltar."; document.body.appendChild(o);} }
window.addEventListener("online",online); window.addEventListener("offline",online);

var started=false;
auth.onAuthStateChanged(function(u){ onReady(function(){ go(u); }); });
function nome(u){ return u.displayName||u.email||""; }
function go(u){
  if(!u){ if(started){location.reload(); return;} loginScreen(); return; }
  if(started) return;
  gate('<h1>Armazém</h1><p>A verificar o acesso…</p>');
  fs.collection("perfis").doc(u.uid).set({nome:nome(u),email:u.email||"",ultimoAcesso:new Date().toISOString()},{merge:true}).catch(function(){});
  var first=true;
  fs.doc(PRE+"acesso/gestores").onSnapshot(function(d){
    var A=d.exists?d.data():null, ok=!!(A&&((A.ids||{})[u.uid]||(A.perms||{})[u.uid]));
    if(started){ if(!ok) location.reload(); return; }
    if(ok){ if(first) return entrar(u); location.reload(); return; }
    first=false;
    if(!A) return semDados(u);
    semAcesso(u);
  },function(e){ gate('<h1>Armazém</h1><div class="err">Não foi possível ler as permissões ('+esc(e.code||e.message)+'). Confirma que as regras do Firestore foram publicadas.</div><button id="fb_out2">Sair</button>').querySelector("#fb_out2").onclick=function(){auth.signOut();}; });
}
function semDados(u){
  fs.doc("config/utilizadores").get().then(function(d){ var m=d.exists&&(d.data().membros||{})[u.uid]; return m&&m.papel; },function(){return "";}).then(function(p){
    var adm=p==="Administrador";
    var g=gate('<h1>Armazém ainda vazio</h1><p>'+(adm?'Ainda não importaste os dados do armazém. Carrega em Importar e escolhe o ficheiro que o Claude te enviou. Ficas administrador do armazém.':'O armazém ainda não foi preparado. Pede ao Luis para importar os dados.')+'</p>'+(adm?'<a class="bt pri" href="importar.html">Importar os dados</a>':'')+'<button id="fb_out2">Sair</button>');
    g.querySelector("#fb_out2").onclick=function(){auth.signOut();};
  });
}
function semAcesso(u){
  fs.collection(PRE+"pessoas").doc(u.uid).set({nome:nome(u),email:u.email||"",visto:new Date().toISOString().slice(0,10)},{merge:true}).catch(function(){});
  var g=gate('<h1>Quase lá</h1><p>Entraste como <b>'+esc(nome(u))+'</b>'+(u.email&&u.displayName?' ('+esc(u.email)+')':'')+'.</p><p>O Luis tem de te dar acesso. Se ele já te pôs na lista com este nome, o acesso chega sozinho da próxima vez que ele abrir o armazém. Esta página abre logo que o acesso chegar.</p><button id="fb_out2">Sair e entrar com outra conta</button>');
  g.querySelector("#fb_out2").onclick=function(){auth.signOut();};
}
function entrar(u){
  started=true; if(gateEl) gateEl.hidden=true; online();
  onReady(function(){ bar(u); });
  var cache={};
  function nm1(i){ if(cache[i]) return Promise.resolve(cache[i]);
    var tryDoc=function(path){ return fs.doc(path).get().then(function(d){ var x=d.exists?d.data():null; return x&&(x.nome||x.email)||""; },function(){return "";}); };
    return tryDoc("perfis/"+i).then(function(n){ return n||tryDoc(PRE+"pessoas/"+i); }).then(function(n){ return n||tryDoc(PRE+"nomes/"+i); }).then(function(n){ if(n) cache[i]=n; return n; }); }
  var user={
    me:function(){return Promise.resolve({id:u.uid,name:nome(u)});},
    id:function(){return Promise.resolve(u.uid);},
    profiles:function(ids){ return Promise.all(ids.map(function(i){return nm1(i).then(function(n){return [i,n];});})).then(function(a){var o={}; a.forEach(function(x){ if(x[1]) o[x[0]]={name:x[1]}; }); return o;}); }
  };
  resolveCtx({user:user});
}
})();
