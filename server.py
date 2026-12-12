"""AFROEURO Daily Hub local prototype server. Python 3.10+; no pip installs."""
import base64, hashlib, hmac, html, json, os, secrets, sqlite3, sys, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from http.cookies import SimpleCookie
from pathlib import Path
from urllib.parse import urlparse, parse_qs, urlencode
from urllib.request import urlopen, Request
from xml.sax.saxutils import escape
import re

ROOT=Path(__file__).resolve().parent
DB=Path(os.environ.get('AFROEURO_DB',str(ROOT/'afroeuro.sqlite3')))
HOST=os.environ.get('HOST','127.0.0.1'); PORT=int(os.environ.get('PORT','8080'))
CATEGORIES={'football','jobs','headlines','sponsors'}
SITE_URL = 'https://afroeurodailyhub.com'
SUPABASE_URL = 'https://krabepxsqparvpndalhq.supabase.co'
SUPABASE_KEY = 'sb_publishable_AlhuoRLK4PAZUxnkuBpVhg_f1uZTk17'

def fetch_published_posts(params):
    query = {'published': 'eq.true', **params}
    request = Request(
        SUPABASE_URL + '/rest/v1/posts?' + urlencode(query),
        headers={'apikey': SUPABASE_KEY}
    )
    with urlopen(request, timeout=10) as response:
        return json.loads(response.read())


def connect():
    db=sqlite3.connect(DB,timeout=10)
    db.row_factory=sqlite3.Row
    db.execute('PRAGMA journal_mode=WAL')
    db.execute('CREATE TABLE IF NOT EXISTS admins (id INTEGER PRIMARY KEY, email TEXT UNIQUE, salt TEXT, digest TEXT)')
    db.execute('CREATE TABLE IF NOT EXISTS sessions (tokenhash TEXT PRIMARY KEY, expires INTEGER, csrf TEXT)')
    db.execute('CREATE TABLE IF NOT EXISTS entries (id INTEGER PRIMARY KEY AUTOINCREMENT, category TEXT, title TEXT, description TEXT, url TEXT, created INTEGER)')
    db.commit(); return db

def pwd(password,salt): return hashlib.scrypt(password.encode(),salt=bytes.fromhex(salt),n=16384,r=8,p=1).hex()
def setup(email):
    import getpass
    with connect() as db:
        if db.execute('SELECT COUNT(*) FROM admins').fetchone()[0]:
            print('Admin already exists. Setup disabled.');return
        p=getpass.getpass('Choose admin password (at least 12 characters): ')
        if len(p)<12: print('Password too short.');return
        q=getpass.getpass('Confirm password: ')
        if p!=q: print('Passwords do not match.');return
        salt=secrets.token_hex(16)
        db.execute('INSERT INTO admins(email,salt,digest) VALUES (?,?,?)',(email.lower().strip(),salt,pwd(p,salt)))
        print('Admin created. Start with: python server.py')

class Handler(BaseHTTPRequestHandler):
    server_version='AfroEuroPrototype/1.0'
    def response_headers(self,status=200,kind='text/html; charset=utf-8',cookie=None):
        self.send_response(status);self.send_header('Content-Type',kind)
        self.send_header('X-Content-Type-Options','nosniff');self.send_header('X-Frame-Options','DENY')
        self.send_header('Referrer-Policy','strict-origin-when-cross-origin')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; img-src 'self' data: https://a.espncdn.com https://*.supabase.co https://threejs.org https://*.mzstatic.com https://charts-static.billboard.com; media-src 'self' blob: https://*.supabase.co; connect-src 'self' https://api.frankfurter.dev https://open.er-api.com https://*.supabase.co wss://*.supabase.co https://api.open-meteo.com https://geocoding-api.open-meteo.com; base-uri 'none'; form-action 'self'; frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com;")
        if cookie:self.send_header('Set-Cookie',cookie)
        self.end_headers()
    def send(self,body,status=200,kind='text/html; charset=utf-8',cookie=None):
        self.response_headers(status,kind,cookie)
        if self.command != 'HEAD':
            self.wfile.write(body.encode() if isinstance(body,str) else body)

    def json(self,obj,status=200):self.send(json.dumps(obj),status,'application/json; charset=utf-8')
    def body(self):
        n=int(self.headers.get('Content-Length','0'))
        if n>15000:raise ValueError('Request too large')
        return json.loads(self.rfile.read(n) or '{}')
    def session(self):
        cookie=SimpleCookie()
        try:cookie.load(self.headers.get('Cookie',''))
        except Exception:return None
        if 'afroeuro_session' not in cookie:return None
        token=cookie['afroeuro_session'].value
        if len(token)!=64:return None
        with connect() as db:
            row=db.execute('SELECT * FROM sessions WHERE tokenhash=? AND expires>?',(hashlib.sha256(token.encode()).hexdigest(),int(time.time()))).fetchone()
            return dict(row) if row else None
    def authorized(self,data):
        s=self.session()
        return bool(s and hmac.compare_digest(str(data.get('csrf','')),s['csrf']))
    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        path=urlparse(self.path).path

        if path in ('/api/billboard', '/api/afrobeats'):
            try:
                chart = (
                    'billboard-u-s-afrobeats-songs'
                    if path == '/api/afrobeats'
                    else 'billboard-global-200'
                )

                caches = getattr(Handler, '_music_chart_caches', {})
                cache = caches.get(chart)

                if cache and time.time() - cache[0] < 21600:
                    return self.json(cache[1])

                key = os.environ.get('APISH_KEY')
                if not key:
                    return self.json({'error': 'API key missing'}, 503)

                req = Request(
                    'https://api.api.sh/billboard/v1/chart?name='
                    + chart + '&limit=10',
                    headers={'x-api-key': key}
                )

                from urllib.request import urlopen

                with urlopen(req, timeout=20) as response:
                    data = json.loads(response.read())

                caches[chart] = (time.time(), data)
                Handler._music_chart_caches = caches

                return self.json(data)

            except Exception as e:
                print("Billboard error:", str(e), flush=True)
                return self.json({'error': 'Chart temporarily unavailable'}, 503)

                


        if path == '/sitemap.xml':
            try:
                urls = [SITE_URL + '/']
                offset = 0

                while True:
                    posts = fetch_published_posts({
                        'select': 'id',
                        'order': 'id.asc',
                        'limit': '100',
                        'offset': str(offset)
                    })

                    if not posts:
                        break

                    for post in posts:
                        urls.append(
                            SITE_URL + '/?post=' + str(post['id'])
                        )

                    offset += len(posts)

                xml = '<?xml version="1.0" encoding="UTF-8"?>'
                xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'

                for link in urls:
                    xml += '<url><loc>' + escape(link) + '</loc></url>'

                xml += '</urlset>'

                self.send(xml, 200, 'application/xml; charset=utf-8')
                return

            except Exception:
                pass
        if path == '/data.json':
            from urllib.request import urlopen
            try:
                with urlopen(
                    'https://raw.githubusercontent.com/afroeurodaily/afroeuro-daily-hub/main/data.json',
                    timeout=8
                ) as response:
                    fresh_data = response.read()
                json.loads(fresh_data)
            except Exception:
                pass
            else:
                self.send(fresh_data, 200, 'application/json; charset=utf-8')
                return
        if path == '/api/youtube-live':
            from urllib.request import urlopen
            from urllib.parse import urlencode

            api_key = os.environ.get('YOUTUBE_API_KEY')
            channel_id = 'UCM2-iv8bveEX_87ypT9CZgQ'

            if not api_key:
                self.json({'error': 'API key not configured'}, 503)
                return

            cached = getattr(type(self), '_youtube_cache', None)

            if cached and time.time() - cached[0] < 900:
                self.json(cached[1])
                return

            params = urlencode({
                'part': 'snippet',
                'channelId': channel_id,
                'eventType': 'live',
                'type': 'video',
                'maxResults': 1,
                'key': api_key
            })

            try:
                with urlopen(
                    'https://www.googleapis.com/youtube/v3/search?' + params,
                    timeout=10
                ) as response:
                    data = json.loads(response.read())

                items = data.get('items', [])

                result = {
                    'live': bool(items),
                    'videoId': items[0]['id']['videoId'] if items else None,
                    'title': items[0]['snippet']['title'] if items else None
                }

                type(self)._youtube_cache = (time.time(), result)
                self.json(result)

            except Exception:
                self.json({'error': 'YouTube temporarily unavailable'}, 503)

            return


        if path.startswith('/api/music-charts/'):
            from urllib.request import urlopen

            country = path.rsplit('/', 1)[-1].lower()

            if country not in ('ng', 'us', 'gb', 'de', 'za', 'gh'):
                self.json({'error': 'Unsupported country'}, 400)
                return

            cache = getattr(type(self), '_music_cache', {})
            cached = cache.get(country)

            if cached and time.time() - cached[0] < 3600:
                self.json(cached[1])
                return

            try:
                url = (
                    'https://rss.marketingtools.apple.com/api/v2/'
                    + country + '/music/most-played/10/songs.json'
                )

                for attempt in range(3):
                    try:
                        with urlopen(url, timeout=5) as response:
                            result = json.loads(response.read())
                        if not result.get('feed', {}).get('results'):
                            raise ValueError('Empty music chart')
                        break
                    except Exception:
                        if attempt == 2:
                            raise
                        time.sleep(1)


                cache[country] = (time.time(), result)
                type(self)._music_cache = cache
                self.json(result)

            except Exception:
                if cached:
                    self.json(cached[1])
                else:
                    self.json({'error': 'Music charts temporarily unavailable'}, 503)

            return


        static_files = {
            '/saved.html': ('saved.html', 'text/html; charset=utf-8'),
            '/live.html': ('live.html', 'text/html; charset=utf-8'),
            '/music.html': ('music.html', 'text/html; charset=utf-8'),       
            '/data.json': ('data.json', 'application/json; charset=utf-8'),
             '/homepage.js': ('homepage.js', 'application/javascript; charset=utf-8'),
             '/community.js': ('community.js', 'application/javascript; charset=utf-8'),
            '/sitemap.xml': ('sitemap.xml', 'application/xml; charset=utf-8'),
            '/robots.txt': ('robots.txt', 'text/plain; charset=utf-8'),
                    '/favicon.PNG': ('favicon.PNG', 'image/png'),
            '/favicon.png': ('favicon.PNG', 'image/png'),
        }


        if path in static_files:
            filename, content_type = static_files[path]
            file_path = ROOT / filename
            if file_path.is_file():
                self.send(file_path.read_bytes(), 200, content_type)
            else:
                self.json({'error': 'File not found'}, 404)
            return

        if path in ('/','/index.html'):
            self.send((ROOT/'index.html').read_bytes());return
        if path in ('/admin', '/admin.html'):
            self.send((ROOT/'admin.html').read_bytes());return
        if path=='/api/content':
            with connect() as db:
                entries=[dict(r) for r in db.execute('SELECT id,category,title,description,url,created FROM entries ORDER BY created DESC,id DESC LIMIT 100')]
            self.json({'entries':entries,'demo':True});return
        if path=='/api/me':
            s=self.session();self.json({'authenticated':bool(s),'csrf':s['csrf'] if s else None});return
        self.json({'error':'Not found'},404)
    def do_POST(self):
        path=urlparse(self.path).path
        try:data=self.body()
        except (ValueError,json.JSONDecodeError):self.json({'error':'Invalid request'},400);return
        if path=='/api/login':
            email=str(data.get('email','')).lower().strip();password=str(data.get('password',''))
            with connect() as db:
                row=db.execute('SELECT * FROM admins WHERE email=?',(email,)).fetchone()
                # Always perform a password hash to limit user enumeration timing.
                salt=row['salt'] if row else '00'*16
                digest=pwd(password,salt)
                if not row or not hmac.compare_digest(digest,row['digest']):
                    self.json({'error':'Invalid email or password'},401);return
                token=secrets.token_hex(32);csrf=secrets.token_hex(24)
                db.execute('INSERT INTO sessions VALUES (?,?,?)',(hashlib.sha256(token.encode()).hexdigest(),int(time.time())+8*3600,csrf))
            secure='; Secure' if self.headers.get('X-Forwarded-Proto','').lower()=='https' else ''
            self.send(json.dumps({'ok':True,'csrf':csrf}),200,'application/json',f'afroeuro_session={token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800{secure}');return
        if path=='/api/logout':
            s=self.session()
            if s and self.authorized(data):
                with connect() as db:db.execute('DELETE FROM sessions WHERE tokenhash=?',(s['tokenhash'],))
            self.send('{"ok":true}',200,'application/json','afroeuro_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return
        if path=='/api/entry':
            if not self.authorized(data):self.json({'error':'Unauthorized'},403);return
            category=str(data.get('category',''))
            title=str(data.get('title','')).strip()[:140]
            description=str(data.get('description','')).strip()[:500]
            url=str(data.get('url','')).strip()[:400]
            if category not in CATEGORIES or not title or len(title)<3 or (url and not url.startswith(('https://','http://'))):
                self.json({'error':'Check category, title and URL'},400);return
            with connect() as db:
                db.execute('INSERT INTO entries(category,title,description,url,created) VALUES (?,?,?,?,?)',(category,title,description,url,int(time.time())))
            self.json({'ok':True});return
        if path=='/api/delete':
            if not self.authorized(data):self.json({'error':'Unauthorized'},403);return
            try:item_id=int(data.get('id'))
            except (TypeError,ValueError):self.json({'error':'Invalid ID'},400);return
            with connect() as db:db.execute('DELETE FROM entries WHERE id=?',(item_id,))
            self.json({'ok':True});return
        self.json({'error':'Not found'},404)

if __name__=='__main__':
    if len(sys.argv)==3 and sys.argv[1]=='setup':setup(sys.argv[2]);sys.exit()
    with connect() as db:count=db.execute('SELECT COUNT(*) FROM admins').fetchone()[0]
    print(f'AFROEURO running at http://{HOST}:{PORT} | Admin: http://{HOST}:{PORT}/admin')
    if not count:print('FIRST: python server.py setup you@example.com (in another terminal after stopping server)')
    ThreadingHTTPServer((HOST,PORT),Handler).serve_forever()
