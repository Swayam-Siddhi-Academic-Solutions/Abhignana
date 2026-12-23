import { sections, regions, seed, snapshotDate, sortNews, type Story, type FeedResult } from "../../../lib/news";
export const dynamic = "force-dynamic";
const cache=new Map<string,{at:number,items:Story[]}>();
const ttl=10*60*1000;
function decode(s:string){return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/<[^>]*>/g,"").replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi,(_,v:string)=>{const m:Record<string,string>={amp:"&",quot:'"',apos:"'",lt:"<",gt:">",nbsp:" "};if(v.startsWith("#")){const n=v.startsWith("#x")?parseInt(v.slice(2),16):parseInt(v.slice(1),10);return n>0&&n<=0x10ffff?String.fromCodePoint(n):""}return m[v.toLowerCase()]||""}).trim()}
function field(item:string,tag:string){return decode(item.match(new RegExp("<"+tag+"(?:\\s[^>]*)?>([\\s\\S]*?)<\\/"+tag+">","i"))?.[1]||"")}
function validLink(link:string){try{return new URL(link).protocol==="https:"||new URL(link).protocol==="http:"}catch{return false}}
function hash(str:string){let h=2166136261;for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619);return (h>>>0).toString(36)}
function parseRSS(xml:string,section:string,defaultSource:string,official:boolean){
 const stories:Story[]=[];
 for(const match of xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)){
   const item=match[1];let title=field(item,"title"),url=field(item,"link"),source=field(item,"source")||(official?defaultSource:""),pub=field(item,"pubDate")||field(item,"dc:date");
   if(source&&title.endsWith(" - "+source))title=title.slice(0,-source.length-3);
   if(!source||!title||title.length<8||!validLink(url)||!Number.isFinite(Date.parse(pub)))continue;
   const candidate=decode(item.match(/<source\b[^>]*\burl=["']([^"']+)["']/i)?.[1]||"");
   const publisherUrl=validLink(candidate)?candidate:undefined;
   const host=publisherUrl?new URL(publisherUrl).hostname:new URL(url).hostname;
   const isOfficial=official||/(^|\.)gov\.in$/i.test(host);
   stories.push({id:hash(url),section,title:title.slice(0,300),url,source:source.slice(0,100),published:new Date(pub).toISOString(),official:isOfficial,publisherUrl,via:official?undefined:"Google News"});
 }
 return stories;
}
const phrases:Record<string,RegExp>={
 policy:/government|cabinet|policy|parliament|governance|minister|panchayat/i,agriculture:/farmer|agri|fpo|crop|rural|fisher|millet|pacs|cooperativ/i,msme:/msme|enterprise|startup|export|industry|manufactur|coir/i,funding:/grant|funding|corporate social responsibility|\bcsr\b|foundation|proposal/i,education:/education|school|university|training|skill|college|student/i,careers:/recruitment|vacanc|employment|civil service|jobs|apprentice/i,technology:/technology|digital|\bai\b|innovation|semiconductor|research|science/i,tenders:/tender|procurement|\bgem\b|scheme|request for proposal|\brfp\b/i
};
async function getFeed(url:string,section:string,source:string,official:boolean){const k=url+"|"+section;const c=cache.get(k);if(c&&Date.now()-c.at<ttl)return c.items;
 const res=await fetch(url,{headers:{"User-Agent":"AbhignanaNews/1.0 (+https://abhignana.abhilash1991.chatgpt.site)","Accept":"application/rss+xml, application/xml, text/xml, */*"},signal:AbortSignal.timeout(8000)});
 if(!res.ok)throw new Error("Upstream "+res.status);const xml=await res.text();
 if(!/<rss\b|<feed\b/i.test(xml))throw new Error("Not an RSS feed");
 const items=parseRSS(xml,section,source,official); if(!items.length)throw new Error("Empty feed");
 if(cache.size>150)cache.clear();cache.set(k,{at:Date.now(),items});return items;
}
export async function GET(request:Request){
 const params=new URL(request.url).searchParams,section=params.get("section")||"all",region=params.get("region")||"All India",q=(params.get("q")||"").trim().slice(0,80);
 const chosen=section==="all"?sections:sections.filter(s=>s.id===section);
 if(!chosen.length||!(regions as readonly string[]).includes(region))return Response.json({error:"Invalid section or region"},{status:400});
 const failures:string[]=[];const googleTasks=chosen.map(async s=>{try{const query=[s.query,region==="All India"?"":'"'+region+'"',q,"when:14d"].filter(Boolean).join(" ");const url="https://news.google.com/rss/search?q="+encodeURIComponent(query)+"&hl=en-IN&gl=IN&ceid=IN:en";return {items:await getFeed(url,s.id,"Google News",false),id:s.id,ok:true}}catch{return {items:[] as Story[],id:s.id,ok:false}}});
 const pibTask=(region==="All India"&&!q)?getFeed("https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=1","official","Press Information Bureau",true).catch(()=>[]):Promise.resolve([] as Story[]);
 const [results,pib]=await Promise.all([Promise.all(googleTasks),pibTask]);
 const live:Story[]=[];let fetched=0;
 for(const ret of results){if(ret.ok)fetched++;else failures.push(ret.id);live.push(...ret.items)}
 for(const item of pib){for(const cat of chosen)if(phrases[cat.id]?.test(item.title))live.push({...item,section:cat.id})}
 const included=seed.filter(item=>chosen.some(s=>s.id===item.section)&&(region==="All India"||item.region===region||item.title.toLowerCase().includes(region.toLowerCase()))&&(!q||(" "+item.title+" "+item.summary+" "+item.source).toLowerCase().includes(q.toLowerCase())));
 const liveCats=new Set(live.map(x=>x.section));const fallback= included.filter(x=>!liveCats.has(x.section));
 const seen=new Set<string>();const merged=sortNews([...live,...fallback]).filter(x=>{const key=x.title.toLowerCase().replace(/[^a-z0-9]/g,"");if(seen.has(key))return false;seen.add(key);return true});
 const mode:FeedResult["mode"]=!live.length?"snapshot":fetched<chosen.length?"partial":"live";
 return Response.json({items:merged.slice(0,section==="all"?160:100),mode,updatedAt:new Date().toISOString(),failures,snapshotDate},{headers:{"Cache-Control":"public, max-age=180, stale-while-revalidate=300"}});
}
