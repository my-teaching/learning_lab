# Service решает, какие данные и действия допустимы.
class ValidationError(ValueError):
    pass


class NotFoundError(LookupError):
    pass


def validate(data):
    if not isinstance(data, dict):
        raise ValidationError("Ожидается словарь товара")
    name = data.get("name")
    price = data.get("price_cents")
    quantity = data.get("quantity")
    if not isinstance(name, str) or not name.strip():
        raise ValidationError("Введите название")
    if type(price) is not int or price < 0:
        raise ValidationError("Цена должна быть целым неотрицательным числом")
    if type(quantity) is not int or quantity < 0:
        raise ValidationError("Количество должно быть целым неотрицательным числом")
    return {"name": name.strip(), "price_cents": price, "quantity": quantity}


def check_id(product_id):
    if type(product_id) is not int or product_id < 1:
        raise ValidationError("ID должен быть положительным целым числом")


def merge_changes(product, changes):
    if not isinstance(changes, dict):
        raise ValidationError("Ожидается словарь изменений")
    # Разрешаем менять только эти поля. ID остаётся прежним.
    for key in changes:
        if key not in ("name", "price_cents", "quantity"):
            raise ValidationError(f"Неизвестное поле: {key}")
    return validate({**product, **changes})


class ProductService:
    def __init__(self, model):
        self.model = model

    def create(self, data):
        return self.model.create(validate(data))

    def get_all(self):
        return self.model.get_all()

    def get_by_id(self, product_id):
        check_id(product_id)
        product = self.model.get_by_id(product_id)
        if product is None:
            raise NotFoundError("Товар не найден")
        return product

    def update(self, product_id, changes):
        product = self.get_by_id(product_id)
        updated = self.model.update(product_id, merge_changes(product, changes))
        if updated is None:
            raise NotFoundError("Товар не найден")
        return updated

    def remove(self, product_id):
        check_id(product_id)
        if not self.model.remove(product_id):
            raise NotFoundError("Товар не найден")
        return True
