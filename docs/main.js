"use strict";
const $=id=>document.getElementById(id);
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
const fmt=value=>{const d=new Date(value);return Number.isFinite(d.getTime())?new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kolkata"}).format(d):"Date unavailable";};
const safeUrl=value=>{try{const u=new URL(value);return ["http:","https:"].includes(u.protocol)?u.href:null;}catch{return null;}};
const hostname=value=>{try{return new URL(value).hostname.replace(/^www\./,"");}catch{return "";}};
function external(txt,url,cls=""){const a=el("a",cls,txt);a.href=safeUrl(url)||"#";a.target="_blank";a.rel="noopener noreferrer";return a;}
const current=new URLSearchParams(location.search);
let sections=[],regions=[],edition={items:[],snapshotDate:""},section=current.get("section")||"all",region=current.get("region")||"All India",q=(current.get("q")||"").slice(0,80),official=false,savedView=false,limit=12,loading=true,error=false,toastTimer;
let saved=[];try{const value=JSON.parse(localStorage.getItem("abhignana-saved")||"[]");if(Array.isArray(value))saved=value;}catch{}
const defaultPortals=[["Press Information Bureau","https://pib.gov.in/"],["National Career Service","https://www.ncs.gov.in/"],["National CSR Portal","https://www.csr.gov.in/"],["Central Public Procurement Portal","https://eprocure.gov.in/eprocure/app"],["myScheme","https://www.myscheme.gov.in/"]];
function cat(id=section){return sections.find(s=>s.id===id);}
function topicHref(id){const p=new URLSearchParams();if(id!=="all")p.set("section",id);if(region!=="All India")p.set("region",region);if(q)p.set("q",q);return "./"+(p.size?"?"+p.toString():"");}
function updateUrl(){history.replaceState(null,"",topicHref(section)+(location.hash||""));$("share").href="https://www.linkedin.com/sharing/share-offsite/?url="+encodeURIComponent(new URL(topicHref(section),location.href).href);}
function searchUrl(){const search=cat()?.query||"India (government OR agriculture OR MSME OR CSR OR education OR technology OR funding)";return "https://news.google.com/search?q="+encodeURIComponent([search,region==="All India"?"":region,q,"when:7d"].filter(Boolean).join(" "))+"&hl=en-IN&gl=IN&ceid=IN:en";}
function toast(msg){$("toast").textContent=msg;$("toast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,2800);}
async function copy(url,msg){try{await navigator.clipboard.writeText(url);toast(msg);}catch{toast("Copy unavailable. Use your browser address bar or source link.");}}
function validStory(s){return s&&typeof s.id==="string"&&typeof s.title==="string"&&s.title.trim()&&typeof s.source==="string"&&s.source.trim()&&safeUrl(s.url)&&Number.isFinite(Date.parse(s.published))&&sections.some(c=>c.id===s.section);}
function select(id){section=id;savedView=false;limit=12;updateUrl();render();}
function navLink(s,sidebar=false){const id=s?.id||"all";const a=el("a",sidebar?(section===id&&!savedView?"current":""):("navlink "+(section===id&&!savedView?"selected":"")));a.href=topicHref(id);if(sidebar){const marker=el("span","side-indicator");marker.style.background=s.color;const div=el("div");div.append(el("strong","",s.label),el("small","",s.desc));a.append(marker,div);}else a.textContent=s?.short||"Top stories";if(section===id&&!savedView)a.setAttribute("aria-current","page");a.addEventListener("click",e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();select(id);});return a;}
function renderSidebar(){$("navigation").replaceChildren(navLink(null),...sections.map(s=>navLink(s)));const archives=el("a","navlink","Archives");archives.href="./archive.html";$("navigation").append(archives);$("sections").replaceChildren(...sections.map(s=>navLink(s,true)));$("portals-title").textContent=(cat()?.label||"Useful")+" official portals";$("portals").replaceChildren(...(cat()?.portals||defaultPortals).map(([label,url])=>external(label,url)));}
function toggleSaved(story){if(saved.some(s=>s.id===story.id)){saved=saved.filter(s=>s.id!==story.id);toast("Story removed");}else{saved=[story,...saved];toast("Story saved");}try{localStorage.setItem("abhignana-saved",JSON.stringify(saved));}catch{}render();}
function storyCard(story,index){
 const article=el("article","story "+(index===0?"featured":""));const top=el("div","story-top"),c=cat(story.section);const category=el("span","category",c?.label||"News");category.style.color=c?.color||"#177d82";top.append(category);if(story.official)top.append(el("span","official","Official source"));article.append(top,external(story.title,story.url,"headline"));if(story.summary)article.append(el("p","",story.summary));
 const aggregate=story.via==="Google News"||hostname(story.url)==="news.google.com",host=story.publisherUrl?hostname(story.publisherUrl):aggregate?"":hostname(story.url);
 const box=el("div","attribution"),line=el("div","attribution-main");line.append(el("span","source-label","Source"),external(story.source,safeUrl(story.publisherUrl)||story.url,"source-name"),el("span","source-type",story.official?"Official notice":aggregate?"Aggregated headline":"Publisher / original source"));box.append(line);
 const details=el("div","source-details");if(host)details.append(el("span","",host),el("span","","·"));details.append(el("span","","Published "+fmt(story.published)));if(aggregate)details.append(el("span","","·"),el("span","","Discovered via Google News; not independently verified"));
 const bottom=el("div","story-bottom"),btns=el("div"),star=el("button","iconbtn",saved.some(s=>s.id===story.id)?"★":"☆"),copyBtn=el("button","iconbtn share","⎘");star.type=copyBtn.type="button";star.setAttribute("aria-label",saved.some(s=>s.id===story.id)?"Remove saved story":"Save story");copyBtn.setAttribute("aria-label","Copy story link");star.addEventListener("click",()=>toggleSaved(story));copyBtn.addEventListener("click",()=>copy(story.url,"Source link copied"));btns.append(star,copyBtn);bottom.append(external(aggregate?"Read publisher's report via Google News":"Read original source",story.url,"original-link"),btns);box.append(details,bottom);article.append(box);return article;
}
function render(){
 $("hero").hidden=section!=="all"||savedView||!!q;$("scope").textContent=savedView?"Your reading list":region==="All India"?"Across India":region;$("section-title").textContent=savedView?"Saved stories":q?"Search: "+q:cat()?.label||"Latest news";$("section-desc").textContent=!savedView&&!q?cat()?.desc||"":"";
 $("saved-toggle").replaceChildren(el("span","","★"),document.createTextNode(" Saved"+(saved.length?" ("+saved.length+")":"")));$("saved-toggle").classList.toggle("active",savedView);$("saved-toggle").setAttribute("aria-pressed",String(savedView));$("official").classList.toggle("chosen",official);$("official").setAttribute("aria-pressed",String(official));$("refresh").disabled=loading;$("refresh").textContent=loading?"Updating…":"Refresh";$("feed-status").textContent=loading?"Loading edition…":"Daily curated edition";$("feed-date").textContent=edition.snapshotDate?" · As of "+fmt(edition.snapshotDate):"";$("feedbar").hidden=savedView;$("notice").hidden=savedView;$("notice").replaceChildren(document.createTextNode(error?"Unable to retrieve the latest edition. Previously loaded articles are shown, where available. ": "News is updated through a scheduled daily curation. For more recent headlines, "),external("check current headlines on Google News",searchUrl()),document.createTextNode(". Verify all details with the original publishers."));
 renderSidebar();
 const terms=q.toLowerCase().split(/\s+/).filter(Boolean),items=(savedView?saved:edition.items).filter(validStory).filter(s=>(savedView||section==="all"||s.section===section)&&(!official||s.official)&&(savedView||region==="All India"||s.region===region||[s.title,s.summary].join(" ").toLowerCase().includes(region.toLowerCase()))&&(savedView||terms.every(term=>[s.title,s.summary,s.source].join(" ").toLowerCase().includes(term)))).sort((a,b)=>Date.parse(b.published)-Date.parse(a.published));
 const root=$("stories");root.replaceChildren();
 if(!items.length){const empty=el("div","empty");empty.append(el("h3","",loading?"Looking for the latest stories…":savedView?"No saved stories yet":"No matching stories"),el("p","",loading?"Retrieving published edition.":savedView?"Save relevant updates to build your reading list.":"Try another region or search term, or check current headlines directly."));if(!loading&&!savedView)empty.append(external("Search current news",searchUrl(),"secondary"));root.append(empty);}else{
 root.append(...items.slice(0,limit).map(storyCard));if(limit<items.length){const more=el("button","more","Load more stories ("+(items.length-limit)+" remaining)");more.addEventListener("click",()=>{limit+=12;render();});root.append(more);}if(!savedView)root.append(external("Explore more recent headlines",searchUrl(),"more source-more"));}
}
async function loadEdition(){
 loading=true;error=false;render();
 try{const res=await fetch("./news.json?v="+Date.now(),{cache:"no-store"});if(!res.ok)throw Error("Unavailable");const value=await res.json();if(!Array.isArray(value.items)||!Number.isFinite(Date.parse(value.snapshotDate)))throw Error("Invalid edition");edition={snapshotDate:value.snapshotDate,items:value.items.filter(validStory)};try{localStorage.setItem("abhignana-edition",JSON.stringify(edition));}catch{}}
 catch{error=true;if(!edition.items.length){try{const cached=JSON.parse(localStorage.getItem("abhignana-edition")||"null");if(cached&&Array.isArray(cached.items)&&Number.isFinite(Date.parse(cached.snapshotDate)))edition={snapshotDate:cached.snapshotDate,items:cached.items.filter(validStory)};}catch{}}}
 finally{loading=false;render();}
}
async function init(){
 $("today").textContent=fmt(new Date().toISOString());$("year").textContent=new Date().getFullYear();$("search").value=q;
 try{const res=await fetch("./sections.json");if(!res.ok)throw Error("Unavailable");const config=await res.json();sections=config.sections;regions=config.regions;if(section!=="all"&&!cat())section="all";if(!regions.includes(region))region="All India";$("region").replaceChildren(...regions.map(r=>el("option","",r)));$("region").value=region;}catch{loading=false;error=true;render();return;}
 $("search-form").addEventListener("submit",e=>{e.preventDefault();q=$("search").value.trim().slice(0,80);savedView=false;limit=12;updateUrl();render();});
 $("region").addEventListener("change",e=>{region=e.target.value;savedView=false;limit=12;updateUrl();render();});
 $("official").addEventListener("click",()=>{official=!official;limit=12;render();});
 $("saved-toggle").addEventListener("click",()=>{savedView=!savedView;official=false;limit=12;render();});
 $("refresh").addEventListener("click",()=>{savedView=false;loadEdition();});
 $("copy").addEventListener("click",()=>copy(new URL(topicHref(section),location.href).href,"Section link copied"));
 updateUrl();await loadEdition();setInterval(loadEdition,600000);
}
init();
