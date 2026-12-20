"""Loopback preview server with daily aggregate counts. No third-party dependencies."""
import argparse
import sqlite3
from contextlib import closing
from datetime import datetime, timedelta
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent
PROJECTS = dict(flow='Diagramora', rink='NHL Engine', snake='SerpentShaper', map='Storm Signal', council='Prompt Aid')
ALLOWED = {'view', 'quick', 'github', 'linkedin', 'demo.snake'} | {
    f'{action}.{key}' for key in PROJECTS for action in ('room', 'quick', 'source')
}

def today():
    return datetime.now(ZoneInfo('America/Chicago')).date()

def report(db, days):
    start = today() - timedelta(days=days-1)
    totals = dict(db.execute('SELECT event, SUM(n) FROM counts WHERE day >= ? GROUP BY event', (start.isoformat(),)))
    def count(key):
        return totals.get(key, 0)
    def opens(key):
        return count('room.'+key)+count('quick.'+key)
    ranking = sorted(PROJECTS, key=opens, reverse=True)
    top = max(1, opens(ranking[0]))
    rows = ''.join(f"""<tr><th>{PROJECTS[k]}<meter min="0" max="{top}" value="{opens(k)}"></meter></th>
        <td>{opens(k)}</td><td>{count('room.'+k)}</td><td>{count('quick.'+k)}</td>
        <td>{count('source.'+k) if k!='rink' else '—'}</td></tr>""" for k in ranking)
    nav=''.join(f'<a href="?days={n}" aria-current="{str(n==days).lower()}">{label}</a>' for n,label in [(1,'Today'),(7,'7 days'),(30,'30 days')])
    return f"""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Portfolio traffic</title><style>
    @font-face{{font-family:DM;src:url(/dmsans.ttf)}}body{{font:16px/1.55 DM,sans-serif;background:#101426;color:#fff5dc;max-width:810px;margin:7vh auto;padding:0 5%}}
    a{{color:#ffda95;text-decoration:none}}nav{{display:flex;gap:18px}}[aria-current=true]{{border-bottom:2px solid}}
    header,section{{display:flex;gap:24px;align-items:center;justify-content:space-between;flex-wrap:wrap}}
    h1{{font:42px Georgia,serif;margin:.6em 0}}h2{{font-size:20px;margin-top:36px}}
    section{{margin:28px 0}}strong{{display:block;font-size:36px;color:#ffda95}}
    table{{border-collapse:collapse;width:100%;text-align:right;font-variant-numeric:tabular-nums}}
    th,td{{padding:14px 6px;border-bottom:1px solid #404457}}th:first-child{{text-align:left}}
    meter{{display:block;width:100%;accent-color:#ffda95}}p,small{{color:#c2c7db}}
    @media(max-width:520px){{table{{font-size:13px}}th,td{{padding:10px 3px}}}}
    </style><a href="/">saip.vis ↗</a><header><h1>Portfolio traffic</h1><nav>{nav}</nav></header>
    <small>Local preview · Central time · {start} to {today()}</small>
    <section><div>Page views<strong>{count('view')}</strong></div><div>Project opens<strong>{sum(map(opens,PROJECTS))}</strong></div><div>Quick View visits<strong>{count('quick')}</strong></div></section>
    <h2>Project engagement</h2><table><tr><th>Project</th><th>Opens</th><th>Room</th><th>Quick View</th><th>Repo clicks</th></tr>{rows}</table>
    <h2>Other clicks</h2><p>GitHub profile · {count('github')} &nbsp; LinkedIn · {count('linkedin')} &nbsp; SerpentShaper demo · {count('demo.snake')}</p>
    <p>Repeat visits count. Previews and replays are excluded from project opens. Counts include your own visits to this server. Refresh to update.</p></html>"""

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT/'dist'),**kwargs)

    def log_message(self,*args):
        pass

    def valid_host(self):
        return self.headers.get('Host') in (f'127.0.0.1:{self.server.server_port}', f'localhost:{self.server.server_port}')

    def do_GET(self):
        if not self.valid_host():
            return self.send_error(403)
        url=urlsplit(self.path)
        if url.path=='/analytics':
            days={'days=1':1,'days=7':7}.get(url.query,30)
            with closing(sqlite3.connect(self.server.db)) as db:
                html=report(db,days)
        elif url.path in ('/','/index.html'):
            html=(ROOT/'dist/index.html').read_text().replace('</head>','<meta name="metrics" content="/events"></head>')
        else:
            return super().do_GET()
        data=html.encode()
        self.send_response(200)
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        if not self.valid_host() or self.headers.get('Origin')!='http://'+self.headers['Host'] or self.path!='/events':
            return self.send_error(403)
        try:
            size=int(self.headers.get('Content-Length','0'))
        except ValueError:
            return self.send_error(400)
        if not 0<size<=32:
            return self.send_error(400)
        event=self.rfile.read(size).decode('ascii','replace')
        if event not in ALLOWED:
            return self.send_error(400)
        with closing(sqlite3.connect(self.server.db)) as db,db:
            db.execute('INSERT INTO counts VALUES (?,?,1) ON CONFLICT(day,event) DO UPDATE SET n=n+1',(today().isoformat(),event))
        self.send_response(204)
        self.end_headers()

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--port',type=int,default=5199)
    parser.add_argument('--db',type=Path,default=ROOT/'.analytics/counts.sqlite')
    args=parser.parse_args()
    if args.db.resolve().is_relative_to((ROOT/'dist').resolve()):
        parser.error('Keep the database outside dist')
    args.db.parent.mkdir(exist_ok=True,parents=True)
    with closing(sqlite3.connect(args.db)) as db:
        db.execute('CREATE TABLE IF NOT EXISTS counts(day TEXT,event TEXT,n INTEGER,PRIMARY KEY(day,event))')
    server=ThreadingHTTPServer(('127.0.0.1',args.port), Handler)
    server.db=args.db
    server.serve_forever()
