"""Local browser smoke test. Uses a mocked API, not real Netlify storage."""
import json, subprocess, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
seed=json.loads((root/'netlify/lib/templates.mjs').read_text().split('export const seed=')[-1].rstrip(';\n'))
port=8778
server=subprocess.Popen(['python','-m','http.server',str(port),'--bind','127.0.0.1','--directory',str(root/'dist')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 for _ in range(30):
  try: urllib.request.urlopen(f'http://127.0.0.1:{port}/admin/');break
  except Exception: time.sleep(.1)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':1440,'height':950})
  logged=False
  def route(r):
   global logged,seed
   url=r.request.url
   if url.endswith('/login'):
    logged=True;r.fulfill(status=200,json={'ok':True});return
   if not logged: r.fulfill(status=401,json={'error':'Sign in first'});return
   if r.request.method=='PUT':
    seed=r.request.post_data_json;r.fulfill(status=200,json=seed);return
   r.fulfill(status=200,json={**seed,'etag':None})
  page.route('**/.netlify/functions/**',route)
  page.goto(f'http://127.0.0.1:{port}/admin/')
  page.locator('#password').fill('mock-test-only')
  page.get_by_role('button',name='Sign in').click()
  page.locator('#dashboard').wait_for()
  assert page.locator('#total').inner_text()=='7'
  page.get_by_role('button',name='+ Add project').click()
  page.locator('[name=title]').fill('Test project')
  page.locator('[name=category]').fill('Video editing')
  page.locator('[name=cover]').fill('https://example.com/cover.jpg')
  page.locator('[name=status]').select_option('published')
  page.get_by_role('button',name='Apply item changes').click()
  page.get_by_role('button',name='Save portfolio').click()
  page.get_by_text('Saved successfully.',exact=False).wait_for()
  assert page.locator('#total').inner_text()=='8'
  assert seed['projects'][-1]['title']=='Test project'
  page.get_by_role('button',name='Homepage reels').click()
  assert page.locator('#total').inner_text()=='3'
  page.screenshot(path='/tmp/praharsh-admin-test.png')
  page.set_viewport_size({'width':390,'height':844})
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  browser.close()
 print('Admin UI mock smoke test passed: login, adding project, applying, saving, reels tab, mobile overflow.')
finally:
 server.terminate()
