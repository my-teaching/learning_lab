from .repository import ProductRepository
from .service import ProductService, BusinessError, NotFoundError

# Собираем два слоя вручную. Никаких контейнеров не нужно.
repository = ProductRepository()
service = ProductService(repository)
product = service.create({"name": "Стол", "price_cents": 500000, "quantity": 2})
product_id = product["id"]
print("Создано:", product)
print("Прочитано:", service.get_by_id(product_id))
try:
    service.remove(product_id)
except BusinessError as error:
    print("Отказ:", error)
service.update(product_id, {**product, "quantity": 0})
service.remove(product_id)
try:
    service.get_by_id(product_id)
except NotFoundError as error:
    print("После удаления:", error)
print(service.get_all())
