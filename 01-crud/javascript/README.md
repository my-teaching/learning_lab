# JavaScript: последовательность практических примеров

[← Учебный маршрут](../README.md)

Начните с числа, затем объектов. Код первого уровня не требует понимания классов и импортов. Все команды ниже из корня репозитория, кроме явно отмеченных.

[Маршрут на 60 минут](../LESSON-60.md): [один файл](quickstart/flat.mjs) → [MVC с сервисом](quickstart/mvc/main.mjs).

## Первые скрипты

1. [numbers.mjs](functions/numbers.mjs) — Числовой массив.
2. [memory.mjs](functions/memory.mjs) — Карточки товаров.
3. [results.mjs](functions/results.mjs) — Возвращаемые значения.
4. [json.mjs](functions/json.mjs) — JSON.
5. [sqlite.mjs](functions/sqlite.mjs) — SQLite.

```bash
node 01-crud/javascript/functions/numbers.mjs
node 01-crud/javascript/functions/memory.mjs
node 01-crud/javascript/functions/results.mjs
node 01-crud/javascript/functions/json.mjs
node 01-crud/javascript/functions/sqlite.mjs
```

[Урок 03: валидация и ошибки](../lessons/03-results-errors.md).

## Классы

- [memory.mjs](classes/memory.mjs)
- [json.mjs](classes/json.mjs)
- [sqlite.mjs](classes/sqlite.mjs)

```bash
node 01-crud/javascript/classes/memory.mjs
node 01-crud/javascript/classes/json.mjs
node 01-crud/javascript/classes/sqlite.mjs
```

## Разделение кода

[MVC](mvc/main.mjs) · [Repository + Service](layered/main.mjs) · [Onion](onion/composition.mjs).

```bash
node 01-crud/javascript/mvc/main.mjs
node 01-crud/javascript/layered/main.mjs
node 01-crud/javascript/onion/presentation/cli.mjs memory
node 01-crud/javascript/onion/presentation/cli.mjs json
node 01-crud/javascript/onion/presentation/cli.mjs sqlite
npm test
```

Объяснения: [классы](../lessons/06-classes.md), [слои](../lessons/07-layers.md), [Onion](../lessons/08-onion.md). [Расширенные механики](../lessons/11-more-operations.md) и [тренажёры](../trainers/README.md) — после основ.
