import { cp, mkdir, readdir, readFile, writeFile, rm } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const path = (p) => new URL(p, root);
const ids = ['tad_details','dhinchakpizza','koalacopper','campetbottlelogo','aartistructures','nobuglogo','socialmediapost'];
const html = {};
for (const id of ['index','portfolio',...ids]) html[id] = await readFile(path(id+'.html'),'utf8');
const slides = [...html.portfolio.matchAll(/^[ \t]*<div class="tp-slide">[\s\S]*?^[ \t]{32}<\/div>/gm)].map(m=>m[0]);
const reels = [...html.index.matchAll(/^[ \t]*<div class="reel-card">[\s\S]*?^[ \t]{14}<\/div>/gm)].map(m=>m[0]);
if(slides.length!==7||reels.length!==3) throw Error('Original markup did not match expected project and reel cards');
const dates=['Nov 2024','April 2023','March 2024','Oct 2024','Sept 2024','Oct 2024','2024'];
const projects=ids.map((id,i)=>{
 const s=slides[i], imgs=[...html[id].matchAll(/<img\b[^>]*?\bsrc="([^"]+)"/g)].map(m=>m[1].replace(/^\.\//,'/'));
 return {id,title:s.match(/class="cursor-hide"[^>]*>(.*?)<\/a>/)[1],category:s.match(/class="tp-portfolio-9-category tp_reveal_anim">(.*?)<\/span>/)[1].replaceAll('&amp;','&'),cover:'/'+s.match(/data-background="([^"]+)"/)[1],hero:imgs[0],gallery:imgs.slice(1),date:dates[i],description:'',video:'',status:'published'};
});
const reelItems=reels.map((s,i)=>({id:'reel-'+(i+1),title:'Reel '+(i+1),video:s.match(/<source src="([^"]+)"/)[1],link:s.match(/<a href="([^"]+)"/)[1],status:'published'}));
await writeFile(path('netlify/lib/templates.mjs'),'// generated from unmodified source HTML by scripts/build.mjs\nexport const templates='+JSON.stringify(html)+';\nexport const slides='+JSON.stringify(slides)+';\nexport const reelCards='+JSON.stringify(reels)+';\nexport const seed='+JSON.stringify({projects,reels:reelItems})+';\n');
await rm(path('dist'),{recursive:true,force:true}); await mkdir(path('dist'),{recursive:true});
for (const f of await readdir(root,{withFileTypes:true})) {
 if (f.isFile() && /\.(html|js|jpg)$/i.test(f.name) || f.isDirectory() && ['assets','Portfolio','PSDS'].includes(f.name)) {
  await cp(path(f.name),path('dist/'+f.name),{recursive:true});
 }
}
await cp(path('cms/admin'),path('dist/admin'),{recursive:true});
let rules=['/ /.netlify/functions/public?page=index 200!','/index.html /.netlify/functions/public?page=index 200!','/index /.netlify/functions/public?page=index 200!','/portfolio /.netlify/functions/public?page=portfolio 200!','/portfolio.html /.netlify/functions/public?page=portfolio 200!'];
for(const id of ids) for(const p of ['/'+id,'/'+id+'.html']) rules.push(p+' /.netlify/functions/public?project='+id+' 200!');
rules.push('/project/:id /.netlify/functions/public?project=:id 200!','/cms-media/:id /.netlify/functions/media?id=:id 200!');
await writeFile(path('dist/_redirects'),rules.join('\n')+'\n');
console.log('Built original portfolio with CMS routes; original files unchanged.');
