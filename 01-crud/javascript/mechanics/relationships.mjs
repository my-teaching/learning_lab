import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

const db = new DatabaseSync(":memory:");
try {
    // 1. Создаём связанные таблицы в отдельной базе.
    db.exec(readFileSync(new URL("../../data/relationships.sql", import.meta.url), "utf8"));
    const composition = db.prepare(`
        SELECT p.name AS product, m.name AS material, pm.quantity
        FROM product_materials pm
        JOIN products p ON p.id = pm.product_id
        JOIN materials m ON m.id = pm.material_id
    `).all();
    console.log("Состав продукции:", composition);

    // 2. Поступление материала. Один ключ запроса нельзя применить дважды.
    function supply(key, id, quantity) {
        if (typeof key !== "string" || !key || !Number.isInteger(id) || id < 1 ||
            !Number.isInteger(quantity) || quantity <= 0) {
            throw new Error("Некорректный запрос");
        }
        db.exec("BEGIN IMMEDIATE");
        try {
            const old = db.prepare("SELECT * FROM supply_requests WHERE request_key = ?").get(key);
            if (old) {
                if (old.material_id !== id || old.quantity !== quantity) {
                    throw new Error("Ключ уже использован для других данных");
                }
                db.exec("COMMIT");
                return false; // Повтор того же запроса, остаток уже изменён.
            }
            db.prepare("INSERT INTO supply_requests VALUES (?, ?, ?)").run(key, id, quantity);
            db.prepare("UPDATE materials SET quantity = quantity + ? WHERE id = ?").run(quantity, id);
            db.exec("COMMIT");
            return true;
        } catch (error) {
            db.exec("ROLLBACK");
            throw error;
        }
    }
    console.log("SUPPLY", supply("request-1", 1, 5), supply("request-1", 1, 5)); // true, false
    console.log("Остаток", db.prepare("SELECT quantity FROM materials WHERE id = 1").get().quantity); // 15

    // 3. Внешний ключ не позволяет удалить поставщика с материалами.
    try {
        db.prepare("DELETE FROM suppliers WHERE id = ?").run(1);
    } catch (error) {
        console.log("FK", error.message);
    }
} finally {
    db.close();
}
