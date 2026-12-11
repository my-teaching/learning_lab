import {makeService} from "../composition.mjs";
const service=makeService(process.argv[2]??"memory");
const p=service.create({name:"Учебный товар",price_cents:10000,quantity:3});
console.log("CREATE",p);
console.log("READ",service.getById(p.id));
service.patch(p.id,{quantity:0});
console.log("UPDATE",service.getById(p.id));
service.remove(p.id);
try { service.getById(p.id); } catch(error) { console.log(error.constructor.name,error.message); }
console.table(service.getAll());
