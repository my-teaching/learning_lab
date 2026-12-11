import { DatabaseSync } from "node:sqlite";

// Дополнение. Всё выполняется в отдельной временной базе.
const db = new DatabaseSync(":memory:");
try {
    db.exec(`
        PRAGMA foreign_keys = ON;
        CREATE TABLE products (
            id INTEGER PRIMARY KEY,
            sku TEXT UNIQUE,
            name TEXT NOT NULL,
            quantity INTEGER CHECK (quantity >= 0),
            deleted INTEGER DEFAULT 0,
            version INTEGER DEFAULT 1
        );
        CREATE TABLE movements (
            id INTEGER PRIMARY KEY,
            product_id INTEGER REFERENCES products(id),
            quantity INTEGER CHECK (quantity > 0)
        );
        INSERT INTO products VALUES (1,'A','Стол',10,0,1), (2,'B','Стул',0,0,1);
    `);

    // 1. Upsert — артикул уже есть, поэтому обновится существующая запись.
    const upsert = db.prepare(`
        INSERT INTO products (sku, name, quantity) VALUES (?, ?, ?)
        ON CONFLICT(sku) DO UPDATE SET name = excluded.name, quantity = excluded.quantity
        RETURNING *
    `);
    console.log("UPSERT", upsert.get("B", "Новый стул", 0));

    // 2. Массовое изменение, логическое удаление, страница и восстановление.
    const bulk = db.prepare("UPDATE products SET quantity = quantity + 1 WHERE deleted = 0").run();
    console.log("BULK", bulk.changes);
    db.prepare("UPDATE products SET deleted = 1 WHERE id = ?").run(2);
    const active = db.prepare("SELECT * FROM products WHERE deleted = 0 ORDER BY id LIMIT ? OFFSET ?").all(10, 0);
    console.log("ACTIVE", active);
    db.prepare("UPDATE products SET deleted = 0 WHERE id = ?").run(2);

    // 3. Устаревшая версия не должна затереть новые данные.
    const update = db.prepare("UPDATE products SET name = ?, version = version + 1 WHERE id = ? AND version = ?");
    console.log("VERSION", update.run("Стол 2", 1, 1).changes, update.run("Стол 3", 1, 1).changes);

    // 4. Продажа: остаток и история изменяются в одной транзакции.
    function sell(id, quantity, fail = false) {
        if (!Number.isInteger(quantity) || quantity <= 0) {
            throw new Error("Некорректное количество");
        }
        db.exec("BEGIN IMMEDIATE");
        try {
            const result = db.prepare(`
                UPDATE products SET quantity = quantity - ?
                WHERE id = ? AND quantity >= ? AND deleted = 0
            `).run(quantity, id, quantity);
            if (result.changes === 0) throw new Error("Нет остатка");
            // fail намеренно нарушает CHECK в журнале.
            db.prepare("INSERT INTO movements (product_id, quantity) VALUES (?, ?)").run(id, fail ? 0 : quantity);
            db.exec("COMMIT");
        } catch (error) {
            db.exec("ROLLBACK");
            throw error;
        }
    }
    sell(1, 3);
    const before = db.prepare("SELECT quantity FROM products WHERE id = 1").get().quantity;
    try {
        sell(1, 2, true);
    } catch (error) {
        console.log("ROLLBACK", error.message);
    }
    const after = db.prepare("SELECT quantity FROM products WHERE id = 1").get().quantity;
    console.log("Остаток до и после ошибки", before, after); // 8, 8
    console.log("DELETE RETURNING", db.prepare("DELETE FROM products WHERE id = ? RETURNING *").get(2));
} finally {
    db.close();
}
