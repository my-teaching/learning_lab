# Здесь намеренно оставлены четыре ошибки. Найдите их до исправления.
products = [
    {"id": 1, "name": "Стол", "quantity": 5},
    {"id": 3, "name": "Стул", "quantity": 2},
]


def create(name):
    products.append({"id": len(products) + 1, "name": name, "quantity": 0})
    return True


def read(product_id):
    return products[product_id]


def patch(product_id, data):
    product = next(item for item in products if item["id"] == product_id)
    product["quantity"] = data.get("quantity") or product["quantity"]


def remove(product_id):
    try:
        index = next((i for i, p in enumerate(products) if p["id"] == product_id), -1)
        products.pop(index)
        return True
    except Exception:
        return False


# Сравните фактический результат с ожидаемым.
print("Create:", create("Лампа"), products)
print("Read ID 1:", read(1))
patch(1, {"quantity": 0})
print("После PATCH 0:", products)
print("Delete 999:", remove(999))
print("После Delete:", products)
