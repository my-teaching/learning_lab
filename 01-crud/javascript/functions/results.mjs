const products = [];
let nextId = 1;

// Общая операция добавления. ID выдаётся только один раз.
function insert(name) {
    if (typeof name !== "string" || name.trim() === "") {
        throw new Error("Введите название");
    }
    const product = { id: nextId, name: name.trim() };
    nextId += 1;
    products.push(product);
    return { ...product };
}

// Три альтернативных контракта Create.
function createWithoutResult(name) {
    insert(name);
}
function createAndGetId(name) {
    return insert(name).id;
}
function createAndGetObject(name) {
    return insert(name);
}

// Read: объект или отсутствие объекта.
function read(id) {
    const product = products.find(product => product.id === id);
    return product ? { ...product } : null;
}

// Update: возвращаем, удалось ли найти и изменить карточку.
function update(id, name) {
    if (typeof name !== "string" || name.trim() === "") {
        throw new Error("Введите название");
    }
    const product = products.find(product => product.id === id);
    if (!product) {
        return false;
    }
    product.name = name.trim();
    return true;
}

// Delete: возвращаем удалённую карточку, если она была.
function remove(id) {
    const index = products.findIndex(product => product.id === id);
    if (index === -1) {
        return null;
    }
    const removed = products.splice(index, 1);
    return removed[0];
}

// Каждая строка Create добавляет свой товар.
console.log("Без результата:", createWithoutResult("Стол")); // undefined
console.log("ID:", createAndGetId("Стул"));                    // 2
console.log("Объект:", createAndGetObject("Лампа"));            // id 3
console.log("Read:", read(2));
console.log("Update:", update(2, "Кресло"));                  // true
console.log("Update 99:", update(99, "Кресло"));               // false
console.log("Удалённая карточка:", remove(2));
console.log("Read после удаления:", read(2));                  // null
try {
    createAndGetId("");
} catch (error) {
    console.log("Ошибка:", error.message);
}
console.table(products); // Стол и лампа. Пустое название не сохранилось.
