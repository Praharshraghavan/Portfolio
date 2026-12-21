import {loadContent} from '../lib/store.mjs';
import {seed,renderPage,renderProject,safeId} from '../lib/model.mjs';

export default async (req, context) => {
  if (!['GET','HEAD'].includes(req.method)) return new Response(null,{status:405});
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const original = path.replace(/\.html$/, '');
  let page = null, id = null;
  // Netlify Functions v2 receives the original request URL on a rewrite.
  if (original === '/' || original === '/index') page = 'index';
  else if (original === '/portfolio') page = 'portfolio';
  else if (original.startsWith('/project/')) id = original.slice(9);
  else if (seed.projects.some(p => '/' + p.id === original)) id = original.slice(1);
  else if (original === '/.netlify/functions/public') {
    page = url.searchParams.get('page');
    id = url.searchParams.get('project');
  }
  let data;
  try { data = (await loadContent(context)).data; }
  catch(e) { console.error('CMS storage unavailable', e.message); data = seed; }
  const html = id && safeId(id) ? renderProject(id, data) : renderPage(page, data);
  return new Response(req.method === 'HEAD' ? null : html || 'Project not found', {
    status: html ? 200 : 404,
    headers: {'Content-Type': html ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8', 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff'}
  });
};
