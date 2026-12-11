# Model хранит карточки. Здесь нет print и бизнес-сценариев.
def check_id(product_id):
    if type(product_id) is not int or product_id < 1:
        raise ValueError("ID должен быть положительным целым числом")


class ProductModel:
    def __init__(self):
        self.products = [{"id": 1, "name": "Мышь", "price_cents": 150000, "quantity": 3}]
        self.next_id = 2

    def create(self, data):
        product = {"id": self.next_id, "name": data["name"],
                   "price_cents": data["price_cents"], "quantity": data["quantity"]}
        self.next_id += 1
        self.products.append(product)
        return product.copy()

    def get_all(self):
        return [product.copy() for product in self.products]

    def get_by_id(self, product_id):
        check_id(product_id)
        for product in self.products:
            if product["id"] == product_id:
                return product.copy()
        return None

    # Сервис передаёт уже проверенные поля целиком.
    def update(self, product_id, data):
        check_id(product_id)
        for index, product in enumerate(self.products):
            if product["id"] == product_id:
                updated = {"id": product_id, "name": data["name"],
                           "price_cents": data["price_cents"], "quantity": data["quantity"]}
                self.products[index] = updated
                return updated.copy()
        return None

    def remove(self, product_id):
        check_id(product_id)
        for index, product in enumerate(self.products):
            if product["id"] == product_id:
                self.products.pop(index)
                return True
        return False
