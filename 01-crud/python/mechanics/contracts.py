from python.classes.memory import MemoryRepository
import asyncio

repository = MemoryRepository()
data = {"name": "Наушники", "price_cents": 350000, "quantity": 10}


# CREATE: это альтернативные контракты, а не этапы одной вставки.
def create_void(data):
    repository.create(data)


def create_id(data):
    product = repository.create(data)
    return product["id"]


def create_object(data):
    return repository.create(data)


def create_bool(data):
    repository.create(data)
    return True  # При сбое create выбросит исключение.


# READ: отсутствие записи и пустой список — разные результаты.
def read_one(product_id):
    return repository.get_by_id(product_id)


def read_all():
    return repository.get_all()


# UPDATE: в памяти после изменения можно прочитать новую карточку.
def update_object(product_id, data):
    if not repository.update(product_id, data):
        return None
    return repository.get_by_id(product_id)


def update_count(product_id, data):
    return int(repository.update(product_id, data))


# DELETE: иногда нужна карточка, которая была удалена.
def delete_object(product_id):
    product = repository.get_by_id(product_id)
    if product is None:
        return None
    repository.remove(product_id)
    return product


def delete_result(product_id):
    if repository.remove(product_id):
        return {"ok": True, "value": product_id}
    return {"ok": False, "error": {"code": "NOT_FOUND", "message": "Товар не найден"}}


def delete_status(product_id):
    return "DELETED" if repository.remove(product_id) else "NOT_FOUND"


def delete_void(product_id):
    if not repository.remove(product_id):
        raise LookupError("Товар не найден")


# Каждая строка Create добавляет один отдельный товар.
print("Create без return:", create_void(data))  # None
print("Create ID:", create_id(data))            # 5
print("Create объект:", create_object(data))    # id 6
print("Create bool:", create_bool(data))          # True
print("Read:", read_one(1))
print("Read нет записи:", read_one(999))          # None
print("Read all:", len(read_all()))               # 7
print("Update bool:", repository.update(1, data))
print("Update объект:", update_object(2, data))
print("Update количество:", update_count(999, data))  # 0
print("Delete объект:", delete_object(3))
print("Delete bool:", repository.remove(4))
print("Delete Result:", delete_result(5), delete_result(999))
print("Delete статус:", delete_status(6), delete_status(999))
print("Delete количество:", int(repository.remove(999)))
try:
    delete_void(999)
except LookupError as error:
    print("Delete исключение:", error)


# async def не превращает синхронное хранилище в неблокирующее.
async def create_async(data):
    return repository.create(data)


print("Асинхронный результат:", asyncio.run(create_async(data)))
