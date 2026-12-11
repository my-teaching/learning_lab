# 1. Теперь храним не числа, а карточки товаров.
products = [
    {"id": 1, "name": "Клавиатура", "price_cents": 250000, "quantity": 15},
    {"id": 2, "name": "Мышь", "price_cents": 150000, "quantity": 30},
    {"id": 3, "name": "Монитор", "price_cents": 2200000, "quantity": 8},
]
next_id = 4


# 2. CREATE — выдаём ID и возвращаем созданную карточку.
def create(data):
    global next_id
    product = {
        "id": next_id,
        "name": data["name"],
        "price_cents": data["price_cents"],
        "quantity": data["quantity"],
    }
    next_id += 1
    products.append(product)
    return product.copy()


# 3. READ — ID и индекс списка уже не одно и то же.
def get_all():
    return [product.copy() for product in products]


def get_by_id(product_id):
    for product in products:
        if product["id"] == product_id:
            return product.copy()
    return None


def search(query):
    found = []
    for product in get_all():
        if query.lower() in product["name"].lower():
            found.append(product)
    return found


# 4. UPDATE — ищем нужную карточку и заменяем её поля.
def update(product_id, data):
    for product in products:
        if product["id"] == product_id:
            product["name"] = data["name"]
            product["price_cents"] = data["price_cents"]
            product["quantity"] = data["quantity"]
            return True
    return False


# 5. DELETE — удаляем карточку только при совпадении ID.
def remove(product_id):
    for index, product in enumerate(products):
        if product["id"] == product_id:
            del products[index]
            return True
    return False


# 6. Один сценарий: создать, прочитать, изменить, удалить.
# Пока передаём только корректные данные. Валидация — отдельный урок.
created = create({"name": "Наушники", "price_cents": 350000, "quantity": 10})
print("Создано:", created)
print("Найдено:", get_by_id(created["id"]))
print("Поиск:", search("клав"))
print("Изменено:", update(created["id"], {
    "name": "Наушники", "price_cents": 400000, "quantity": 0
}))
print("После изменения:", get_by_id(created["id"]))
print("Удалено:", remove(created["id"]))
print("После удаления:", get_by_id(created["id"]))  # None
print("Все товары:", get_all())
