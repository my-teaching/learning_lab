from uuid import uuid4
from python.classes.memory import MemoryRepository
from python.onion.domain.product import product_fields

repository = MemoryRepository()


# CREATE MANY — проверяем весь пакет до первого добавления.
def create_many(items):
    valid = [product_fields(product) for product in items]
    if repository.next_id + len(valid) - 1 > 2147483647:
        raise ValueError("Закончились ID")
    return [repository.create(product) for product in valid]


# Дополнительные варианты READ. Предикат — функция, возвращающая bool.
def find_one(predicate):
    for product in repository.get_all():
        if predicate(product):
            return product
    return None


def find_many(predicate):
    return [p for p in repository.get_all() if predicate(p)]


def exists(product_id):
    return repository.get_by_id(product_id) is not None


def count(predicate=lambda p: True):
    return len(find_many(predicate))


# UPDATE MANY — заранее готовим и проверяем все изменения.
def update_many(predicate, transform):
    changes = [(p["id"], product_fields(transform(p))) for p in find_many(predicate)]
    affected = 0
    for product_id, data in changes:
        if repository.update(product_id, data):
            affected += 1
    return affected


# DELETE MANY — сначала выбираем карточки, затем удаляем по ID.
def delete_many(predicate):
    affected = 0
    for product in find_many(predicate):
        if repository.remove(product["id"]):
            affected += 1
    return affected


print("Пример UUID:", uuid4())
print("CREATE MANY", create_many([
    {"name": "Стол", "price_cents": 50000, "quantity": 0},
    {"name": "Стул", "price_cents": 30000, "quantity": 5},
]))
print("FIND ONE", find_one(lambda p: p["quantity"] == 0))
print("EXISTS", exists(1), "COUNT", count())
print("FILTER/SORT", sorted(find_many(lambda p: p["price_cents"] < 300000), key=lambda p: (p["price_cents"], p["id"])))
print("UPDATE MANY", update_many(lambda p: p["quantity"] > 0, lambda p: {**p, "quantity": p["quantity"] + 1}))
print("DELETE MANY", delete_many(lambda p: p["quantity"] == 0))
# Массовый цикл не заменяет транзакцию базы данных.
