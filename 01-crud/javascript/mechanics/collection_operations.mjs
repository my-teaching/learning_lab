import { MemoryRepository } from "../classes/memory.mjs";
import { productFields } from "../onion/domain/product.mjs";
import { randomUUID } from "node:crypto";

const repository = new MemoryRepository();

// CREATE MANY — проверяем весь пакет до первого добавления.
function createMany(items) {
    const valid = items.map(productFields);
    if (repository.nextId + valid.length - 1 > 2147483647) {
        throw new Error("Закончились ID");
    }
    return valid.map(product => repository.create(product));
}

// Дополнительные варианты READ. Предикат — функция, возвращающая bool.
function findOne(predicate) {
    return repository.getAll().find(predicate) ?? null;
}
function findMany(predicate) {
    return repository.getAll().filter(predicate);
}
function exists(id) {
    return repository.getById(id) !== null;
}
function count(predicate = () => true) {
    return findMany(predicate).length;
}

// UPDATE MANY — заранее готовим и проверяем все изменения.
function updateMany(predicate, transform) {
    const changes = findMany(predicate).map(product => [product.id, productFields(transform(product))]);
    let affected = 0;
    for (const [id, data] of changes) {
        if (repository.update(id, data)) affected += 1;
    }
    return affected;
}

// DELETE MANY — сначала выбираем нужные карточки, затем удаляем по ID.
function deleteMany(predicate) {
    let affected = 0;
    for (const product of findMany(predicate)) {
        if (repository.remove(product.id)) affected += 1;
    }
    return affected;
}

console.log("Пример UUID:", randomUUID());
console.log("CREATE MANY", createMany([
    { name: "Стол", price_cents: 50000, quantity: 0 },
    { name: "Стул", price_cents: 30000, quantity: 5 }
]));
console.log("FIND ONE", findOne(p => p.quantity === 0));
console.log("EXISTS", exists(1), "COUNT", count());
console.log("FILTER/SORT", findMany(p => p.price_cents < 300000).sort((a, b) => a.price_cents - b.price_cents || a.id - b.id));
console.log("UPDATE MANY", updateMany(p => p.quantity > 0, p => ({ ...p, quantity: p.quantity + 1 })));
console.log("DELETE MANY", deleteMany(p => p.quantity === 0));
// Массовый цикл не заменяет транзакцию базы данных.
