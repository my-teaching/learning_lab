from .controller import create_product, list_products, read_product, update_product, delete_product

# Имитируем действия пользователя в консоли.
try:
    product_id = create_product({"name": "Стол", "price_cents": 500000, "quantity": 2})
    read_product(product_id)
    update_product(product_id, {"name": "Стол", "price_cents": 550000, "quantity": 1})
    list_products()
    delete_product(product_id)
    read_product(product_id)
except ValueError as error:
    print(error)
