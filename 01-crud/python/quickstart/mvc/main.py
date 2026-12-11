from model import ProductModel
from service import ProductService
from controller import ProductController

# Связываем три части программы.
model = ProductModel()
service = ProductService(model)
controller = ProductController(service)

# Начальный ID — 1. Новая лампа получает ID 2.
controller.create({"name": "Лампа", "price_cents": 250000, "quantity": 5})
controller.get_by_id(2)
controller.update(2, {"quantity": 0})
controller.remove(2)
controller.get_by_id(2)  # Сервис превращает None в понятную ошибку.
controller.remove(2)     # Сервис превращает False в понятную ошибку.
controller.create({"name": "Лампа", "price_cents": float("nan"), "quantity": 5})
controller.update(1, {"price_cents": -1})
controller.get_all()  # Осталась исходная мышь без изменений.
