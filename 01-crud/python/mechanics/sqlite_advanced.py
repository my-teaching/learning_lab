import sqlite3
from contextlib import closing

# Дополнение. Всё выполняется в отдельной временной базе.
with closing(sqlite3.connect(":memory:")) as db:
    db.row_factory = sqlite3.Row
    db.executescript("""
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
    """)

    with db:
        # 1. Upsert — артикул уже есть, поэтому обновится существующая запись.
        cursor = db.execute("""
            INSERT INTO products (sku, name, quantity) VALUES (?, ?, ?)
            ON CONFLICT(sku) DO UPDATE SET name = excluded.name, quantity = excluded.quantity
            RETURNING *
        """, ("B", "Новый стул", 0))
        print("UPSERT", dict(cursor.fetchone()))
        cursor.close()

        # 2. Массовое изменение, логическое удаление, страница и восстановление.
        bulk = db.execute("UPDATE products SET quantity = quantity + 1 WHERE deleted = 0")
        print("BULK", bulk.rowcount)
        db.execute("UPDATE products SET deleted = 1 WHERE id = ?", (2,))
        active = db.execute("SELECT * FROM products WHERE deleted = 0 ORDER BY id LIMIT ? OFFSET ?", (10, 0))
        print("ACTIVE", [dict(row) for row in active])
        db.execute("UPDATE products SET deleted = 0 WHERE id = ?", (2,))

        # 3. Устаревшая версия не должна затереть новые данные.
        sql = "UPDATE products SET name = ?, version = version + 1 WHERE id = ? AND version = ?"
        print("VERSION", db.execute(sql, ("Стол 2", 1, 1)).rowcount,
              db.execute(sql, ("Стол 3", 1, 1)).rowcount)

    # 4. Продажа: остаток и история изменяются в одной транзакции.
    def sell(product_id, quantity, fail=False):
        if type(quantity) is not int or quantity <= 0:
            raise ValueError("Некорректное количество")
        with db:
            db.execute("BEGIN IMMEDIATE")
            cursor = db.execute("""
                UPDATE products SET quantity = quantity - ?
                WHERE id = ? AND quantity >= ? AND deleted = 0
            """, (quantity, product_id, quantity))
            if cursor.rowcount == 0:
                raise ValueError("Нет остатка")
            # fail намеренно нарушает CHECK в журнале.
            db.execute("INSERT INTO movements (product_id, quantity) VALUES (?, ?)",
                       (product_id, 0 if fail else quantity))

    sell(1, 3)
    before = db.execute("SELECT quantity FROM products WHERE id = 1").fetchone()[0]
    try:
        sell(1, 2, True)
    except sqlite3.IntegrityError as error:
        print("ROLLBACK", error)
    after = db.execute("SELECT quantity FROM products WHERE id = 1").fetchone()[0]
    print("Остаток до и после ошибки", before, after)  # 8, 8
    with db:
        cursor = db.execute("DELETE FROM products WHERE id = ? RETURNING *", (2,))
        print("DELETE RETURNING", dict(cursor.fetchone()))
        cursor.close()
