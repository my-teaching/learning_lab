// 1. Исходные данные. После перезапуска они восстановятся.
const products = [{ id: 1, name: "Мышь", price_cents: 150000, quantity: 3 }];
let nextId = 2;

// 2. Проверки. Пока вся программа находится в одном файле.
function validate(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("Ожидается объект товара");
    }
    if (typeof data.name !== "string" || !data.name.trim()) {
        throw new Error("Введите название");
    }
    if (!Number.isSafeInteger(data.price_cents) || data.price_cents < 0) {
        throw new Error("Цена должна быть целым неотрицательным числом");
    }
    if (!Number.isSafeInteger(data.quantity) || data.quantity < 0) {
        throw new Error("Количество должно быть целым неотрицательным числом");
    }
    return { name: data.name.trim(), price_cents: data.price_cents, quantity: data.quantity };
}

function checkId(id) {
    if (!Number.isSafeInteger(id) || id < 1) {
        throw new Error("ID должен быть положительным целым числом");
    }
}

function mergeChanges(product, changes) {
    if (!changes || typeof changes !== "object" || Array.isArray(changes)) {
        throw new Error("Ожидается объект изменений");
    }
    // Разрешаем менять только эти поля. ID остаётся прежним.
    for (const key of Object.keys(changes)) {
        if (!["name", "price_cents", "quantity"].includes(key)) {
            throw new Error("Неизвестное поле: " + key);
        }
    }
    return validate({ ...product, ...changes });
}

// 3. CREATE — возвращаем созданную карточку с ID.
function create(data) {
    const fields = validate(data);
    const product = { id: nextId++, ...fields };
    products.push(product);
    return { ...product };
}

// 4. READ — список или один товар.
function getAll() {
    return products.map(product => ({ ...product }));
}

function getById(id) {
    checkId(id);
    const product = products.find(product => product.id === id);
    return product ? { ...product } : null;
}

// 5. UPDATE — возвращаем изменённый товар или null.
function update(id, changes) {
    const product = getById(id);
    if (product === null) return null;
    const updated = { id, ...mergeChanges(product, changes) };
    const index = products.findIndex(product => product.id === id);
    products[index] = updated;
    return { ...updated };
}

// 6. DELETE — true, если нашли и удалили, иначе false.
function remove(id) {
    checkId(id);
    const index = products.findIndex(product => product.id === id);
    if (index === -1) return false;
    products.splice(index, 1);
    return true;
}

// 7. Проверка работы.
// Один сценарий: Create → Read → Update → Delete.
const product = create({ name: "Лампа", price_cents: 250000, quantity: 5 });
console.log("Create:", product);
console.log("Read:", getById(product.id));
console.log("Update:", update(product.id, { quantity: 0 }));
console.log("Delete:", remove(product.id));
console.log("Read после удаления:", getById(product.id)); // null
console.log("Delete повторно:", remove(product.id));     // false

// Каждый ошибочный опыт ловим отдельно, чтобы следующий всё равно выполнился.
try {
    create({ name: "Лампа", price_cents: NaN, quantity: 5 });
} catch (error) {
    console.log("Ошибка:", error.message);
}
try {
    update(1, { price_cents: -1 });
} catch (error) {
    console.log("Ошибка:", error.message);
}
console.log("Итог:", getAll()); // Осталась исходная мышь без изменений.
