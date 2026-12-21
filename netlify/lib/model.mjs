import { seed, templates, slides, reelCards } from './templates.mjs';
export { seed };
export const safeId = v => typeof v === 'string' && /^[a-z0-9_-]{1,80}$/.test(v);
export const esc = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const txt=(v,max,required=false)=>{if(typeof v!=='string'||v.length>max||required&&!v.trim())throw Error('Invalid text field'); return v.trim()};
export function mediaURL(v, required=false) {
 v=txt(v,2048,required); if(!v) return '';
 if (/^\/assets\/[a-zA-Z0-9_./%() -]+$/.test(v)&&!v.includes('..')&&!/%(?:2e|2f|5c)/i.test(v)) return v;
 if (/^\/cms-media\/[a-f0-9-]{36}$/.test(v)) return v;
 if (!v.startsWith('https://')||/[<>"'\\\r\n]/.test(v)) throw Error('Use HTTPS media URLs or select an upload');
 const u=new URL(v); if(u.username||u.password)throw Error('URL credentials are not allowed'); return u.href;
}
const linkURL=v=>{v=txt(v,2048);if(!v)return '';if(!v.startsWith('https://'))throw Error('Links must begin with https://'); const u=new URL(v);if(u.username||u.password)throw Error('Invalid link');return u.href};
export function validate(body){
 if(!body||!Array.isArray(body.projects)||!Array.isArray(body.reels)||body.projects.length>100||body.reels.length>60)throw Error('Too many items or invalid portfolio');
 const unique=new Set();
 const common=x=>{if(!x||!safeId(x.id)||unique.has(x.id)||!['draft','published'].includes(x.status))throw Error('Invalid or duplicate item ID/status');unique.add(x.id);return {id:x.id,title:txt(x.title,150,true),status:x.status}};
 return {projects:body.projects.map(x=>{if(!Array.isArray(x.gallery)||x.gallery.length>50)throw Error('Gallery limit is 50 images');return {...common(x),category:txt(x.category,100,true),cover:mediaURL(x.cover,x.status==='published'),hero:mediaURL(x.hero||x.cover),gallery:x.gallery.map(v=>mediaURL(v,true)),date:txt(x.date,100),description:txt(x.description,8000),video:mediaURL(x.video)}}),
 reels:body.reels.map(x=>({...common(x),video:mediaURL(x.video,x.status==='published'),link:linkURL(x.link)}))};
}
const eq=(a,b,fields)=>!!b&&fields.every(k=>JSON.stringify(a[k])===JSON.stringify(b[k]));
const publicItems=arr=>arr.filter(x=>x.status==='published');
export function publishedReferences(data,id){const uri='/cms-media/'+id;return publicItems(data.projects).some(x=>[x.cover,x.hero,x.video,...x.gallery].includes(uri))||publicItems(data.reels).some(x=>x.video===uri)}
const href=x=>seed.projects.some(y=>y.id===x.id)?'/'+x.id+'.html':'/project/'+x.id;
function slide(x){const i=seed.projects.findIndex(y=>y.id===x.id);if(eq(x,seed.projects[i],['title','category','cover']))return slides[i];
 return `                                <div class="tp-slide"><div class="tp-slide-inner"><div class="tp-image" data-background="${esc(x.cover)}"><div class="tp-slider-content"><span class="tp-portfolio-9-category tp_reveal_anim">${esc(x.category)}</span><h1 class="tp-portfolio-9-title tp_reveal_anim not-hide-cursor" data-cursor="View<br>Project"><a class="cursor-hide" href="${esc(href(x))}">${esc(x.title)}</a></h1></div></div></div></div>`;}
function reel(x){const i=seed.reels.findIndex(y=>y.id===x.id);if(eq(x,seed.reels[i],['video','link']))return reelCards[i];return `              <div class="reel-card"><video autoplay muted loop playsinline controls preload="metadata" aria-label="${esc(x.title)}" src="${esc(x.video)}"></video>${x.link?`<button><a href="${esc(x.link)}" rel="noopener noreferrer"><i class="fa-brands fa-instagram" style="margin-right: 10px;"></i>View reel</a></button>`:''}</div>`;}
function replaceChunk(original,chunks,next){const start=original.indexOf(chunks[0]),end=original.indexOf(chunks.at(-1))+chunks.at(-1).length;return original.slice(0,start)+next.join('\n')+original.slice(end);}
export function renderPage(page,data){if(page==='portfolio'){const p=publicItems(data.projects);if(p.length===seed.projects.length&&p.every((x,i)=>eq(x,seed.projects[i],['id','title','category','cover'])))return templates.portfolio;return replaceChunk(templates.portfolio,slides,p.map(slide));}
 if(page==='index'){const r=publicItems(data.reels);if(r.length===seed.reels.length&&r.every((x,i)=>eq(x,seed.reels[i],['id','video','link'])))return templates.index;return replaceChunk(templates.index,reelCards,r.map(reel));}
 return null;
}
function videoMarkup(url){if(!url)return '';let u;try{u=new URL(url)}catch{};if(u){let id='';if(u.hostname==='youtu.be')id=u.pathname.slice(1);if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname))id=u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1]||'';if(/^[a-zA-Z0-9_-]{11}$/.test(id))return `<iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Project video" allowfullscreen loading="lazy"></iframe>`;if(['vimeo.com','www.vimeo.com','player.vimeo.com'].includes(u.hostname)){id=u.pathname.match(/\/(\d+)$/)?.[1];if(id)return `<iframe src="https://player.vimeo.com/video/${id}" title="Project video" allowfullscreen loading="lazy"></iframe>`;}}
 return `<video src="${esc(url)}" controls playsinline preload="metadata"></video>`;}
export function renderProject(id,data){const x=data.projects.find(p=>p.id===id&&p.status==='published');if(!x)return null;const orig=seed.projects.find(p=>p.id===id);
 if(eq(x,orig,['title','category','hero','gallery','date','description','video']))return templates[id];
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(x.title)} | Praharsh</title><style>*{box-sizing:border-box}body{margin:0;background:#252525;color:white;font:16px/1.6 Arial,sans-serif}.container{max-width:1500px;margin:auto;padding:20px}a{color:inherit}.hero img{display:block;width:100%;border-radius:5px}.details{margin:30px 0;background:#636262;border-radius:5px;overflow:hidden}.details h1{background:#2c2c2c;text-align:center;margin:0;padding:10px}.meta{display:flex;justify-content:space-between;padding:20px;gap:20px}.description{padding:0 20px;white-space:pre-wrap}.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:16px}.grid img{display:block;width:100%;border-radius:8px}.grid img:nth-child(3n){grid-column:span 2}video,iframe{display:block;width:100%;aspect-ratio:16/9;border:0;margin:16px 0;background:black}@media(max-width:768px){.meta{flex-direction:column;text-align:center}.grid{grid-template-columns:1fr}.grid img:nth-child(3n){grid-column:auto}}</style></head><body><div class="container"><p><a href="/portfolio">← Portfolio</a></p><div class="hero"><img src="${esc(x.hero||x.cover)}" alt="${esc(x.title)}"></div><div class="details"><h1>${esc(x.title)}</h1><div class="meta"><div><h3>Project Type</h3><p>${esc(x.category)}</p></div><div><h3>Date</h3><p>${esc(x.date)}</p></div></div>${x.description?`<p class="description">${esc(x.description)}</p>`:''}</div>${videoMarkup(x.video)}<div class="grid">${x.gallery.map((v,i)=>`<img src="${esc(v)}" alt="${esc(x.title)} — image ${i+1}" loading="lazy">`).join('')}</div></div></body></html>`;
}
