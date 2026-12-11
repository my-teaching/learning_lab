from pathlib import Path
from copy import deepcopy
import json
import os
from uuid import uuid4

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


def read_state(file):
    state = json.loads(file.read_text(encoding="utf-8"))
    if not isinstance(state, dict) or not isinstance(state.get("products"), list) or type(state.get("next_id")) is not int or not 1 <= state["next_id"] <= MAX_ID + 1:
        raise ValueError("Повреждён формат хранилища")
    ids = set()
    for p in state["products"]:
        check_id(p["id"])
        validate(p)
        if p["id"] in ids or p["id"] >= state["next_id"]:
            raise ValueError("Некорректные ID в JSON")
        ids.add(p["id"])
    return state

def write_state(file, state):
    # Сначала пишем временный файл, затем заменяем основной.
    temp = file.with_name(f"{file.name}.{uuid4()}.tmp")
    try:
        with temp.open("x", encoding="utf-8") as stream:
            json.dump(state, stream, ensure_ascii=False, indent=2)
        os.replace(temp, file)
    finally:
        temp.unlink(missing_ok=True)

def init_file(file):
    file.parent.mkdir(parents=True, exist_ok=True)
    if not file.exists():
        write_state(file, {"next_id": 4, "products": deepcopy(SEED)})

DEFAULT_FILE = Path(__file__).parent / "runtime" / "classes-json.json"

class JsonRepository:
    def __init__(self, file=DEFAULT_FILE):
        self.file = Path(file)
        init_file(self.file)

    # CREATE
    def create(self, data):
        fields = validate(data)
        state = read_state(self.file)
        if state["next_id"] > MAX_ID:
            raise ValueError("Закончились ID")
        product = {"id": state["next_id"], **fields}
        state["next_id"] += 1
        state["products"].append(product)
        write_state(self.file, state)
        return product.copy()

    # READ
    def get_all(self):
        return [p.copy() for p in read_state(self.file)["products"]]

    def get_by_id(self, product_id):
        check_id(product_id)
        return next((p.copy() for p in read_state(self.file)["products"] if p["id"] == product_id), None)

    def search(self, query):
        if not isinstance(query, str):
            raise ValueError("Нужна строка")
        return [p for p in self.get_all() if query.lower() in p["name"].lower()]

    # UPDATE
    def update(self, product_id, data):
        check_id(product_id)
        fields = validate(data)
        state = read_state(self.file)
        for index, product in enumerate(state["products"]):
            if product["id"] == product_id:
                state["products"][index] = {"id": product_id, **fields}
                write_state(self.file, state)
                return True
        return False

    # DELETE
    def remove(self, product_id):
        check_id(product_id)
        state = read_state(self.file)
        for index, product in enumerate(state["products"]):
            if product["id"] == product_id:
                del state["products"][index]
                write_state(self.file, state)
                return True
        return False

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
    demo(JsonRepository())
