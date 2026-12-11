from .model import model
from .view import show_products, show_message


# Controller принимает действие и обновляет представление.
def create_product(data):
    product = model.create(data)
    show_message(f"Создан товар #{product['id']}")
    return product["id"]


def list_products():
    show_products(model.get_all())


def read_product(product_id):
    product = model.get_by_id(product_id)
    if product is None:
        show_message("Товар не найден")
    else:
        show_products([product])


def update_product(product_id, data):
    updated = model.update(product_id, data)
    show_message("Товар изменён" if updated else "Товар не найден")


def delete_product(product_id):
    deleted = model.remove(product_id)
    show_message("Товар удалён" if deleted else "Товар не найден")
