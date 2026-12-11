import sqlite3
from pathlib import Path
import shutil

# 1. Создаём рабочую копию готовой учебной базы.
directory = Path(__file__).parent / "runtime"
directory.mkdir(exist_ok=True)
file = directory / "products.sqlite"
if not file.exists():
    shutil.copyfile(Path(__file__).parents[2] / "data/products.sqlite", file)

# Одно подключение на весь короткий сценарий.
connection = sqlite3.connect(file)
connection.row_factory = sqlite3.Row


# 2. CREATE — база сама выдаёт идентификатор.
def create(data):
    with connection:
        cursor = connection.execute("""
            INSERT INTO products (name, price_cents, quantity)
            VALUES (?, ?, ?)
            RETURNING id, name, price_cents, quantity
        """, (data["name"], data["price_cents"], data["quantity"]))
        row = cursor.fetchone()
        cursor.close()
        return dict(row)


# 3. READ — вместо перебора списка выполняем SELECT.
def get_all():
    cursor = connection.execute("SELECT * FROM products ORDER BY id")
    return [dict(row) for row in cursor.fetchall()]


def get_by_id(product_id):
    cursor = connection.execute("SELECT * FROM products WHERE id = ?", (product_id,))
    row = cursor.fetchone()
    return dict(row) if row is not None else None


# 4. UPDATE — rowcount показывает количество затронутых строк.
def update(product_id, data):
    with connection:
        cursor = connection.execute("""
            UPDATE products
            SET name = ?, price_cents = ?, quantity = ?
            WHERE id = ?
        """, (data["name"], data["price_cents"], data["quantity"], product_id))
        return cursor.rowcount > 0


# 5. DELETE — обязательно ограничиваем операцию по ID.
def remove(product_id):
    with connection:
        cursor = connection.execute("DELETE FROM products WHERE id = ?", (product_id,))
        return cursor.rowcount > 0


# 6. with connection фиксирует изменения, но не закрывает базу.
try:
    connection.execute("PRAGMA foreign_keys = ON")
    product = create({"name": "Наушники", "price_cents": 350000, "quantity": 10})
    product_id = product["id"]
    print("Создано:", product)
    print("Read:", get_by_id(product_id))
    print("Update:", update(product_id, {**product, "quantity": 0}))
    print("После Update:", get_by_id(product_id))
    print("Delete:", remove(product_id))
    print("После Delete:", get_by_id(product_id))
    print("Все товары:", get_all())
finally:
    connection.close()
