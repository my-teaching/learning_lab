import { DatabaseSync } from "node:sqlite";
import { existsSync, mkdirSync, copyFileSync } from "node:fs";

// 1. Создаём рабочую копию готовой учебной базы.
const directory = new URL("./runtime/", import.meta.url);
const file = new URL("products.sqlite", directory);
mkdirSync(directory, { recursive: true });
if (!existsSync(file)) {
    copyFileSync(new URL("../../data/products.sqlite", import.meta.url), file);
}

// Одно подключение на весь короткий сценарий.
const db = new DatabaseSync(file);

// 2. CREATE — база сама выдаёт идентификатор.
function create(data) {
    const statement = db.prepare(`
        INSERT INTO products (name, price_cents, quantity)
        VALUES (?, ?, ?)
        RETURNING id, name, price_cents, quantity
    `);
    return statement.get(data.name, data.price_cents, data.quantity);
}

// 3. READ — вместо перебора массива выполняем SELECT.
function getAll() {
    return db.prepare("SELECT * FROM products ORDER BY id").all();
}

function getById(id) {
    return db.prepare("SELECT * FROM products WHERE id = ?").get(id) ?? null;
}

// 4. UPDATE — changes показывает количество затронутых строк.
function update(id, data) {
    const result = db.prepare(`
        UPDATE products
        SET name = ?, price_cents = ?, quantity = ?
        WHERE id = ?
    `).run(data.name, data.price_cents, data.quantity, id);
    return result.changes > 0;
}

// 5. DELETE — обязательно ограничиваем операцию по ID.
function remove(id) {
    const result = db.prepare("DELETE FROM products WHERE id = ?").run(id);
    return result.changes > 0;
}

// 6. Выполняем знакомый сценарий. Закрываем базу при любом исходе.
try {
    db.exec("PRAGMA foreign_keys = ON");
    const product = create({ name: "Наушники", price_cents: 350000, quantity: 10 });
    console.log("Создано:", product);
    console.log("Read:", getById(product.id));
    console.log("Update:", update(product.id, { ...product, quantity: 0 }));
    console.log("После Update:", getById(product.id));
    console.log("Delete:", remove(product.id));
    console.log("После Delete:", getById(product.id));
    console.table(getAll());
} finally {
    db.close();
}
