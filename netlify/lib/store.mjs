import {getStore} from '@netlify/blobs';
import {seed} from './model.mjs';
function namespace(context){ const d=context?.deploy; return d?.context==='production'&&d?.published===true?'production':'preview-'+(d?.id||'local');}
export function contentStore(context){return getStore({name:'portfolio-content-'+namespace(context),consistency:'strong'});}
export function mediaStore(context){return getStore({name:'portfolio-media-'+namespace(context),consistency:'strong'});}
export async function loadContent(context){const result=await contentStore(context).getWithMetadata('portfolio',{type:'json'});return result?{data:result.data,etag:result.etag}:{data:structuredClone(seed),etag:null};}
export async function saveContent(context,data,etag){return contentStore(context).setJSON('portfolio',data,etag?{onlyIfMatch:etag}:{onlyIfNew:true});}
