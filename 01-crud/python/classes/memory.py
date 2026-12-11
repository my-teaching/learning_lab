SEED = [
    {"id": 1, "name": "Клавиатура", "price_cents": 250000, "quantity": 15},
    {"id": 2, "name": "Мышь", "price_cents": 150000, "quantity": 30},
    {"id": 3, "name": "Монитор", "price_cents": 2200000, "quantity": 8},
]

# Проверки общие для Create и Update. Не принимаем чужой ID из data.
MAX_ID = 2147483647


def check_id(product_id):
    if type(product_id) is not int or not 1 <= product_id <= MAX_ID:
        raise ValueError("Некорректный ID")


def validate(data):
    if not isinstance(data, dict) or not isinstance(data.get("name"), str):
        raise ValueError("Требуется название товара")
    name = data["name"].strip()
    if not 1 <= len(name) <= 100:
        raise ValueError("Название: от 1 до 100 символов")
    price = data.get("price_cents")
    if type(price) is not int or not 0 <= price <= 1000000000:
        raise ValueError("Некорректная цена в копейках")
    quantity = data.get("quantity")
    if type(quantity) is not int or not 0 <= quantity <= 1000000:
        raise ValueError("Некорректный остаток")
    return {"name": name, "price_cents": price, "quantity": quantity}


# Один экземпляр класса — один независимый список товаров.
class MemoryRepository:
    def __init__(self):
        self.products = [product.copy() for product in SEED]
        self.next_id = 4

    # CREATE
    def create(self, data):
        fields = validate(data)
        if self.next_id > MAX_ID:
            raise ValueError("Закончились ID")
        product = {"id": self.next_id, **fields}
        self.next_id += 1
        self.products.append(product)
        return product.copy()

    # READ
    def get_all(self):
        return [product.copy() for product in self.products]

    def get_by_id(self, product_id):
        check_id(product_id)
        for product in self.products:
            if product["id"] == product_id:
                return product.copy()
        return None

    def search(self, query):
        if not isinstance(query, str):
            raise ValueError("Нужна строка")
        return [p for p in self.get_all() if query.lower() in p["name"].lower()]

    # UPDATE
    def update(self, product_id, data):
        check_id(product_id)
        fields = validate(data)
        for index, product in enumerate(self.products):
            if product["id"] == product_id:
                self.products[index] = {"id": product_id, **fields}
                return True
        return False

    # DELETE
    def remove(self, product_id):
        check_id(product_id)
        for index, product in enumerate(self.products):
            if product["id"] == product_id:
                del self.products[index]
                return True
        return False


# Проверочный сценарий запускается только при прямом запуске файла.
def demo(repo):
    product = repo.create({"name": "Наушники", "price_cents": 350000, "quantity": 10})
    product_id = product["id"]
    print("CREATE:", product)
    print("READ:", repo.get_by_id(product_id))
    print("SEARCH:", repo.search("клав"))
    print("UPDATE:", repo.update(product_id, {**product, "quantity": 0}))
    print("После Update:", repo.get_by_id(product_id))
    print("DELETE:", repo.remove(product_id))
    print("После Delete:", repo.get_by_id(product_id))
    print("Все товары:", repo.get_all())


if __name__ == "__main__":
    first = MemoryRepository()
    second = MemoryRepository()
    demo(first)
    first.remove(1)
    print("Первый склад:", len(first.get_all()))  # 2
    print("Второй склад:", len(second.get_all()))  # 3
