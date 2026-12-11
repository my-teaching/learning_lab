import sqlite3
from pathlib import Path
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as db:
    db.row_factory = sqlite3.Row
    # 1. Создаём связанные таблицы в отдельной базе.
    script = Path(__file__).parents[2] / "data/relationships.sql"
    db.executescript(script.read_text(encoding="utf-8"))
    composition = db.execute("""
        SELECT p.name AS product, m.name AS material, pm.quantity
        FROM product_materials pm
        JOIN products p ON p.id = pm.product_id
        JOIN materials m ON m.id = pm.material_id
    """)
    print("Состав продукции:", [dict(row) for row in composition])

    # 2. Поступление материала. Один ключ запроса нельзя применить дважды.
    def supply(key, material_id, quantity):
        if not isinstance(key, str) or not key or type(material_id) is not int or material_id < 1:
            raise ValueError("Некорректный запрос")
        if type(quantity) is not int or quantity <= 0:
            raise ValueError("Некорректное количество")
        with db:
            db.execute("BEGIN IMMEDIATE")
            old = db.execute("SELECT * FROM supply_requests WHERE request_key = ?", (key,)).fetchone()
            if old:
                if old["material_id"] != material_id or old["quantity"] != quantity:
                    raise ValueError("Ключ уже использован для других данных")
                return False  # Повтор того же запроса, остаток уже изменён.
            db.execute("INSERT INTO supply_requests VALUES (?, ?, ?)", (key, material_id, quantity))
            db.execute("UPDATE materials SET quantity = quantity + ? WHERE id = ?", (quantity, material_id))
            return True

    print("SUPPLY", supply("request-1", 1, 5), supply("request-1", 1, 5))  # True, False
    print("Остаток", db.execute("SELECT quantity FROM materials WHERE id = 1").fetchone()[0])  # 15

    # 3. Внешний ключ не позволяет удалить поставщика с материалами.
    try:
        with db:
            db.execute("DELETE FROM suppliers WHERE id = ?", (1,))
    except sqlite3.IntegrityError as error:
        print("FK", error)
