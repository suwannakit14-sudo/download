const DATA_URL = "data/apps.json";
const STORAGE_KEY = "zenya_download_custom_apps_v1";
const FAVORITES_KEY = "zenya_download_favorites_v1";
let apps = [], platform = "all", category = "all", favoritesOnly = false;
const $ = (id) => document.getElementById(id);
const safe = (v="") => String(v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const getFavorites = () => { try{return JSON.parse(localStorage.getItem(FAVORITES_KEY)||"[]")}catch{return []} };
const setFavorites = v => localStorage.setItem(FAVORITES_KEY,JSON.stringify(v));
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2500)}
async function loadApps(){
  try{
    const res=await fetch(DATA_URL);
    if(!res.ok) throw new Error("โหลดข้อมูลไม่สำเร็จ");
    const base=await res.json();
    let custom=[];try{custom=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]")}catch{}
    const ids=new Set(custom.map(x=>x.id));apps=[...base.filter(x=>!ids.has(x.id)),...custom];
  }catch(e){console.error(e);apps=[];toast("ไม่สามารถโหลดข้อมูลได้ กรุณาเปิดผ่าน GitHub Pages หรือ Local Server")}
  render();
}
function filteredApps(){
 let list=apps.filter(a=>(platform==="all"||a.platform===platform)&&(category==="all"||a.category===category)&&(!favoritesOnly||getFavorites().includes(a.id)));
 const q=$("searchInput").value.trim().toLowerCase();
 if(q)list=list.filter(a=>[a.name,a.description,a.category,a.platform].join(" ").toLowerCase().includes(q));
 const sort=$("sortSelect").value;
 if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name));
 else if(sort==="newest")list.sort((a,b)=>(b.updated||"").localeCompare(a.updated||""));
 else list.sort((a,b)=>Number(b.featured)-Number(a.featured));
 return list;
}
function cover(a){return a.image?`<img src="${safe(a.image)}" alt="${safe(a.name)}" loading="lazy" onerror="this.remove()">`:`<span class="cover-placeholder">${safe((a.name||"Z").trim().charAt(0).toUpperCase())}</span>`}
function render(){
 const list=filteredApps();$("totalCount").textContent=apps.length;$("resultCount").textContent=`${list.length} รายการ`;
 $("catalogTitle").textContent=favoritesOnly?"รายการโปรด":"รายการดาวน์โหลด";
 $("appGrid").innerHTML=list.map(a=>`<article class="app-card" data-id="${safe(a.id)}" tabindex="0" role="button" aria-label="ดูรายละเอียด ${safe(a.name)}"><div class="app-cover">${cover(a)}<span class="platform-badge">${safe(a.platform)}</span><button class="favorite-button ${getFavorites().includes(a.id)?"saved":""}" data-fav="${safe(a.id)}" aria-label="เพิ่มรายการโปรด">${getFavorites().includes(a.id)?"♥":"♡"}</button></div><div class="app-info"><div class="app-meta"><span>${safe(a.category)}</span><span>v${safe(a.version||"—")}</span></div><h3>${safe(a.name)}</h3><p>${safe(a.description||"ไม่มีคำอธิบาย")}</p><div class="card-bottom"><small>${safe(a.size||"ไม่ระบุขนาด")}</small><b>ดูรายละเอียด ↗</b></div></div></article>`).join("");
 $("emptyState").classList.toggle("hidden",list.length!==0);
 document.querySelectorAll(".app-card").forEach(el=>{el.addEventListener("click",e=>{if(e.target.closest("[data-fav]"))return;openDetail(el.dataset.id)});el.addEventListener("keydown",e=>{if(e.key==="Enter")openDetail(el.dataset.id)})});
 document.querySelectorAll("[data-fav]").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();toggleFavorite(b.dataset.fav)}));
 renderAdminList();
}
function toggleFavorite(id){let f=getFavorites();f=f.includes(id)?f.filter(x=>x!==id):[...f,id];setFavorites(f);render();toast(f.includes(id)?"เพิ่มในรายการโปรดแล้ว":"นำออกจากรายการโปรดแล้ว")}
function openDetail(id){
 const a=apps.find(x=>x.id===id);if(!a)return;
 $("detailContent").innerHTML=`<div class="detail-hero">${a.image?`<img src="${safe(a.image)}" alt="${safe(a.name)}" onerror="this.remove()">`:`<span>${safe(a.name.charAt(0).toUpperCase())}</span>`}</div><div class="detail-title-row"><div><div class="eyebrow">${safe(a.platform)} / ${safe(a.category)}</div><h2 id="detailTitle">${safe(a.name)}</h2></div><button class="favorite-button ${getFavorites().includes(a.id)?"saved":""}" id="detailFav">${getFavorites().includes(a.id)?"♥":"♡"}</button></div><p class="detail-description">${safe(a.description||"ไม่มีคำอธิบาย")}</p><div class="detail-facts"><div><small>VERSION</small><b>${safe(a.version||"—")}</b></div><div><small>FILE SIZE</small><b>${safe(a.size||"ไม่ระบุ")}</b></div><div><small>PLATFORM</small><b>${safe(a.platform)}</b></div></div><div class="detail-actions"><a class="button primary" href="${safe(a.url)}" target="_blank" rel="noopener noreferrer">ไปยังหน้าดาวน์โหลด ↗</a><button class="button ghost" id="copyLink">คัดลอกลิงก์</button></div><p class="source-note">ลิงก์นี้นำคุณไปยังแหล่งดาวน์โหลดที่ผู้ดูแลรายการระบุ โปรดตรวจสอบผู้เผยแพร่และเงื่อนไขการใช้งานก่อนดาวน์โหลด</p>`;
 $("detailModal").classList.remove("hidden");
 $("detailFav").onclick=()=>{toggleFavorite(id);openDetail(id)};
 $("copyLink").onclick=async()=>{try{await navigator.clipboard.writeText(a.url);toast("คัดลอกลิงก์แล้ว")}catch{toast("ไม่สามารถคัดลอกได้บนเบราว์เซอร์นี้")}};
}
function closeModal(which){$(which==="detail"?"detailModal":"adminModal").classList.add("hidden")}
document.querySelectorAll("[data-close]").forEach(x=>x.addEventListener("click",()=>closeModal(x.dataset.close)));
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal("detail");closeModal("admin")}if(e.key==="/"&&!["INPUT","TEXTAREA"].includes(document.activeElement.tagName)){e.preventDefault();$("searchInput").focus()}});
$("searchInput").addEventListener("input",render);$("sortSelect").addEventListener("change",render);
document.querySelectorAll("[data-platform]").forEach(b=>b.addEventListener("click",()=>{platform=b.dataset.platform;document.querySelectorAll("[data-platform]").forEach(x=>x.classList.toggle("active",x===b));render()}));
document.querySelectorAll("[data-category]").forEach(b=>b.addEventListener("click",()=>{category=b.dataset.category;document.querySelectorAll("[data-category]").forEach(x=>x.classList.toggle("selected",x===b));render()}));
$("resetFilters").onclick=()=>{$("searchInput").value="";platform="all";category="all";favoritesOnly=false;document.querySelectorAll("[data-platform]").forEach(x=>x.classList.toggle("active",x.dataset.platform==="all"));document.querySelectorAll("[data-category]").forEach(x=>x.classList.toggle("selected",x.dataset.category==="all"));render()};
$("favoritesToggle").onclick=()=>{favoritesOnly=!favoritesOnly;$("favoritesToggle").textContent=favoritesOnly?"♥":"♡";render();document.querySelector("#catalog").scrollIntoView({behavior:"smooth"})};
$("adminOpen").onclick=()=>$("adminModal").classList.remove("hidden");
$("menuToggle").onclick=()=>document.querySelector(".desktop-nav").classList.toggle("mobile-open");
function customApps(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]")}catch{return []}}
function saveCustom(list){localStorage.setItem(STORAGE_KEY,JSON.stringify(list))}
function clearForm(){$("appForm").reset();$("editId").value="";$("appPlatform").value="Android";$("appCategory").value="แอป"}
$("cancelEdit").onclick=clearForm;
$("appForm").onsubmit=e=>{
 e.preventDefault();const id=$("editId").value||"custom-"+Date.now();
 const item={id,name:$("appName").value.trim(),platform:$("appPlatform").value,category:$("appCategory").value,version:$("appVersion").value.trim(),size:$("appSize").value.trim(),description:$("appDescription").value.trim(),image:$("appImage").value.trim(),url:$("appUrl").value.trim(),featured:$("appFeatured").checked,updated:new Date().toISOString().slice(0,10)};
 if(!/^https:\/\//i.test(item.url)){toast("กรุณาใช้ลิงก์ HTTPS");return}
 if(item.image&&!/^https:\/\//i.test(item.image)){toast("URL รูปภาพต้องเป็น HTTPS");return}
 let list=customApps();const idx=list.findIndex(x=>x.id===id);if(idx>=0)list[idx]=item;else list.push(item);saveCustom(list);
 apps=apps.filter(x=>x.id!==id);apps.push(item);clearForm();render();toast("บันทึกรายการแล้ว");
};
function renderAdminList(){
 if(!$("adminList"))return;
 $("adminList").innerHTML=customApps().map(a=>`<div class="admin-row"><span>${safe(a.name)}<br><small>${safe(a.platform)} · ${safe(a.category)}</small></span><button data-edit="${safe(a.id)}">แก้ไข</button><button data-delete="${safe(a.id)}">ลบ</button></div>`).join("")||'<p class="tiny-note">ยังไม่มีรายการที่เพิ่มเอง</p>';
 document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>{const a=customApps().find(x=>x.id===b.dataset.edit);if(!a)return;$("editId").value=a.id;$("appName").value=a.name;$("appPlatform").value=a.platform;$("appCategory").value=a.category;$("appVersion").value=a.version||"";$("appSize").value=a.size||"";$("appDescription").value=a.description||"";$("appImage").value=a.image||"";$("appUrl").value=a.url;$("appFeatured").checked=!!a.featured;$("appName").focus()});
 document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{if(!confirm("ลบรายการนี้ใช่หรือไม่?"))return;const id=b.dataset.delete;saveCustom(customApps().filter(x=>x.id!==id));apps=apps.filter(x=>x.id!==id);render();toast("ลบรายการแล้ว")});
}
$("exportJson").onclick=()=>{const data=[...apps].sort((a,b)=>a.name.localeCompare(b.name));const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="apps.json";a.click();URL.revokeObjectURL(url);toast("Export apps.json แล้ว")};
$("importJson").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());if(!Array.isArray(data))throw Error();for(const a of data){if(!a.id||!a.name||!a.platform||!a.url)throw Error()}saveCustom(data);await loadApps();toast("Import สำเร็จ")}catch{toast("ไฟล์ JSON ไม่ถูกต้อง")}e.target.value=""};
$("resetData").onclick=()=>{if(!confirm("ล้างรายการที่เพิ่มเองทั้งหมดใช่หรือไม่?"))return;localStorage.removeItem(STORAGE_KEY);loadApps();toast("คืนค่าข้อมูลตัวอย่างแล้ว")};
$("year").textContent=new Date().getFullYear();
loadApps();
