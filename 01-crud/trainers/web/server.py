# Запуск из 01-crud: python trainers/web/server.py sqlite 8000
import sys
from pathlib import Path
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlsplit, parse_qs
import json
import re
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT))
from python.onion.composition import make_service
from python.onion.application.service import NotFoundError
from python.onion.domain.product import ValidationError
HERE=Path(__file__).resolve().parent
STORAGE=sys.argv[1] if len(sys.argv)>1 else "memory"
PORT=int(sys.argv[2]) if len(sys.argv)>2 else 8000
service=make_service(STORAGE,HERE/"runtime"/"py")
FILES={"/":("index.html","text/html"),"/app.js":("app.js","text/javascript"),"/style.css":("style.css","text/css")}

class Handler(BaseHTTPRequestHandler):
    def respond(self,status,value=None,headers=None):
        self.send_response(status)
        self.send_header("Content-Type","application/json; charset=utf-8")
        self.send_header("Cache-Control","no-store")
        for k,v in (headers or {}).items(): self.send_header(k,v)
        self.end_headers()
        if status!=204: self.wfile.write(json.dumps(value,ensure_ascii=False).encode())
    def body(self):
        if not self.headers.get("Content-Type","").startswith("application/json"): raise ValidationError("Ожидается JSON")
        try:
            n=int(self.headers.get("Content-Length","0"))
            if not 0<n<=32768: raise ValueError()
            return json.loads(self.rfile.read(n))
        except (ValueError,UnicodeError): raise ValidationError("Некорректный JSON")
    def route(self):
        try:
            url=urlsplit(self.path); path=url.path; method=self.command
            if method=="GET" and path in FILES:
                filename,kind=FILES[path]; self.send_response(200); self.send_header("Content-Type",kind+"; charset=utf-8"); self.end_headers(); self.wfile.write((HERE/filename).read_bytes()); return
            if path=="/api/info" and method=="GET": return self.respond(200,{"language":"Python","storage":STORAGE})
            if path=="/api/products":
                if method=="GET":
                    query=parse_qs(url.query,keep_blank_values=True);return self.respond(200,service.search(query["q"][0]) if "q" in query else service.get_all())
                if method=="POST":
                    p=service.create(self.body());return self.respond(201,p,{"Location":f"/api/products/{p['id']}"})
                return self.respond(405,{"error":"Метод не поддерживается"})
            match=re.fullmatch(r"/api/products/([^/]+)",path)
            if match:
                if not re.fullmatch(r"[1-9][0-9]*",match[1]) or len(match[1])>10: raise ValidationError("Некорректный ID")
                i=int(match[1])
                if method=="GET": return self.respond(200,service.get_by_id(i))
                if method=="PUT": service.update(i,self.body());return self.respond(204)
                if method=="PATCH": service.patch(i,self.body());return self.respond(204)
                if method=="DELETE": service.remove(i);return self.respond(204)
                return self.respond(405,{"error":"Метод не поддерживается"})
            return self.respond(404,{"error":"Маршрут не найден"})
        except NotFoundError as e: self.respond(404,{"error":str(e)})
        except ValidationError as e: self.respond(400,{"error":str(e)})
        except Exception as e: print(type(e).__name__,e);self.respond(500,{"error":"Ошибка хранилища"})
    do_GET=do_POST=do_PUT=do_PATCH=do_DELETE=route

if __name__=="__main__":
    print(f"http://127.0.0.1:{PORT} ({STORAGE})",flush=True)
    with HTTPServer(("127.0.0.1",PORT),Handler) as server:
        try: server.serve_forever()
        except KeyboardInterrupt: pass
