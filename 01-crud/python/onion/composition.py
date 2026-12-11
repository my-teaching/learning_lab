from pathlib import Path
from .infrastructure.memory import MemoryRepository
from .infrastructure.json import JsonRepository
from .infrastructure.sqlite import SQLiteRepository
from .application.service import ProductService


# Это единственное место, где выбираем конкретный источник данных.
def make_service(storage="memory", directory=None):
    if directory is None:
        directory = Path(__file__).parent / "runtime"
    else:
        directory = Path(directory)
    if storage == "memory":
        repository = MemoryRepository()
    elif storage == "json":
        repository = JsonRepository(directory / "products.json")
    elif storage == "sqlite":
        repository = SQLiteRepository(directory / "products.sqlite")
    else:
        raise ValueError("Выберите memory, json или sqlite")
    # Передаём готовую зависимость сервису, а не создаём её внутри сервиса.
    return ProductService(repository)
