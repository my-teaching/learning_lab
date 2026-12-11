import {createServer} from "node:http";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {makeService} from "../../javascript/onion/composition.mjs";
import {NotFoundError} from "../../javascript/onion/application/service.mjs";
import {ValidationError} from "../../javascript/onion/domain/product.mjs";
const storage=process.argv[2]??"memory";
const port=Number(process.argv[3]??3000);
const service=makeService(storage,fileURLToPath(new URL("./runtime/js/",import.meta.url)));
const files={"/":"index.html","/app.js":"app.js","/style.css":"style.css"};
const types={"/":"text/html","/app.js":"text/javascript","/style.css":"text/css"};
function send(res,status,value,headers={}) {
    res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...headers});
    res.end(status===204?undefined:JSON.stringify(value));
}
async function body(req) {
    if(!(req.headers["content-type"]??"").startsWith("application/json"))throw new ValidationError("Ожидается JSON");
    let chunks=[], length=0;
    for await(const chunk of req){length+=chunk.length;if(length>32768)throw new ValidationError("Слишком большой запрос");chunks.push(chunk);}
    try{return JSON.parse(Buffer.concat(chunks).toString("utf8"));}catch{throw new ValidationError("Некорректный JSON");}
}
createServer(async(req,res)=>{
    try {
        const url=new URL(req.url,"http://localhost"), path=url.pathname, method=req.method;
        if(method==="GET"&&Object.hasOwn(files,path)){
            res.writeHead(200,{"Content-Type":types[path]+"; charset=utf-8"});return res.end(readFileSync(new URL(files[path],import.meta.url)));
        }
        if(method==="GET"&&path==="/api/info")return send(res,200,{language:"JavaScript",storage});
        if(path==="/api/products") {
            if(method==="GET")return send(res,200,url.searchParams.has("q")?service.search(url.searchParams.get("q")):service.getAll());
            if(method==="POST"){const p=service.create(await body(req));return send(res,201,p,{Location:`/api/products/${p.id}`});}
            return send(res,405,{error:"Метод не поддерживается"});
        }
        const match=path.match(/^\/api\/products\/([^/]+)$/);
        if(match){const id=Number(match[1]);if(!/^[1-9]\d*$/.test(match[1]))throw new ValidationError("Некорректный ID");
            if(method==="GET")return send(res,200,service.getById(id));
            if(method==="PUT") {service.update(id,await body(req));return send(res,204);}
            if(method==="PATCH") {service.patch(id,await body(req));return send(res,204);}
            if(method==="DELETE") {service.remove(id);return send(res,204);}
            return send(res,405,{error:"Метод не поддерживается"});
        }
        return send(res,404,{error:"Маршрут не найден"});
    } catch(e){
        const status=e instanceof NotFoundError?404:e instanceof ValidationError?400:500;
        if(status===500)console.error(e);
        if(!res.headersSent)send(res,status,{error:status===500?"Ошибка хранилища":e.message});else res.end();
    }
}).listen(port,"127.0.0.1",()=>console.log(`http://127.0.0.1:${port} (${storage})`));
