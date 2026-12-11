import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,rmSync,writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {MemoryRepository} from "../classes/memory.mjs";
import {JsonRepository} from "../classes/json.mjs";
import {SQLiteRepository} from "../classes/sqlite.mjs";
import {ProductService,NotFoundError} from "../onion/application/service.mjs";
import {ValidationError} from "../onion/domain/product.mjs";
const data={name:"Тест",price_cents:0,quantity:0};
for (const [name,factory] of Object.entries({memory:()=>new MemoryRepository(),json:d=>new JsonRepository(join(d,"data.json")),sqlite:d=>new SQLiteRepository(join(d,"data.sqlite"))})) {
    test(`${name}: CRUD и общий контракт`,()=>{
        const dir=mkdtempSync(join(tmpdir(),"crud-"));
        try {
            const r=factory(dir); assert.equal(r.getAll().length,3);
            const p=r.create(data); assert.equal(p.id,4); assert.deepEqual(r.getById(p.id),p);
            p.name="Изменено извне"; assert.equal(r.getById(p.id).name,"Тест");
            assert.equal(r.search("КЛАВ").length,1);
            assert.equal(r.update(999,data),false); assert.equal(r.update(p.id,{...data,quantity:9}),true);
            assert.equal(r.getById(p.id).quantity,9); assert.equal(r.remove(p.id),true); assert.equal(r.remove(p.id),false); assert.equal(r.getById(p.id),null);
            assert.ok(r.create(data).id>p.id); assert.throws(()=>r.create({...data,quantity:NaN})); assert.throws(()=>r.getById(0));
            const service=new ProductService(r); assert.throws(()=>service.getById(999),NotFoundError); assert.throws(()=>service.create({...data,price_cents:-1}),ValidationError);
            const x=service.create(data); service.patch(x.id,{quantity:7}); service.patch(x.id,{quantity:0}); assert.equal(service.getById(x.id).quantity,0);
            assert.throws(()=>service.patch(x.id,{id:5}),ValidationError); assert.equal(service.getPage(1,2).items.length,2);
            if(name!=="memory") assert.deepEqual(factory(dir).getById(x.id),service.getById(x.id));
        } finally {rmSync(dir,{recursive:true,force:true});}
    });
}
test("повреждённый JSON не превращается в пустой список",()=>{
    const dir=mkdtempSync(join(tmpdir(),"crud-"));
    try {const file=join(dir,"data.json"), r=new JsonRepository(file); writeFileSync(file,"{"); assert.throws(()=>r.getAll(),SyntaxError);} finally {rmSync(dir,{recursive:true,force:true});}
});
test("сервис можно тестировать без хранилища",()=>{
    const fake={create:p=>({id:9,...p}),getAll:()=>[],getById:()=>null,search:()=>[],update:()=>false,remove:()=>false};
    assert.equal(new ProductService(fake).create(data).id,9);
});


// Новые уроки: проверяем, зачем понадобились классы и отдельный сервис.
import { ProductService as LayeredService, BusinessError } from "../layered/service.mjs";
import { toProductDto } from "../onion/application/dto.mjs";

test("два экземпляра класса не меняют данные друг друга", () => {
    const first = new MemoryRepository();
    const second = new MemoryRepository();
    first.remove(1);
    assert.equal(first.getAll().length, 2);
    assert.equal(second.getAll().length, 3);
});

test("сервис защищает бизнес-правило удаления", () => {
    const repository = new MemoryRepository();
    const service = new LayeredService(repository);
    const product = service.create({ ...data, quantity: 5 });
    assert.throws(() => service.remove(product.id), BusinessError);
    assert.equal(repository.getById(product.id).quantity, 5);
    service.update(product.id, { ...product, quantity: 0 });
    service.remove(product.id);
    assert.equal(repository.getById(product.id), null);
});

test("DTO не возвращает внутреннее поле", () => {
    const dto = toProductDto({ id: 1, ...data, internal_note: "Служебное поле" });
    assert.equal(Object.hasOwn(dto, "internal_note"), false);
    assert.deepEqual(dto, { id: 1, ...data });
});
