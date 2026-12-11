from ..domain.product import Product, product_fields, check_id, ValidationError
from .contract import ProductRepository
from .dto import to_product_dto


class NotFoundError(LookupError):
    pass


class ConflictError(Exception):
    pass


def dto(row):
    product = Product(id=row["id"], **product_fields(row))
    return to_product_dto(product)


# Сервис знает набор методов репозитория, но не способ хранения.
class ProductService:
    def __init__(self, repository: ProductRepository):
        self.repo = repository

    # CREATE — сначала правила данных, затем сохранение и DTO.
    def create(self, data):
        fields = product_fields(data)
        saved = self.repo.create(fields)
        return dto(saved)

    # READ — список может быть пустым, а конкретный товар обязателен.
    def get_all(self):
        return [dto(row) for row in self.repo.get_all()]

    def get_by_id(self, product_id):
        check_id(product_id)
        row = self.repo.get_by_id(product_id)
        if row is None:
            raise NotFoundError("Товар не найден")
        return dto(row)

    def search(self, query):
        if not isinstance(query, str):
            raise ValidationError("Нужна строка")
        return [dto(row) for row in self.repo.search(query)]

    # Дополнительный Read. Для большой БД страницу лучше получать через SQL.
    def get_page(self, page=1, size=10):
        if type(page) is not int or page < 1 or type(size) is not int or not 1 <= size <= 100:
            raise ValidationError("Некорректная страница")
        all_products = self.get_all()
        offset = (page - 1) * size
        return {"items": all_products[offset:offset+size], "total": len(all_products),
                "page": page, "size": size}

    # UPDATE — репозиторий вернул bool, сервис при отказе выбрасывает ошибку.
    def update(self, product_id, data):
        check_id(product_id)
        fields = product_fields(data)
        updated = self.repo.update(product_id, fields)
        if not updated:
            raise NotFoundError("Товар не найден")

    # PATCH — сохраняем остальные поля, даже если новое значение равно нулю.
    def patch(self, product_id, changes):
        allowed = {"name", "price_cents", "quantity"}
        if not isinstance(changes, dict) or not changes or changes.keys() - allowed:
            raise ValidationError("Недопустимые поля")
        old = self.get_by_id(product_id)
        self.update(product_id, {**old, **changes})
        # В многопользовательской системе понадобится контроль версии.

    # DELETE — успешное завершение без return; ошибки перехватывает UI.
    def remove(self, product_id):
        check_id(product_id)
        if not self.repo.remove(product_id):
            raise NotFoundError("Товар не найден")
