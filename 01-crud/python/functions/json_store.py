import json
from pathlib import Path
import shutil

# 1. Подготовка файла. Эталон никогда не изменяем.
directory = Path(__file__).parent / "runtime"
directory.mkdir(exist_ok=True)
file = directory / "products.json"
if not file.exists():
    shutil.copyfile(Path(__file__).parents[2] / "data/products.json", file)


# 2. Общие функции чтения и сохранения JSON.
def load():
    with file.open("r", encoding="utf-8") as source:
        return json.load(source)


def save(state):
    # Простой учебный вариант для одного процесса.
    with file.open("w", encoding="utf-8") as target:
        json.dump(state, target, ensure_ascii=False, indent=2)


# 3. CREATE — счётчик ID тоже хранится в файле.
def create(data):
    state = load()
    product = {**data, "id": state["next_id"]}
    state["next_id"] += 1
    state["products"].append(product)
    save(state)
    return product


# 4. READ — чтение ничего не записывает в файл.
def get_all():
    return load()["products"]


def get_by_id(product_id):
    for product in get_all():
        if product["id"] == product_id:
            return product
    return None


# 5. UPDATE — читаем, меняем, сохраняем.
def update(product_id, data):
    state = load()
    for index, product in enumerate(state["products"]):
        if product["id"] == product_id:
            state["products"][index] = {**data, "id": product_id}
            save(state)
            return True
    return False


# 6. DELETE — сохраняем изменённый список.
def remove(product_id):
    state = load()
    for index, product in enumerate(state["products"]):
        if product["id"] == product_id:
            del state["products"][index]
            save(state)
            return True
    return False


# 7. Запуск. Новый ID при каждом запуске, даже после удаления.
try:
    product = create({"name": "Наушники", "price_cents": 350000, "quantity": 10})
    product_id = product["id"]
    print("Создано:", product)
    print("Read:", get_by_id(product_id))
    print("Update:", update(product_id, {**product, "quantity": 0}))
    print("После Update:", get_by_id(product_id))
    print("Delete:", remove(product_id))
    print("Все товары:", get_all())
    print("Файл:", file)
except (OSError, ValueError, KeyError) as error:
    print("Не удалось выполнить операцию:", error)
    raise SystemExit(1)
