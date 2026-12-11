class NotFoundError(LookupError):
    pass


class BusinessError(ValueError):
    pass


class ProductService:
    def __init__(self, repository):
        self.repository = repository

    def create(self, data):
        return self.repository.create(data)

    def get_all(self):
        return self.repository.get_all()

    def get_by_id(self, product_id):
        product = self.repository.get_by_id(product_id)
        if product is None:
            raise NotFoundError("Товар не найден")
        return product

    def update(self, product_id, data):
        if not self.repository.update(product_id, data):
            raise NotFoundError("Товар не найден")

    # Правило магазина, а не ограничение списка: нельзя удалять остаток.
    def remove(self, product_id):
        product = self.get_by_id(product_id)
        if product["quantity"] > 0:
            raise BusinessError("Сначала спишите или реализуйте остаток товара")
        if not self.repository.remove(product_id):
            raise NotFoundError("Товар не найден")
