import {createHmac,createHash,timingSafeEqual,randomBytes,scryptSync} from 'node:crypto';
const env=k=>globalThis.Netlify?.env?.get(k)||process.env[k]||'';
const eq=(a,b)=>{a=Buffer.from(a);b=Buffer.from(b);return a.length===b.length&&timingSafeEqual(a,b);};
export function configured(){return /^[a-f0-9]{32}:[a-f0-9]{128}$/.test(env('CMS_PASSWORD_HASH'))&&env('CMS_SESSION_SECRET').length>=48;}
export function verifyPassword(password){if(!configured()||typeof password!=='string'||password.length>256)return false;const [salt,hash]=env('CMS_PASSWORD_HASH').split(':');return eq(scryptSync(password,salt,64),Buffer.from(hash,'hex'));}
const signature=payload=>createHmac('sha256',env('CMS_SESSION_SECRET')).update(payload+'|'+env('CMS_PASSWORD_HASH')).digest('base64url');
export function sessionCookie(){const payload=Buffer.from(JSON.stringify({exp:Date.now()+8*3600e3,nonce:randomBytes(16).toString('hex')})).toString('base64url');return 'pc_session='+payload+'.'+signature(payload)+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800';}
export function authenticated(req){if(!configured())return false;try{const token=req.headers.get('cookie')?.match(/(?:^|;\s*)pc_session=([^;]+)/)?.[1];if(!token)return false;const [payload,sig,...extra]=token.split('.');if(extra.length||!eq(sig,signature(payload)))return false;const data=JSON.parse(Buffer.from(payload,'base64url').toString());return data.exp>Date.now();}catch{return false;}}
export function sameOrigin(req){return req.headers.get('origin')===new URL(req.url).origin;}
export const json=(obj,status=200,headers={})=>Response.json(obj,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
export const logoutCookie='pc_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0';
