# Python: последовательность практических примеров

[← Учебный маршрут](../README.md)

Начните с числа, затем объектов. Код первого уровня не требует понимания классов и импортов. Все команды ниже из корня репозитория, кроме явно отмеченных.

[Маршрут на 60 минут](../LESSON-60.md): [один файл](quickstart/flat.py) → [MVC с сервисом](quickstart/mvc/main.py).

## Первые скрипты

1. [numbers.py](functions/numbers.py) — Числовой массив.
2. [memory.py](functions/memory.py) — Карточки товаров.
3. [results.py](functions/results.py) — Возвращаемые значения.
4. [json_store.py](functions/json_store.py) — JSON.
5. [sqlite.py](functions/sqlite.py) — SQLite.

```bash
python 01-crud/python/functions/numbers.py
python 01-crud/python/functions/memory.py
python 01-crud/python/functions/results.py
python 01-crud/python/functions/json_store.py
python 01-crud/python/functions/sqlite.py
```

[Урок 03: валидация и ошибки](../lessons/03-results-errors.md).

## Классы

- [memory.py](classes/memory.py)
- [json_store.py](classes/json_store.py)
- [sqlite.py](classes/sqlite.py)

```bash
python 01-crud/python/classes/memory.py
python 01-crud/python/classes/json_store.py
python 01-crud/python/classes/sqlite.py
```

## Разделение кода

[MVC](mvc/main.py) · [Repository + Service](layered/main.py) · [Onion](onion/composition.py).

```bash
cd 01-crud
python -m python.mvc.main
python -m python.layered.main
python -m python.onion.presentation.cli memory
python -m python.onion.presentation.cli json
python -m python.onion.presentation.cli sqlite
python -m unittest python.tests.test_repositories python.tests.test_quickstart -v
```

`-m` запускает модуль с корректными относительными импортами; каталог `python/` — учебный пакет. Не запускайте файл `onion/presentation/cli.py` напрямую.

Объяснения: [классы](../lessons/06-classes.md), [слои](../lessons/07-layers.md), [Onion](../lessons/08-onion.md). [Расширенные механики](../lessons/11-more-operations.md) и [тренажёры](../trainers/README.md) — после основ.
