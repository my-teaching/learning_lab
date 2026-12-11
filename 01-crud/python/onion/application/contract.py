from typing import Protocol


# Описываем методы и ожидаемые результаты, а не реализацию хранения.
class ProductRepository(Protocol):
    def create(self, data: dict) -> dict:
        ...

    def get_all(self) -> list[dict]:
        ...

    def get_by_id(self, product_id: int) -> dict | None:
        ...

    def search(self, query: str) -> list[dict]:
        ...

    def update(self, product_id: int, data: dict) -> bool:
        ...

    def remove(self, product_id: int) -> bool:
        ...
