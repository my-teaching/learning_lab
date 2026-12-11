# DTO — только поля, которые получает интерфейс. Не отдаём объект целиком.
def to_product_dto(product):
    return {
        "id": product.id,
        "name": product.name,
        "price_cents": product.price_cents,
        "quantity": product.quantity,
    }
