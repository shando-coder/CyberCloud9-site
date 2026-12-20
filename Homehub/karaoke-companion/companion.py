"""HomeHub Karaoke companion v0.183-test.1 — local network only."""
import argparse, hashlib, json, mimetypes, os, re, secrets, socket, threading, time, webbrowser
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs
from collections import defaultdict, deque

BASE=Path(__file__).resolve().parent
VERSION="0.183-test.1"
VIDEO_ID=re.compile(r"^[A-Za-z0-9_-]{11}$")
AUDIO={".mp3",".m4a",".wav",".ogg",".flac",".aac"}
def video_id(value):
    value=value.strip()
    if VIDEO_ID.fullmatch(value): return value
    p=urlparse(value)
    if p.scheme!="https": return None
    if p.hostname in {"www.youtube.com","youtube.com","m.youtube.com"}:
        if p.path=="/watch": value=parse_qs(p.query).get("v",[""])[0]
        elif p.path.startswith(("/shorts/","/embed/")): value=p.path.split("/")[2]
        else: return None
    elif p.hostname=="youtu.be": value=p.path.strip("/")
    else: return None
    return value if VIDEO_ID.fullmatch(value) else None
def label(s,n=100):
    if not isinstance(s,str): raise ValueError("Enter text.")
    s=" ".join(s.strip().split())
    if not s or len(s)>n: raise ValueError("Enter 1–%s characters."%n)
    return s
def song_names(stem):
    pieces=stem.split(" - ")
    if len(pieces)>=3 and re.match(r"^[A-Za-z]+\s*\d+[-_ ]\d+$",pieces[0].strip()):
        return pieces[1].strip()," - ".join(pieces[2:]).strip(),pieces[0]
    if len(pieces)>=2: return pieces[0].strip()," - ".join(pieces[1:]).strip(),""
    return "",stem,""
def scan(root, karaoke=True):
    if not root or not Path(root).is_dir(): return {}
    out={}
    for folder,_,files in os.walk(root,followlinks=False):
        names={f.casefold():f for f in files}
        for f in files:
            p=Path(folder)/f
            if p.suffix.lower() not in ({".mp3"} if karaoke else AUDIO): continue
            cdg=names.get((p.stem+".cdg").casefold()) if karaoke else None
            if karaoke and not cdg: continue
            try:
                resolved=p.resolve()
                if not resolved.is_relative_to(Path(root).resolve()): continue
                c=(Path(folder)/cdg).resolve() if cdg else None
                if c and not c.is_relative_to(Path(root).resolve()): continue
            except OSError: continue
            ident=hashlib.sha256(str(resolved).encode()).hexdigest()[:24]
            a,t,code=song_names(p.stem)
            out[ident]={"id":ident,"artist":a,"title":t,"code":code,"audio":resolved,"cdg":c}
    return out
def public_song(s): return {k:s[k] for k in ("id","artist","title","code")}
def lan_ip():
    try:
        with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as s:
            s.connect(("192.0.2.1",9)); return s.getsockname()[0]
    except OSError: return "127.0.0.1"
class Party:
    def __init__(self,catalog,breaks,save,host_pin,guest_code):
        self.catalog=catalog; self.breaks=breaks; self.save=Path(save)
        self.host_pin=host_pin; self.guest_code=guest_code
        self.lock=threading.RLock(); self.tokens={}; self.attempts=defaultdict(deque)
        self.queue=[];self.history=[];self.current=None;self.mode="idle";self.revision=0
        self.music=True;self.music_volume=30;self.singer_volume=100
        self.tv_at=0; self.tv_status="Not connected"; self.tv_error=""
        try:
            data=json.loads(self.save.read_text())
            self.queue=[x for x in data.get("queue",[]) if self.valid_entry(x)]
            self.history=data.get("history",[])[-200:]
            old=data.get("current")
            if old and self.valid_entry(old): self.queue.insert(0,old)
            self.music=bool(data.get("music",True))
            self.music_volume=max(0,min(100,int(data.get("music_volume",30))))
            self.singer_volume=max(0,min(100,int(data.get("singer_volume",100))))
        except (OSError,ValueError,TypeError,KeyError): pass
    def valid_entry(self,x):
        return isinstance(x,dict) and ((x.get("source")=="local" and x.get("track") in self.catalog) or (x.get("source")=="youtube" and VIDEO_ID.fullmatch(str(x.get("track","")))))
    def persist(self):
        data={k:getattr(self,k) for k in ("queue","history","current","music","music_volume","singer_volume")}
        self.save.parent.mkdir(parents=True,exist_ok=True)
        temp=self.save.with_suffix(".tmp")
        temp.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding="utf8")
        os.replace(temp,self.save)
    def login(self,role,code,ip):
        now=time.monotonic(); q=self.attempts[ip]
        while q and now-q[0]>60: q.popleft()
        if len(q)>=8: raise PermissionError("Too many attempts. Try in one minute.")
        expected=self.host_pin if role=="host" else self.guest_code if role=="guest" else ""
        if not expected or not secrets.compare_digest(str(code),str(expected)):
            q.append(now); raise PermissionError("Incorrect party code.")
        q.clear()
        token=secrets.token_urlsafe(32); self.tokens[token]=(role,now+12*3600)
        return token
    def role(self,token):
        r=self.tokens.get(token)
        return r[0] if r and r[1]>time.monotonic() else ""
    def add(self,b):
        if len(self.queue)>=250: raise ValueError("Queue is full.")
        singer=label(b.get("singer",""),60)
        source=b.get("source","local")
        if source=="local":
            s=self.catalog.get(b.get("track"))
            if not s: raise ValueError("Song no longer in library.")
            title,artist,track=s["title"],s["artist"],s["id"]
        elif source=="youtube":
            track=video_id(str(b.get("track","")))
            if not track: raise ValueError("Paste a valid YouTube video link.")
            title=label(b.get("title","")); artist=str(b.get("artist",""))[:100]
        else: raise ValueError("Invalid song source.")
        # Prevent accidental duplicate taps.
        if any(x["singer"].casefold()==singer.casefold() and x["track"]==track for x in self.queue): raise ValueError("That request is already queued.")
        x={"id":secrets.token_hex(8),"singer":singer,"source":source,"track":track,"title":title,"artist":artist}
        self.queue.append(x);self.persist()
    def finish(self,outcome):
        if self.current:
            self.history.append({**self.current,"outcome":outcome,"at":time.strftime("%Y-%m-%d %H:%M")})
            self.history=self.history[-200:]
            self.current=None
        self.mode="idle"; self.revision+=1; self.persist()
    def action(self,b):
        a=b.get("action")
        if a=="start":
            if self.current or not self.queue: raise ValueError("Finish current song or add a request first.")
            if time.monotonic()-self.tv_at>6 or self.tv_status not in ("Ready","Playing break music","Waiting for singer"):
                raise ValueError("Open the TV display and tap Enable sound first.")
            self.current=self.queue.pop(0); self.mode="playing"; self.revision+=1
        elif a=="pause" and self.current: self.mode="paused"
        elif a=="resume" and self.current: self.mode="playing"
        elif a=="restart" and self.current: self.mode="playing";self.revision+=1
        elif a=="finish" and self.current: self.finish("completed")
        elif a=="skip" and self.current: self.finish("skipped")
        elif a=="remove":
            self.queue=[x for x in self.queue if x["id"]!=b.get("id")]
        elif a in ("up","down"):
            i=next((i for i,x in enumerate(self.queue) if x["id"]==b.get("id")),-1); j=i+(-1 if a=="up" else 1)
            if i>=0 and 0<=j<len(self.queue): self.queue[i],self.queue[j]=self.queue[j],self.queue[i]
        elif a=="music": self.music=bool(b.get("enabled"))
        elif a=="volume": self.music_volume=max(0,min(100,int(b.get("value",30))))
        elif a=="singer_volume": self.singer_volume=max(0,min(100,int(b.get("value",100))))
        elif a=="clear":
            if self.current: raise ValueError("Finish the current track first.")
            self.queue=[]; self.history=[]
        else: raise ValueError("Action not available.")
        self.persist()
    def state(self,role):
        out={k:getattr(self,k) for k in ("queue","current","mode","revision","music","music_volume","singer_volume")}
        out.update({"version":VERSION,"count":len(self.catalog),"break_count":len(self.breaks),"tv_online":time.monotonic()-self.tv_at<6,"tv_status":self.tv_status,"tv_error":self.tv_error})
        if role=="host": out.update({"history":self.history[-30:],"guest_code":self.guest_code})
        if role=="tv": out.update({"breaks":list(self.breaks),"guest_code":self.guest_code})
        return out
class Server(ThreadingHTTPServer):
    daemon_threads=True
    allow_reuse_address=True
class Handler(BaseHTTPRequestHandler):
    server_version="HomeHubKaraoke"
    def log_message(self,*args): pass
    def reply(self,code,body,kind="application/json"):
        if kind=="application/json": body=json.dumps(body,ensure_ascii=False).encode()
        self.send_response(code);self.send_header("Content-Type",kind);self.send_header("Content-Length",str(len(body)))
        self.send_header("Cache-Control","no-store");self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Referrer-Policy","strict-origin-when-cross-origin")
        self.end_headers();self.wfile.write(body)
    def loopback(self): return self.client_address[0] in ("127.0.0.1","::1")
    def role(self): return self.server.party.role(self.headers.get("X-Party-Token",""))
    def host_ok(self):
        host=self.headers.get("Host","").split(":")[0].lower()
        return host in self.server.allowed_hosts
    def do_GET(self):
        if not self.host_ok(): return self.reply(403,{"error":"Unrecognised host. Use the displayed LAN IP."})
        p=urlparse(self.path); role=self.role(); party=self.server.party
        try:
            if p.path in ("/","/guest","/tv"):
                if p.path=="/tv" and not self.loopback(): return self.reply(403,{"error":"Open TV display on the NUC itself."})
                return self.reply(200,(BASE/"index.html").read_bytes(),"text/html; charset=utf-8")
            if p.path in ("/app.js","/cdg.js","/style.css"):
                return self.reply(200,(BASE/p.path[1:]).read_bytes(),"text/css" if p.path.endswith("css") else "application/javascript")
            if p.path=="/api/info": return self.reply(200,{"version":VERSION,"url":self.server.lan_url})
            if p.path=="/api/state":
                if self.loopback() and parse_qs(p.query).get("tv")==["1"]: role="tv"
                if not role: return self.reply(401,{"error":"Sign in first."})
                with party.lock: return self.reply(200,party.state(role))
            if p.path=="/api/search":
                if role not in ("host","guest"): return self.reply(401,{"error":"Sign in first."})
                query=parse_qs(p.query).get("q",[""])[0].casefold().split()[:12]
                matches=[public_song(s) for s in party.catalog.values() if all(w in (s["title"]+" "+s["artist"]+" "+s["code"]).casefold() for w in query)]
                matches.sort(key=lambda s:(s["artist"].casefold(),s["title"].casefold(),s["code"]))
                return self.reply(200,{"songs":matches[:100],"total":len(matches)})
            if p.path.startswith("/media/"):
                if not self.loopback(): return self.reply(403,{"error":"Playback is restricted to the TV NUC."})
                _,_,kind,ident=p.path.split("/")
                if kind not in ("audio","cdg","break"): return self.reply(404,{"error":"Not found."})
                song=(party.breaks if kind=="break" else party.catalog).get(ident)
                f=song.get("audio" if kind=="break" else kind) if song else None
                if not f or not f.is_file(): return self.reply(404,{"error":"File not found."})
                return self.serve_media(f)
            return self.reply(404,{"error":"Not found."})
        except (BrokenPipeError,ConnectionResetError): pass
        except (ValueError,OSError): self.reply(400,{"error":"Could not read requested item."})
    def serve_media(self,f):
        size=f.stat().st_size; start=0;end=size-1;r=self.headers.get("Range");code=200
        if r:
            m=re.fullmatch(r"bytes=(\d*)-(\d*)",r)
            if not m or not (m[1] or m[2]): self.send_error(416);return
            if not m[1]: start=max(0,size-int(m[2]))
            else: start=int(m[1]);end=min(end,int(m[2])) if m[2] else end
            if start>end or start>=size: self.send_error(416);return
            code=206
        self.send_response(code);self.send_header("Content-Type",mimetypes.guess_type(str(f))[0] or "application/octet-stream")
        self.send_header("Accept-Ranges","bytes"); self.send_header("Content-Length",str(end-start+1))
        if code==206:self.send_header("Content-Range",f"bytes {start}-{end}/{size}")
        self.end_headers()
        with f.open("rb") as stream:
            stream.seek(start);left=end-start+1
            while left:
                block=stream.read(min(128*1024,left))
                if not block:break
                self.wfile.write(block);left-=len(block)
    def do_POST(self):
        if not self.host_ok(): return self.reply(403,{"error":"Unrecognised host."})
        origin=self.headers.get("Origin")
        if origin and origin!="http://"+self.headers.get("Host",""): return self.reply(403,{"error":"Cross-origin request refused."})
        if self.headers.get("Content-Type","").split(";")[0]!="application/json":return self.reply(415,{"error":"JSON required."})
        try:
            n=int(self.headers.get("Content-Length","0"))
            if not 0<n<=16384:raise ValueError("Invalid request size.")
            b=json.loads(self.rfile.read(n));p=self.server.party
            if not isinstance(b,dict):raise ValueError("Invalid request.")
            with p.lock:
                if self.path=="/api/login":
                    return self.reply(200,{"token":p.login(b.get("role"),b.get("code"),self.client_address[0])})
                if self.path=="/api/tv":
                    if not self.loopback():raise PermissionError("TV must be local.")
                    p.tv_at=time.monotonic();p.tv_status=str(b.get("status","Ready"))[:100];p.tv_error=str(b.get("error",""))[:250]
                    if b.get("ended") and p.current and b.get("ended")==p.current["id"] and b.get("revision")==p.revision and p.mode=="playing":p.finish("completed")
                elif self.path=="/api/request":
                    if self.role() not in ("guest","host"):raise PermissionError("Sign in first.")
                    p.add(b)
                elif self.path=="/api/action":
                    if self.role()!="host":raise PermissionError("Host access required.")
                    p.action(b)
                else:return self.reply(404,{"error":"Not found."})
            return self.reply(200,{"ok":True})
        except PermissionError as e:return self.reply(403,{"error":str(e)})
        except (ValueError,TypeError,KeyError) as e:return self.reply(400,{"error":str(e)})
        except OSError:return self.reply(500,{"error":"Could not save party state. Check disk access."})
def main():
    ap=argparse.ArgumentParser();ap.add_argument("--root");ap.add_argument("--breaks");ap.add_argument("--port",type=int,default=8765);ap.add_argument("--bind",default="0.0.0.0");ap.add_argument("--lan-ip");ap.add_argument("--no-browser",action="store_true");ap.add_argument("--data",default=str(BASE/"data"));args=ap.parse_args()
    cfg=Path(args.data)/"config.json"
    try: data=json.loads(cfg.read_text())
    except (OSError,ValueError):data={}
    root=args.root or data.get("root") or input("Folder containing the Sunfly MP3 + CDG files: ").strip().strip('"')
    if not Path(root).is_dir():raise SystemExit("Karaoke folder not found.")
    breaks=args.breaks if args.breaks is not None else data.get("breaks")
    if breaks is None:breaks=input("Optional folder of background music MP3s (Enter to skip): ").strip().strip('"')
    cfg.parent.mkdir(parents=True,exist_ok=True)
    cfg.write_text(json.dumps({"root":root,"breaks":breaks},indent=2))
    print("Scanning your library…",flush=True);catalog=scan(root);music=scan(breaks,False)
    ip=args.lan_ip or lan_ip(); pin=str(secrets.randbelow(90000000)+10000000); guest=str(secrets.randbelow(900000)+100000)
    server=Server((args.bind,args.port),Handler)
    server.party=Party(catalog,music,Path(args.data)/"party.json",pin,guest)
    server.lan_url=f"http://{ip}:{server.server_port}"
    server.allowed_hosts={ip,"127.0.0.1","localhost",socket.gethostname().lower()}
    print(f"HomeHub Karaoke {VERSION}\n{len(catalog)} karaoke tracks • {len(music)} background tracks\nHost: {server.lan_url}/\nHost PIN: {pin}\nGuest: {server.lan_url}/guest • Code: {guest}\nTV: http://127.0.0.1:{server.server_port}/tv\nKeep this window open. Ctrl+C to stop.",flush=True)
    if not args.no_browser:threading.Timer(0.6,lambda:webbrowser.open(f"http://127.0.0.1:{server.server_port}/tv")).start()
    try: server.serve_forever()
    except KeyboardInterrupt: print("\nStopped.")
    finally: server.server_close()
if __name__=="__main__":main()
