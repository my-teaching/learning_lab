from python.classes.memory import MemoryRepository

repository = MemoryRepository()


class NotFoundError(LookupError):
    pass


# Вариант 1. Обычное отсутствие записи — не обязательно исключение.
def find(product_id):
    return repository.get_by_id(product_id)


# Вариант 2. Без товара дальнейший сценарий невозможен.
def find_or_throw(product_id):
    product = repository.get_by_id(product_id)
    if product is None:
        raise NotFoundError("Товар не найден")
    return product


# Вариант 3. Ожидаемые ошибки возвращаем в структурированном виде.
def find_result(text):
    try:
        product_id = int(text)
    except (ValueError, TypeError):
        return {"ok": False, "error": {"code": "INVALID_ID"}}
    if not 1 <= product_id <= 2147483647:
        return {"ok": False, "error": {"code": "INVALID_ID"}}
    product = repository.get_by_id(product_id)
    if product is None:
        return {"ok": False, "error": {"code": "NOT_FOUND"}}
    return {"ok": True, "value": product}


print("find(999):", find(999))
for value in ["", "abc", "0", "1", "999"]:
    print("Result:", repr(value), find_result(value))

# Ошибка возникает в функции, а обрабатывается в вызывающем коде.
try:
    print(find_or_throw(999))
except NotFoundError as error:
    print("Сообщение для пользователя:", error)
finally:
    print("Завершающая часть выполнится в любом случае")
