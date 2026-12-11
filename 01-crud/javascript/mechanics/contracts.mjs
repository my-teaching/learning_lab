import { MemoryRepository } from "../classes/memory.mjs";

const data = { name: "Наушники", price_cents: 350000, quantity: 10 };
const repository = new MemoryRepository();

// CREATE: эти функции — альтернативные контракты, а не этапы одной вставки.
function createVoid(data) {
    repository.create(data);
}
function createId(data) {
    const product = repository.create(data);
    return product.id;
}
function createObject(data) {
    return repository.create(data);
}
function createBool(data) {
    repository.create(data);
    return true; // При сбое create выбросит исключение, а не вернёт false.
}

// READ: отсутствие одной записи и пустой список — разные результаты.
function readOne(id) {
    return repository.getById(id);
}
function readAll() {
    return repository.getAll();
}

// UPDATE: в памяти после изменения можно прочитать новую карточку.
function updateObject(id, data) {
    if (!repository.update(id, data)) {
        return null;
    }
    return repository.getById(id);
}
function updateCount(id, data) {
    return Number(repository.update(id, data)); // 0 или 1 для одного ID.
}

// DELETE: иногда вызывающему важна карточка, которая была удалена.
function deleteObject(id) {
    const oldProduct = repository.getById(id);
    if (oldProduct === null) {
        return null;
    }
    repository.remove(id);
    return oldProduct;
}
function deleteResult(id) {
    if (repository.remove(id)) {
        return { ok: true, value: id };
    }
    return { ok: false, error: { code: "NOT_FOUND", message: "Товар не найден" } };
}
function deleteStatus(id) {
    return repository.remove(id) ? "DELETED" : "NOT_FOUND";
}
function deleteVoid(id) {
    if (!repository.remove(id)) {
        throw new Error("Товар не найден");
    }
}

// Каждая строка Create добавляет один отдельный товар.
console.log("Create без return:", createVoid(data)); // undefined
console.log("Create ID:", createId(data));            // 5
console.log("Create объект:", createObject(data));    // id 6
console.log("Create bool:", createBool(data));         // true
console.log("Read:", readOne(1));
console.log("Read нет записи:", readOne(999));         // null
console.log("Read all:", readAll().length);            // 7
console.log("Update bool:", repository.update(1, data));
console.log("Update объект:", updateObject(2, data));
console.log("Update количество:", updateCount(999, data)); // 0
console.log("Delete объект:", deleteObject(3));
console.log("Delete bool:", repository.remove(4));
console.log("Delete Result:", deleteResult(5), deleteResult(999));
console.log("Delete статус:", deleteStatus(6), deleteStatus(999));
console.log("Delete количество:", Number(repository.remove(999)));
try {
    deleteVoid(999);
} catch (error) {
    console.log("Delete исключение:", error.message);
}

// Promise — оболочка результата асинхронного метода, а не ID или объект.
async function createAsync(data) {
    return repository.create(data);
}
console.log("После await:", await createAsync(data));
