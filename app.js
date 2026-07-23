
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const KEY="rota-gourmet-recife-v2";let state=JSON.parse(localStorage.getItem(KEY)||'{"done":{},"notes":{}}');let sort="rank";let installPrompt;
const money=n=>n.toLocaleString("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0});
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function toast(t){const el=$("#toast");el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),1800)}
function save(){localStorage.setItem(KEY,JSON.stringify(state));stats()}
function stats(){const n=RESTAURANTS.filter(r=>state.done[r.id]).length,p=Math.round(n/RESTAURANTS.length*100);$("#done").textContent=n;$("#left").textContent=RESTAURANTS.length-n;$("#pct").textContent=p+"%";$("#bar").style.width=p+"%"}
function options(){[["#style","style"],["#bairro","bairro"]].forEach(([sel,key])=>[...new Set(RESTAURANTS.map(r=>r[key]))].sort().forEach(v=>$(sel).insertAdjacentHTML("beforeend",`<option>${v}</option>`)))}
function list(){
 const q=norm($("#q").value),sty=$("#style").value,b=$("#bairro").value,status=$("#status").value,price=$("#price").value;
 let a=RESTAURANTS.filter(r=>(!q||norm(`${r.name} ${r.bairro} ${r.cuisine} ${r.address}`).includes(q))&&(!sty||r.style===sty)&&(!b||r.bairro===b)&&(!status||(status==="done"?state.done[r.id]:!state.done[r.id]))&&(!price||(price==="700"?r.pmax>=700:r.pmax<=+price)));
 if(sort==="name")a.sort((x,y)=>x.name.localeCompare(y.name,"pt-BR"));if(sort==="price")a.sort((x,y)=>x.pmin-y.pmin);return a
}
function render(){const a=list();$("#count").textContent=`${a.length} restaurante${a.length!==1?"s":""}`;$("#grid").innerHTML=a.length?a.map(r=>`<article class="card ${state.done[r.id]?"done":""}" data-id="${r.id}"><input class="check" type="checkbox" ${state.done[r.id]?"checked":""} aria-label="Marcar ${r.name}"><div><div class="number">ROTA ${String(r.id).padStart(3,"0")}</div><h3>${r.name}</h3><div class="tags"><span class="tag">${r.cuisine}</span><span class="tag">${r.bairro}</span><span class="tag">${r.style}</span></div><div class="price"><div><small>Estimativa para 2 pessoas</small><strong>${money(r.pmin)}–${money(r.pmax)}</strong></div><a class="map" target="_blank" rel="noopener" href="${r.maps}">Ver no mapa ↗</a></div><details class="note"><summary>Endereço e anotações</summary><small>${r.address}</small><textarea maxlength="300" placeholder="Data, prato favorito, nota…">${state.notes[r.id]||""}</textarea></details></div></article>`).join(""):'<div class="empty">Nenhum restaurante encontrado.</div>';
 $$(".card").forEach(c=>{const id=+c.dataset.id;c.querySelector(".check").onchange=e=>{state.done[id]=e.target.checked;save();render()};c.querySelector("textarea").oninput=e=>{state.notes[id]=e.target.value;save()}})}
["q","style","bairro","status","price"].forEach(id=>$("#"+id).oninput=render);
$("#az").onclick=()=>{sort="name";render()};$("#cheap").onclick=()=>{sort="price";render()};$("#print").onclick=()=>print();
$("#reset").onclick=()=>{if(confirm("Apagar todo o progresso e as anotações?")){state={done:{},notes:{}};save();render();toast("Progresso apagado")}};
$("#export").onclick=()=>{const b=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="rota-gourmet-progresso.json";a.click();URL.revokeObjectURL(a.href)};
$("#import").onclick=()=>$("#file").click();$("#file").onchange=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader;rd.onload=()=>{try{const x=JSON.parse(rd.result);if(!x.done||!x.notes)throw 0;state=x;save();render();toast("Progresso importado")}catch{alert("Arquivo inválido.")}};rd.readAsText(f)};
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("#install").hidden=false});
$("#install").onclick=async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null}else alert("No iPhone, toque em Compartilhar e depois em “Adicionar à Tela de Início”.")};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js"));
options();stats();render();
