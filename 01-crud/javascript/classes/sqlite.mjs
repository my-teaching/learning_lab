import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const SEED = [
    { id: 1, name: "Клавиатура", price_cents: 250000, quantity: 15 },
    { id: 2, name: "Мышь", price_cents: 150000, quantity: 30 },
    { id: 3, name: "Монитор", price_cents: 2200000, quantity: 8 }
];

// Проверки общие для Create и Update. Не принимаем чужой ID из data.
const MAX_ID = 2147483647;
function checkId(id) {
    if (!Number.isInteger(id) || id < 1 || id > MAX_ID) {
        throw new RangeError("Некорректный ID");
    }
}

function validate(data) {
    if (!data || typeof data.name !== "string") {
        throw new TypeError("Требуется название товара");
    }
    const name = data.name.trim();
    if (!name || [...name].length > 100) {
        throw new RangeError("Название: от 1 до 100 символов");
    }
    if (!Number.isInteger(data.price_cents) || data.price_cents < 0 || data.price_cents > 1000000000) {
        throw new RangeError("Некорректная цена в копейках");
    }
    if (!Number.isInteger(data.quantity) || data.quantity < 0 || data.quantity > 1000000) {
        throw new RangeError("Некорректный остаток");
    }
    return { name, price_cents: data.price_cents, quantity: data.quantity };
}

const SCHEMA = `CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT CHECK(id BETWEEN 1 AND 2147483647),
    name TEXT NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 100),
    price_cents INTEGER NOT NULL CHECK(typeof(price_cents)='integer' AND price_cents BETWEEN 0 AND 1000000000),
    quantity INTEGER NOT NULL CHECK(typeof(quantity)='integer' AND quantity BETWEEN 0 AND 1000000)
);`;
// Открываем соединение только на время одной операции.
function withDb(file, action) {
    const db = new DatabaseSync(file);
    try {
        db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;");
        return action(db);
    } finally {
        db.close();
    }
}
function initDb(file) {
    mkdirSync(dirname(file), {recursive:true});
    withDb(file, db => {
        db.exec("BEGIN IMMEDIATE");
        try {
            const exists = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='products'").get();
            db.exec(SCHEMA);
            if (!exists) {
                const insert = db.prepare("INSERT INTO products(id,name,price_cents,quantity) VALUES(?,?,?,?)");
                for (const p of SEED) insert.run(p.id,p.name,p.price_cents,p.quantity);
            }
            db.exec("COMMIT");
        } catch (error) { db.exec("ROLLBACK"); throw error; }
    });
}

const DEFAULT_FILE = join(dirname(fileURLToPath(import.meta.url)), "runtime", "classes-sqlite.sqlite");

export class SQLiteRepository {
    constructor(file = DEFAULT_FILE) {
        this.file = file;
        initDb(file);
    }

    // CREATE
    create(data) {
        const p = validate(data);
        // RETURNING сразу отдаёт созданную запись.
        return withDb(this.file, db => {
            const statement = db.prepare(`
                INSERT INTO products (name, price_cents, quantity)
                VALUES (?, ?, ?)
                RETURNING *
            `);
            const row = statement.get(p.name, p.price_cents, p.quantity);
            return { ...row };
        });
    }

    // READ
    getAll() {
        return withDb(this.file, db => db.prepare("SELECT * FROM products ORDER BY id").all().map(p => ({...p})));
    }

    getById(id) {
        checkId(id);
        return withDb(this.file, db => {
            const row = db.prepare("SELECT * FROM products WHERE id=?").get(id);
            return row ? {...row} : null;
        });
    }

    search(query) {
        if (typeof query !== "string") throw new TypeError("Нужна строка");
        // Для одинакового поиска кириллицы используем JavaScript, а не SQLite NOCASE.
        return this.getAll().filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
    }

    // UPDATE
    update(id, data) {
        checkId(id);
        const p = validate(data);
        return withDb(this.file, db => {
            const statement = db.prepare(`
                UPDATE products SET name = ?, price_cents = ?, quantity = ?
                WHERE id = ?
            `);
            const result = statement.run(p.name, p.price_cents, p.quantity, id);
            return result.changes > 0;
        });
    }

    // DELETE
    remove(id) {
        checkId(id);
        return withDb(this.file, db => {
            const result = db.prepare("DELETE FROM products WHERE id = ?").run(id);
            return result.changes > 0;
        });
    }
}

// Проверочный сценарий запускается только при прямом запуске файла.
function demo(repo) {
    const product = repo.create({ name: "Наушники", price_cents: 350000, quantity: 10 });
    console.log("CREATE:", product);
    console.log("READ:", repo.getById(product.id));
    console.log("SEARCH:", repo.search("клав"));
    console.log("UPDATE:", repo.update(product.id, { ...product, quantity: 0 }));
    console.log("После Update:", repo.getById(product.id));
    console.log("DELETE:", repo.remove(product.id));
    console.log("После Delete:", repo.getById(product.id));
    console.table(repo.getAll());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) demo(new SQLiteRepository());
