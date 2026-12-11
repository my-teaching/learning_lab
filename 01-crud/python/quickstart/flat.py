# 1. Исходные данные. После перезапуска они восстановятся.
products = [{"id": 1, "name": "Мышь", "price_cents": 150000, "quantity": 3}]
next_id = 2


# 2. Проверки. Пока вся программа находится в одном файле.
def validate(data):
    if not isinstance(data, dict):
        raise ValueError("Ожидается словарь товара")
    name = data.get("name")
    price = data.get("price_cents")
    quantity = data.get("quantity")
    if not isinstance(name, str) or not name.strip():
        raise ValueError("Введите название")
    if type(price) is not int or price < 0:
        raise ValueError("Цена должна быть целым неотрицательным числом")
    if type(quantity) is not int or quantity < 0:
        raise ValueError("Количество должно быть целым неотрицательным числом")
    return {"name": name.strip(), "price_cents": price, "quantity": quantity}


def check_id(product_id):
    if type(product_id) is not int or product_id < 1:
        raise ValueError("ID должен быть положительным целым числом")


def merge_changes(product, changes):
    if not isinstance(changes, dict):
        raise ValueError("Ожидается словарь изменений")
    # Разрешаем менять только эти поля. ID остаётся прежним.
    for key in changes:
        if key not in ("name", "price_cents", "quantity"):
            raise ValueError(f"Неизвестное поле: {key}")
    return validate({**product, **changes})


# 3. CREATE — возвращаем созданную карточку с ID.
def create(data):
    global next_id
    fields = validate(data)
    product = {"id": next_id, **fields}
    next_id += 1
    products.append(product)
    return product.copy()


# 4. READ — список или один товар.
def get_all():
    return [product.copy() for product in products]


def get_by_id(product_id):
    check_id(product_id)
    for product in products:
        if product["id"] == product_id:
            return product.copy()
    return None


# 5. UPDATE — возвращаем изменённый товар или None.
def update(product_id, changes):
    product = get_by_id(product_id)
    if product is None:
        return None
    updated = {"id": product_id, **merge_changes(product, changes)}
    for index, product in enumerate(products):
        if product["id"] == product_id:
            products[index] = updated
            return updated.copy()


# 6. DELETE — True, если нашли и удалили, иначе False.
def remove(product_id):
    check_id(product_id)
    for index, product in enumerate(products):
        if product["id"] == product_id:
            products.pop(index)
            return True
    return False


# 7. Проверка работы.
product = create({"name": "Лампа", "price_cents": 250000, "quantity": 5})
print("Create:", product)
print("Read:", get_by_id(product["id"]))
print("Update:", update(product["id"], {"quantity": 0}))
print("Delete:", remove(product["id"]))
print("Read после удаления:", get_by_id(product["id"]))  # None
print("Delete повторно:", remove(product["id"]))        # False

# Каждый ошибочный опыт ловим отдельно, чтобы следующий всё равно выполнился.
try:
    create({"name": "Лампа", "price_cents": float("nan"), "quantity": 5})
except ValueError as error:
    print("Ошибка:", error)
try:
    update(1, {"price_cents": -1})
except ValueError as error:
    print("Ошибка:", error)
print("Итог:", get_all())  # Осталась исходная мышь без изменений.
