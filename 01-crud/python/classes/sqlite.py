from pathlib import Path
from copy import deepcopy
import sqlite3
from contextlib import contextmanager, closing

SEED = [
    {"id": 1, "name": "Клавиатура", "price_cents": 250000, "quantity": 15},
    {"id": 2, "name": "Мышь", "price_cents": 150000, "quantity": 30},
    {"id": 3, "name": "Монитор", "price_cents": 2200000, "quantity": 8},
]

# Проверки общие для Create и Update. Не принимаем чужой ID из data.
MAX_ID = 2147483647


def check_id(product_id):
    if type(product_id) is not int or not 1 <= product_id <= MAX_ID:
        raise ValueError("Некорректный ID")


def validate(data):
    if not isinstance(data, dict) or not isinstance(data.get("name"), str):
        raise ValueError("Требуется название товара")
    name = data["name"].strip()
    if not 1 <= len(name) <= 100:
        raise ValueError("Название: от 1 до 100 символов")
    price = data.get("price_cents")
    if type(price) is not int or not 0 <= price <= 1000000000:
        raise ValueError("Некорректная цена в копейках")
    quantity = data.get("quantity")
    if type(quantity) is not int or not 0 <= quantity <= 1000000:
        raise ValueError("Некорректный остаток")
    return {"name": name, "price_cents": price, "quantity": quantity}


SCHEMA = """CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT CHECK(id BETWEEN 1 AND 2147483647),
    name TEXT NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 100),
    price_cents INTEGER NOT NULL CHECK(typeof(price_cents)='integer' AND price_cents BETWEEN 0 AND 1000000000),
    quantity INTEGER NOT NULL CHECK(typeof(quantity)='integer' AND quantity BETWEEN 0 AND 1000000)
);"""

@contextmanager
def db_connection(file):
    # with conn управляет транзакцией, closing закрывает соединение.
    with closing(sqlite3.connect(file, timeout=3)) as conn:
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys=ON")
        with conn:
            yield conn

def init_db(file):
    file.parent.mkdir(parents=True, exist_ok=True)
    with db_connection(file) as conn:
        conn.execute("BEGIN IMMEDIATE")
        exists = conn.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='products'").fetchone()
        conn.execute(SCHEMA)
        if exists is None:
            conn.executemany("INSERT INTO products(id,name,price_cents,quantity) VALUES(?,?,?,?)", [(p["id"],p["name"],p["price_cents"],p["quantity"]) for p in SEED])

DEFAULT_FILE = Path(__file__).parent / "runtime" / "classes-sqlite.sqlite"

class SQLiteRepository:
    def __init__(self, file=DEFAULT_FILE):
        self.file = Path(file)
        init_db(self.file)

    # CREATE
    def create(self, data):
        p = validate(data)
        with db_connection(self.file) as conn:
            # RETURNING сразу отдаёт созданную запись.
            cursor = conn.execute("""
                INSERT INTO products (name, price_cents, quantity)
                VALUES (?, ?, ?) RETURNING *
            """, (p["name"], p["price_cents"], p["quantity"]))
            row = cursor.fetchone()
            cursor.close()
            return dict(row)

    # READ
    def get_all(self):
        with db_connection(self.file) as conn:
            return [dict(row) for row in conn.execute("SELECT * FROM products ORDER BY id")]

    def get_by_id(self, product_id):
        check_id(product_id)
        with db_connection(self.file) as conn:
            row = conn.execute("SELECT * FROM products WHERE id=?", (product_id,)).fetchone()
            return dict(row) if row is not None else None

    def search(self, query):
        if not isinstance(query, str):
            raise ValueError("Нужна строка")
        return [p for p in self.get_all() if query.lower() in p["name"].lower()]

    # UPDATE
    def update(self, product_id, data):
        check_id(product_id)
        p = validate(data)
        with db_connection(self.file) as conn:
            cursor = conn.execute("""
                UPDATE products SET name = ?, price_cents = ?, quantity = ?
                WHERE id = ?
            """, (p["name"], p["price_cents"], p["quantity"], product_id))
            return cursor.rowcount > 0

    # DELETE
    def remove(self, product_id):
        check_id(product_id)
        with db_connection(self.file) as conn:
            return conn.execute("DELETE FROM products WHERE id=?", (product_id,)).rowcount > 0

# Проверочный сценарий запускается только при прямом запуске файла.
def demo(repo):
    product = repo.create({"name": "Наушники", "price_cents": 350000, "quantity": 10})
    product_id = product["id"]
    print("CREATE:", product)
    print("READ:", repo.get_by_id(product_id))
    print("SEARCH:", repo.search("клав"))
    print("UPDATE:", repo.update(product_id, {**product, "quantity": 0}))
    print("После Update:", repo.get_by_id(product_id))
    print("DELETE:", repo.remove(product_id))
    print("После Delete:", repo.get_by_id(product_id))
    print("Все товары:", repo.get_all())


if __name__ == "__main__":
    demo(SQLiteRepository())
