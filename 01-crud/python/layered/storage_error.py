from pathlib import Path
from tempfile import TemporaryDirectory
from json import JSONDecodeError
from python.classes.json_store import JsonRepository


class StorageError(Exception):
    pass


# Service знает, как преобразовать ошибку разбора JSON. Не скрывает её.
def get_products(repository):
    try:
        return repository.get_all()
    except JSONDecodeError as error:
        raise StorageError("Файл товаров повреждён") from error


# Отдельный временный файл, не учебный эталон.
with TemporaryDirectory() as directory:
    file = Path(directory) / "products.json"
    repository = JsonRepository(file)
    file.write_text("{", encoding="utf-8")

    # Presentation ловит известную ошибку и сообщает её пользователю.
    try:
        print(get_products(repository))
    except StorageError as error:
        print("Сообщение:", error)
        print("Причина для разработчика:", type(error.__cause__).__name__)
