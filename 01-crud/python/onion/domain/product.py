from dataclasses import dataclass


class ValidationError(ValueError):
    pass


# ID относится к конкретной сохранённой записи.
def check_id(product_id):
    if type(product_id) is not int or not 1 <= product_id <= 2147483647:
        raise ValidationError("Некорректный ID")


# Правила товара не зависят от того, где он хранится.
def product_fields(data):
    if not isinstance(data, dict) or not isinstance(data.get("name"), str):
        raise ValidationError("Требуется название товара")
    name = data["name"].strip()
    if not 1 <= len(name) <= 100:
        raise ValidationError("Название: от 1 до 100 символов")
    price = data.get("price_cents")
    if type(price) is not int or not 0 <= price <= 1000000000:
        raise ValidationError("Некорректная цена в копейках")
    quantity = data.get("quantity")
    if type(quantity) is not int or not 0 <= quantity <= 1000000:
        raise ValidationError("Некорректный остаток")
    return {"name": name, "price_cents": price, "quantity": quantity}


# Сущность: поля и правила. Здесь нет SQL или HTTP.
@dataclass(frozen=True)
class Product:
    id: int
    name: str
    price_cents: int
    quantity: int

    def __post_init__(self):
        check_id(self.id)
        product_fields(vars(self))
