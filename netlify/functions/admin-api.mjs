import {authenticated,configured,sameOrigin,json,logoutCookie} from '../lib/auth.mjs';
import {loadContent,saveContent,mediaStore} from '../lib/store.mjs';
import {validate} from '../lib/model.mjs';
import {randomUUID} from 'node:crypto';
function sniff(b){const h=Buffer.from(b);if(h.length<16)return null;if(h[0]===255&&h[1]===216&&h[2]===255)return'image/jpeg';if(h.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return'image/png';if(h.toString('ascii',0,4)==='RIFF'&&h.toString('ascii',8,12)==='WEBP')return'image/webp';if(h.toString('ascii',4,8)==='ftyp')return'video/mp4';return null;}
export default async (req,context)=>{
 const action=new URL(req.url).searchParams.get('action')||'content';
 if(req.method!=='GET'&&!sameOrigin(req))return json({error:'Forbidden'},403);
 if(action==='logout'&&req.method==='POST')return json({ok:true},200,{'Set-Cookie':logoutCookie});
 if(!configured())return json({error:'Admin setup required'},503);
 if(!authenticated(req))return json({error:'Sign in first'},401);
 try{
  if(action==='content'&&req.method==='GET'){const {data,etag}=await loadContent(context);return json({...data,etag});}
  if(action==='content'&&req.method==='PUT'){if(+(req.headers.get('content-length')||0)>500000)return json({error:'Content too large'},413);let raw=await req.text();if(raw.length>500000)return json({error:'Content too large'},413);let body=JSON.parse(raw);let data;try{data=validate(body)}catch(e){return json({error:e.message},400)}const {etag}=await loadContent(context);if(body.etag!==etag)return json({error:'Content changed in another tab. Reload before saving.'},409);const result=await saveContent(context,data,etag);if(!result.modified)return json({error:'Content changed. Reload before saving.'},409);const after=await loadContent(context);return json({...after.data,etag:after.etag});}
  if(action==='upload'&&req.method==='POST'){const max=4*1024*1024;if(+(req.headers.get('content-length')||0)>max)return json({error:'File must be 4 MB or smaller'},413);const bytes=await req.arrayBuffer();if(bytes.byteLength>max)return json({error:'File must be 4 MB or smaller'},413);const type=sniff(bytes);if(!type||type!==req.headers.get('content-type'))return json({error:'Choose a JPEG, PNG, WebP or MP4 file'},415);const id=randomUUID();await mediaStore(context).set(id,bytes,{metadata:{type},onlyIfNew:true});return json({url:'/cms-media/'+id},201);}
  return json({error:'Not found'},404);
 }catch(e){console.error('CMS operation failed',e?.message);return json({error:'Storage unavailable or invalid request. Please try again.'},503);}
};
