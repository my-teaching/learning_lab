# Модуль 02 · SQL-функции и хранимые процедуры

[← Главная](../README.md) · [Самостоятельные задания](TASKS.md) · [SQL-тренажёр](trainer/index.html) · [CRUD в приложении](../01-crud/README.md)

Этот модуль рассчитан на студентов, знакомых с SELECT, JOIN, агрегатами, DDL/DML, индексами и планами выполнения. Транзакции и триггеры пока только обозначаем: их полноценное изучение впереди. Модуль не зависит от первого. Работать можно с одной или обеими СУБД; вторая реализация помогает сравнивать синтаксис.

## Оглавление

1. [Назначение и реальные случаи](#why)
2. [Подготовка учебных баз](#setup)
3. [Виды функций](#functions)
4. [Хранимые процедуры](#procedures)
5. [Сравнение СУБД и объектов](#compare)
6. [Параметры, переменные, конструкции](#syntax)
7. [Контракты, ошибки, NULL](#results)
8. [Каталог рабочих SQL-примеров](#examples)
9. [Встроенные функции](#builtins)
10. [Системные объекты и метаданные](#metadata)
11. [Производительность и индексы](#performance)
12. [CRUD в SQL](#crud)
13. [Типичные ошибки и безопасность](#errors)
14. [Связь с приложениями](#integration)
15. [Границы модуля и следующие темы](#next)
16. [Практика, тестирование, ГИА](#practice)
17. [Документация](#sources)

<a id="why"></a>
## 1. Для чего программировать на стороне БД?

Пользовательская функция (UDF) — именованный программный объект с параметрами и объявленным возвращаемым типом. Хранимая процедура — именованный объект, выполняющий SQL-команды и процедурную логику. Обычно он вызывается как самостоятельная операция. Это не то же самое, что функция JavaScript или Python: код хранится и выполняется на сервере СУБД, а её правила определяют доступные операции.

Реальные случаи:

| Сценарий | Инструмент | Почему |
|---|---|---|
| Расчёт стоимости или скидки | Скалярная функция либо обычное выражение | Повторное использование вычисления |
| Отчёт по категории, остаткам | Табличная функция / VIEW / SELECT | Данные уже на сервере, можно фильтровать и соединять |
| Пакетное повышение цен | Процедура | Один вызов выполняет набор изменений |
| Получение ID созданной записи | Процедура или DML с возвратом | Клиенту не нужно отдельно искать ID |
| Поступление или списание материала | Процедура | Проверка параметров, атомарное изменение одной строки |
| Несколько приложений используют общую БД | Общие SQL-объекты или общий backend | Согласованные правила и контракты |
| Чужая ERP/CRM | Изучение имеющихся объектов | Разработчик часто вызывает уже написанные процедуры |
| Ограничение прямого доступа к таблицам | Права на выполнение и продуманный контекст безопасности | Можно предоставить ограниченный сценарий доступа |

Не вся бизнес-логика должна быть в БД. UI, внешние API, сложная оркестрация, авторизация приложения обычно находятся в приложении. Выбор зависит от архитектуры, нагрузки, сопровождения, переносимости и прав. Простое выражение SELECT не обязательно оборачивать в функцию. Процедуры не ускоряют запрос автоматически. Хранимые объекты требуют миграций, тестирования и управления зависимостями.

```mermaid
flowchart LR
  A[Web / Desktop / Mobile] --> B[Backend / Repository]
  B --> C[Функции: расчёт / выборка]
  B --> D[Процедуры: команды]
  C --> E[(Таблицы)]
  D --> E
```

<a id="setup"></a>
## 2. Подготовка базы

Выбранный учебный минимум: SQL Server 2019+ (уровень совместимости 150+ для демонстрации современных возможностей оптимизатора), PostgreSQL 14+ (OUT у процедур). Используется отдельная схема `lab`, чтобы не смешивать учебные объекты с `dbo` / `public`. Имена в T-SQL PascalCase, PostgreSQL snake_case; `@Id` — параметр T-SQL, `p_id` — параметр PostgreSQL.

### SQL Server

В SSMS или DBeaver подключитесь к серверу. Создайте пустую учебную БД:

```sql
CREATE DATABASE DatabaseLearningLab;
```

Переключите соединение на `DatabaseLearningLab` (в SSMS также можно `USE DatabaseLearningLab; GO`, где GO на отдельной строке). Выполните в указанном порядке:

1. [01_schema.sql](sql-server/setup/01_schema.sql)
2. [02_reset_seed.sql](sql-server/setup/02_reset_seed.sql)
3. [03_indexes.sql](sql-server/setup/03_indexes.sql)
4. [04_inspect.sql](sql-server/setup/04_inspect.sql)

`GO` — разделитель пакетов клиентского инструмента, не оператор T-SQL. В SSMS/sqlcmd он обрабатывается автоматически; в других клиентах настройте выполнение скриптов с GO или запускайте пакеты отдельно. CREATE FUNCTION/PROCEDURE должны находиться в подходящем отдельном пакете. Для sqlcmd используйте `-b` (остановка на ошибке). Не передавайте GO напрямую драйверу приложения.

### PostgreSQL

В pgAdmin или DBeaver создайте БД (в отдельном подключении с правом CREATE DATABASE, без открытой транзакции):

```sql
CREATE DATABASE database_learning_lab;
```

Подключитесь именно к этой БД, затем:

1. [01_schema.sql](postgresql/setup/01_schema.sql)
2. [02_reset_seed.sql](postgresql/setup/02_reset_seed.sql)
3. [03_indexes.sql](postgresql/setup/03_indexes.sql)
4. [04_inspect.sql](postgresql/setup/04_inspect.sql)

`$$...$$` — dollar-quoted строка с телом функции; клиент должен передать её целиком. В psql рекомендуется `psql -d database_learning_lab -v ON_ERROR_STOP=1 -f путь_к_файлу.sql`. В GUI выполняйте целые скрипты с остановкой при ошибке; если редактор открывает транзакцию автоматически, учитывайте её состояние. При необходимости после ошибки выполните ROLLBACK в клиенте или переподключитесь (тема будет далее).

**Внимание:** reset_seed удаляет содержимое учебных таблиц и возвращает исходные строки. Используйте только выделенную учебную БД, остановитесь при первой ошибке. В SQL Server операции reset не объединены в общую пользовательскую транзакцию; при сбое повторите reset после устранения причины. Создание схемы идемпотентно для неизменённой структуры; если вы поменяли таблицы, IF NOT EXISTS не исправит их автоматически. Не запускайте в рабочих базах, даже если там есть схема lab.

### Структура и исходные данные

```mermaid
erDiagram
    CATEGORIES ||--o{ PRODUCTS : categorizes
    SUPPLIERS ||--o{ MATERIALS : supplies
    PRODUCTS ||--o{ PRODUCT_MATERIALS : recipe
    MATERIALS ||--o{ PRODUCT_MATERIALS : ingredients
```

| ID | Продукт | Категория | Цена | Остаток |
|---:|---|---:|---:|---:|
| 1 | Стол | 1 | 6500 | 10 |
| 2 | Стул | 1 | 2500 | 20 |
| 3 | Подставка | 2 | 800 | 15 |

| ID | Материал | Поставщик | Цена | Остаток |
|---:|---|---:|---:|---:|
| 1 | Древесина | 1 | 500 | 120 |
| 2 | Металл | 2 | 250 | 35 |
| 3 | Крепёж | 2 | 10 | 8 |
| 4 | Стекло | 2 | 450 | 15 |
| 5 | Краска | 1 | 300 | 4 |
| 6 | Пластик | 2 | 120 | 8 |

Категории: 1 Мебель, 2 Аксессуары; поставщики: 1 ЛесПром, 2 МеталлСнаб. Состав стола: 4 древесины, 2 металла, 12 крепежей, 1 краска. Стул: 2 древесины, 4 крепежа. Подставка: 2 пластика. Итого 7 строк состава. Цена DECIMAL/NUMERIC в денежных единицах (в отличие от копеек в модуле 01). Используются PK, FK, CHECK, NOT NULL, UNIQUE. На исходных данных 45 единиц готовой продукции, стоимость остатков 127000.00. Состав не удаляется каскадно.

<a id="functions"></a>
## 3. Виды пользовательских функций

SQL Server: три основные разновидности T-SQL UDF.

| Вид | Что возвращает | Пример |
|---|---|---|
| Scalar UDF | одно значение | [01_scalar](sql-server/examples/01_scalar.sql) |
| Inline TVF | таблица одного SELECT | [05_price_range](sql-server/examples/05_price_range.sql) |
| Multi-statement TVF | таблица, заполненная несколькими операторами | [08_multi_statement](sql-server/examples/08_multi_statement.sql) |

```sql
CREATE OR ALTER FUNCTION lab.CalculateTotal(@Price DECIMAL(12,2), @Quantity INT)
RETURNS DECIMAL(24,2)
AS BEGIN RETURN @Price*@Quantity; END;
GO
SELECT lab.CalculateTotal(1500,5) AS Total; -- 7500
```

Скалярную функцию используем в выражении SELECT, WHERE и т.д. Табличную — в FROM или JOIN. Inline TVF похожа на параметризованное представление, но это отдельный тип объекта. MSTVF возвращает табличную переменную, которую можно наполнять несколькими операторами; это не значит, что она всегда лучше или быстрее. В обычных T-SQL UDF нельзя изменять постоянные таблицы, использовать динамический SQL, обычный TRY/CATCH или THROW. Есть и CLR-функции, но они вне курса.

PostgreSQL не делит табличные функции на SQL Server iTVF/MSTVF. Можно вернуть скаляр, составной тип, `SETOF` (множество) или `RETURNS TABLE` (набор строк с названиями полей), `void`. SQL и PL/pgSQL — языки реализации, не тип результата. `RETURN QUERY` добавляет набор строк в результат PL/pgSQL; `RETURN NEXT` добавляет одну строку/значение. SQL-функция возвращает результат заключительного оператора соответствующего типа.

```sql
CREATE OR REPLACE FUNCTION lab.calculate_total(p_price NUMERIC,p_quantity INTEGER)
RETURNS NUMERIC LANGUAGE SQL IMMUTABLE AS $$
    SELECT p_price*p_quantity
$$;
SELECT lab.calculate_total(1500,5); -- 7500
```

Категории PostgreSQL: IMMUTABLE — результат зависит только от аргументов; STABLE — одинаковые аргументы дают стабильный результат в рамках оператора (например, чтение таблицы); VOLATILE — значение может меняться, возможны побочные эффекты, по умолчанию. Изменяющие данные функции обязаны быть VOLATILE. Неправильная маркировка может нарушать корректность оптимизации. Пользовательские агрегаты, оконные и триггерные функции существуют, но не входят в базовый практикум.

<a id="procedures"></a>
## 4. Хранимые процедуры

Процедура — объект, вызываемый EXEC (SQL Server) или CALL (PostgreSQL). В T-SQL обычно объявляет параметры, BEGIN/END, SQL-команды. В PostgreSQL используется `CREATE PROCEDURE ... LANGUAGE SQL/plpgsql` без RETURNS. Процедуры не имеют той же классификации по типу результата, что UDF; полезно выделять прикладные, системные, отчётные, CRUD, пакетные и административные по назначению. В SQL Server также есть временные и CLR-процедуры (обзорно). Не именуйте пользовательские процедуры префиксом `sp_`.

```sql
-- SQL Server
CREATE OR ALTER PROCEDURE lab.ListSuppliers @Prefix NVARCHAR(100)=N''
AS BEGIN
    SET NOCOUNT ON;
    SELECT Id,Name FROM lab.Suppliers WHERE Name LIKE @Prefix+N'%';
END;
GO
EXEC lab.ListSuppliers @Prefix=N'Лес';
```

`SET NOCOUNT ON` не обнуляет @@ROWCOUNT; подавляет служебные сообщения о числе строк. SQL Server может вернуть несколько result set, OUTPUT-параметры и целочисленный статус RETURN. Для таблицы в PostgreSQL обычно используют функцию; процедура может возвращать одну строку OUT/INOUT. Простое выполнение SELECT без назначения результата в PL/pgSQL вызывает ошибку. Для курсоров/refcursor нужна дополнительная работа с транзакцией, оставляем за рамками.

<a id="compare"></a>
## 5. Сравнение функций, процедур и представлений

| Возможность | T-SQL Function | T-SQL Procedure | PG Function | PG Procedure |
|---|---|---|---|---|
| Входные параметры | Да | Да | Да | Да |
| В выражении SELECT | Скалярная | Нет | Да, подходящий тип | Нет |
| В FROM | TVF | Нет | Да, подходящий тип | Нет |
| Изменение постоянных таблиц | Нет | Да | VOLATILE | Да |
| Выходные параметры | Нет | OUTPUT | OUT / INOUT | OUT / INOUT |
| Табличный результат | TVF | Result set | TABLE / SETOF | Не обычный result set |
| Обработка ошибок | Ограничена | TRY/CATCH, THROW | PL/pgSQL EXCEPTION | PL/pgSQL EXCEPTION |
| Управление транзакциями | Нет | Да | Нет | С ограничениями |
| Вызов | SELECT (также EXEC для scalar UDF) | EXEC | SELECT | CALL |

VIEW — сохранённый запрос без входных параметров, используемый в SELECT. Функция может принимать параметры; процедура предназначена для самостоятельного выполнения. Некоторые представления обновляемы при выполнении условий СУБД, но не заменяют процедуру бизнес-сценария. Выбирайте подходящий инструмент вместо сложной функции ради одного простого SELECT.

<a id="syntax"></a>
## 6. Параметры, переменные, условия, жизненный цикл

| Конструкция | SQL Server | PostgreSQL PL/pgSQL |
|---|---|---|
| Вход | @Name NVARCHAR(100) | IN p_name VARCHAR |
| Выход | @Id INT OUTPUT | OUT p_id INTEGER |
| Вход/выход | OUTPUT может принимать начальное значение | INOUT |
| По умолчанию | @Step INT=1 | p_step INTEGER DEFAULT 1 |
| Именованный вызов | @Step=2 | p_step=>2 |
| Переменная | DECLARE @V INT | DECLARE v_value INTEGER; |
| Присваивание | SET @V=10 | v_value:=10 |
| Из SELECT | SELECT @V=... | SELECT ... INTO v_value |
| IF | IF / ELSE | IF ... THEN / ELSIF / ELSE / END IF |
| Цикл | WHILE | WHILE / LOOP / FOR |
| Условное выражение | CASE | CASE |
| Сообщение | PRINT | RAISE NOTICE |
| Ошибка | THROW | RAISE EXCEPTION |
| Строки | @@ROWCOUNT | GET DIAGNOSTICS v_rows=ROW_COUNT |
| Определение | CREATE OR ALTER | CREATE OR REPLACE |
| Удаление | DROP FUNCTION / PROCEDURE | DROP FUNCTION / PROCEDURE с сигнатурой |

В SQL Server функции со значением по умолчанию при вызове в SELECT требуют `DEFAULT` на месте параметра; процедуры допускают пропуск параметра. В PostgreSQL можно опустить последние параметры со значением по умолчанию; OUT при CALL из обычного SQL часто передают как NULL, в PL/pgSQL нужен доступный для записи аргумент. [22_parameters_lifecycle SQL Server](sql-server/examples/22_parameters_lifecycle.sql) и [PostgreSQL](postgresql/examples/22_parameters_lifecycle.sql) демонстрируют OUTPUT/INOUT, статус и перегрузку.

Перегрузка PostgreSQL различает функции по имени и типам входных аргументов. CREATE OR REPLACE не разрешает менять возвращаемый тип существующей функции. При изменении сигнатуры может быть создан другой объект; проверьте зависимости, используйте миграцию. В T-SQL используем ALTER или CREATE OR ALTER. Схемы позволяют однозначно находить объект. Не путайте `SELECT INTO` переменной PostgreSQL в PL/pgSQL с SQL-конструкциями создания таблиц.

Пример циклов (самостоятельные демонстрации, без изменения БД):

```sql
-- SQL Server
DECLARE @i INT=1;
WHILE @i<=3 BEGIN PRINT @i; SET @i=@i+1; END;
```

```sql
-- PostgreSQL
DO $$ BEGIN
    FOR i IN 1..3 LOOP RAISE NOTICE '%',i; END LOOP;
END $$;
```

В SQL обычно выгоднее один запрос над множеством строк, чем цикл, выполняющий отдельный запрос для каждой строки. Циклы нужны для действительно процедурных задач.

<a id="results"></a>
## 7. Что возвращают функции и процедуры?

| Результат | SQL Server | PostgreSQL |
|---|---|---|
| Скаляр | RETURNS тип / RETURN выражение | RETURNS тип / RETURN или SELECT |
| Таблица | TVF / SELECT из процедуры | RETURNS TABLE / SETOF |
| ID | SCOPE_IDENTITY() / OUTPUT INSERTED.Id | RETURNING id |
| Новая строка | OUTPUT INSERTED.* | RETURNING * |
| Старая удалённая | OUTPUT DELETED.* | DELETE ... RETURNING * |
| Число строк | @@ROWCOUNT сразу после DML | GET DIAGNOSTICS ... ROW_COUNT |
| Boolean | BIT | BOOLEAN |
| Выход | OUTPUT | OUT / INOUT |
| Статус | RETURN целое (процедура) | OUT код / явное исключение |
| Ошибка | THROW | RAISE EXCEPTION |

`SCOPE_IDENTITY()` возвращает последнее identity в той же области, не `MAX(Id)` и не обязательно последний ID всей таблицы. Для нескольких строк используйте OUTPUT/RETURNING. @@ROWCOUNT меняется после других операторов, сохраняйте сразу. `FOUND` PL/pgSQL меняется после определённых операторов, считывайте сразу после DML. UPDATE может затронуть строку без фактического изменения значения; 0 строк — отсутствие подходящей строки, не обязательно сбой. READ без совпадений возвращает пустую таблицу или NULL по контракту. NULL — неизвестное/отсутствующее значение, сравнение `= NULL` неверно; используйте `IS NULL`. В SQL трёхзначная логика: проверка `price<0` не ловит NULL. Для числовых типов PostgreSQL NUMERIC допускает NaN; денежные CHECK в учебной базе исключают его.

Обработка ошибок: [18_errors SQL Server](sql-server/examples/18_errors.sql), [PostgreSQL](postgresql/examples/18_errors.sql). На ожидаемую ошибку передаём понятный статус или исключение, на техническую не возвращаем безусловный успех. `THROW 50001,...,1` создаёт пользовательскую ошибку, `ERROR_NUMBER()`/`ERROR_MESSAGE()` читаются в CATCH. В PL/pgSQL `RAISE EXCEPTION ... USING ERRCODE='P1001'`, обработчик `EXCEPTION WHEN SQLSTATE 'P1001'`. SQL Server UDF не поддерживает эти обычные обработчики. Пример с NULL в функции расчёта возвращает NULL, а процедура поступления отклоняет NULL как недопустимый ввод. У разных контрактов разные правила.

<a id="examples"></a>
## 8. Каталог SQL-сценариев

Выполните setup. Каждый файл содержит определение, вызовы и короткие комментарии ожидаемого результата. Запускайте по порядку, хотя многие самостоятельны. 19 требует 01 и 11, 20 требует отдельного набора данных. DML-демонстрации могут изменять данные и последовательности ID; reset перед началом нового опыта. Номера ID после вставки могут отличаться.

| № | Сценарий | SQL Server | PostgreSQL |
|---:|---|---|---|
| 01 | Скалярная функция | [T-SQL](sql-server/examples/01_scalar.sql) | [PostgreSQL](postgresql/examples/01_scalar.sql) |
| 02 | Скидка и default | [T-SQL](sql-server/examples/02_discount.sql) | [PostgreSQL](postgresql/examples/02_discount.sql) |
| 03 | Название по ID | [T-SQL](sql-server/examples/03_name_by_id.sql) | [PostgreSQL](postgresql/examples/03_name_by_id.sql) |
| 04 | Проверка существования | [T-SQL](sql-server/examples/04_exists.sql) | [PostgreSQL](postgresql/examples/04_exists.sql) |
| 05 | Диапазон цен | [T-SQL](sql-server/examples/05_price_range.sql) | [PostgreSQL](postgresql/examples/05_price_range.sql) |
| 06 | JOIN внутри функции | [T-SQL](sql-server/examples/06_category_join.sql) | [PostgreSQL](postgresql/examples/06_category_join.sql) |
| 07 | Агрегация остатков | [T-SQL](sql-server/examples/07_stock_summary.sql) | [PostgreSQL](postgresql/examples/07_stock_summary.sql) |
| 08 | Многооператорная функция | [T-SQL](sql-server/examples/08_multi_statement.sql) | [PostgreSQL](postgresql/examples/08_multi_statement.sql) |
| 09 | Чтение поставщиков | [T-SQL](sql-server/examples/09_read_routine.sql) | [PostgreSQL](postgresql/examples/09_read_routine.sql) |
| 10 | Create без результата | [T-SQL](sql-server/examples/10_create_void.sql) | [PostgreSQL](postgresql/examples/10_create_void.sql) |
| 11 | Create с ID | [T-SQL](sql-server/examples/11_create_id.sql) | [PostgreSQL](postgresql/examples/11_create_id.sql) |
| 12 | Create с записью | [T-SQL](sql-server/examples/12_create_row.sql) | [PostgreSQL](postgresql/examples/12_create_row.sql) |
| 13 | Изменение цены | [T-SQL](sql-server/examples/13_update_price.sql) | [PostgreSQL](postgresql/examples/13_update_price.sql) |
| 14 | Количество строк | [T-SQL](sql-server/examples/14_row_count.sql) | [PostgreSQL](postgresql/examples/14_row_count.sql) |
| 15 | Удаление | [T-SQL](sql-server/examples/15_delete.sql) | [PostgreSQL](postgresql/examples/15_delete.sql) |
| 16 | Массовое обновление | [T-SQL](sql-server/examples/16_bulk.sql) | [PostgreSQL](postgresql/examples/16_bulk.sql) |
| 17 | Списание | [T-SQL](sql-server/examples/17_reduce_stock.sql) | [PostgreSQL](postgresql/examples/17_reduce_stock.sql) |
| 18 | Исключения | [T-SQL](sql-server/examples/18_errors.sql) | [PostgreSQL](postgresql/examples/18_errors.sql) |
| 19 | Метаданные | [T-SQL](sql-server/examples/19_metadata.sql) | [PostgreSQL](postgresql/examples/19_metadata.sql) |
| 20 | Оптимизация | [T-SQL](sql-server/examples/20_optimization.sql) | [PostgreSQL](postgresql/examples/20_optimization.sql) |
| 21 | Встроенные функции | [T-SQL](sql-server/examples/21_builtin_functions.sql) | [PostgreSQL](postgresql/examples/21_builtin_functions.sql) |
| 22 | Параметры и жизненный цикл | [T-SQL](sql-server/examples/22_parameters_lifecycle.sql) | [PostgreSQL](postgresql/examples/22_parameters_lifecycle.sql) |


<a id="builtins"></a>
## 9. Встроенные функции

Прежде чем создавать UDF, проверьте, нет ли подходящего встроенного инструмента. Примеры: [SQL Server](sql-server/examples/21_builtin_functions.sql), [PostgreSQL](postgresql/examples/21_builtin_functions.sql).

| Назначение | SQL Server | PostgreSQL | Ожидаемое поведение / нюанс |
|---|---|---|---|
| Длина | LEN | LENGTH | Стол → 4; LEN не считает конечные пробелы |
| Регистр | UPPER / LOWER | UPPER / LOWER | Зависит от collation/locale |
| Объединение | CONCAT | CONCAT | Строка из аргументов |
| Пробелы | TRIM | TRIM | Строка без крайних пробелов |
| Замена/часть | REPLACE / SUBSTRING | REPLACE / SUBSTRING | Извлечение/замена текста |
| Поиск | CHARINDEX | POSITION / STRPOS | Позиция с 1, 0 если не найдено |
| Разделение | STRING_SPLIT | STRING_TO_ARRAY / REGEXP_SPLIT_TO_TABLE | Массив или строки; порядок не всегда гарантирован |
| Числа | ABS, ROUND, CEILING, FLOOR, POWER, SQRT | ABS, ROUND, CEIL, FLOOR, POWER, SQRT | Например abs(-5)=5 |
| Случайные | RAND | RANDOM | Не фиксированное значение |
| Время | GETDATE, SYSDATETIME | NOW, CURRENT_TIMESTAMP | now() стабильно в транзакции PG |
| Дата | CAST(GETDATE() AS DATE) | CURRENT_DATE | Текущая дата |
| Добавление даты | DATEADD | + INTERVAL | 7 дней после 1 января = 8 января |
| Разность | DATEDIFF | вычитание / AGE | DATEDIFF считает границы; AGE символический интервал |
| Часть/формат | DATEPART / FORMAT | EXTRACT / TO_CHAR | Год, строковое представление |
| NULL | ISNULL, COALESCE, NULLIF | COALESCE, NULLIF | COALESCE(NULL,0)=0; NULLIF(5,5)=NULL |
| Типы | CAST, CONVERT | CAST, :: | '42' → int 42 |
| Безопасное преобразование | TRY_CAST, TRY_CONVERT | нет универсального прямого аналога | NULL при допустимой ошибке; PG нужна явная проверка/обработка |
| Агрегаты | COUNT,SUM,AVG,MIN,MAX | те же | COUNT(*) считает строки, COUNT(col) игнорирует NULL |
| Оконные | ROW_NUMBER,RANK,DENSE_RANK,LAG,LEAD | те же | Ранги и соседние строки |
| Строковый агрегат | STRING_AGG | string_agg | Для гарантии порядка требуется явный порядок |

Пример `SELECT 100.0/NULLIF(0,0)` возвращает NULL вместо деления на ноль. Это осознанный контракт, не универсальная обработка ошибок. AVG и SUM на пустом наборе могут вернуть NULL, COUNT возвращает 0. Не используйте FORMAT в массовом запросе без оценки затрат. В SQL Server ISNULL/COALESCE могут иметь разную типизацию результата; для переносимости часто используют COALESCE, учитывая типы.

<a id="metadata"></a>
## 10. Системные процедуры и служебные функции

В SQL Server системные процедуры доступны через sys. В PostgreSQL похожие задачи решают встроенные функции, представления и системные каталоги. Не называйте их все процедурами.

| SQL Server | Что увидим |
|---|---|
| sys.sp_help | столбцы, типы, ограничения и другая информация об объекте |
| sys.sp_helptext | исходник программного объекта |
| sys.sp_helpindex | индексы таблицы |
| sys.sp_columns / sp_tables | сведения о столбцах / таблицах |
| sys.sp_stored_procedures | процедуры |
| sys.sp_spaceused | строки и использование пространства |
| sys.sp_executesql | параметризованный динамический SQL |
| OBJECT_ID / OBJECT_DEFINITION | ID объекта / его определение |
| DB_NAME / @@VERSION | текущая БД / версия |
| SCOPE_IDENTITY / @@ROWCOUNT | ID и число строк |

```sql
EXEC sys.sp_help N'lab.Products';
EXEC sys.sp_helptext N'lab.CalculateTotal';
EXEC sys.sp_executesql N'SELECT * FROM lab.Products WHERE Id=@Id',N'@Id INT',@Id=1;
```

Последний вызов вернёт стол при исходных данных. Параметры защищают значения, но не произвольные имена таблиц; используйте разрешённый список и корректное quoting. Метаданные могут зависеть от прав, а системные результаты — от версии.

| PostgreSQL | Что увидим |
|---|---|
| version(), current_database(), current_schema(), current_user | окружение |
| pg_typeof(1) | тип integer |
| pg_get_functiondef(oid) | определение функции / процедуры |
| pg_get_indexdef(oid), pg_get_viewdef(oid) | DDL индекса / представления |
| pg_relation_size, pg_total_relation_size, pg_size_pretty | размеры и форматирование |
| pg_indexes, pg_index | сведения об индексах |
| pg_proc | каталог функций/процедур; prokind различает виды |
| information_schema.routines | доступные routines |

```sql
SELECT pg_get_functiondef('lab.calculate_total(numeric,integer)'::regprocedure);
SELECT pg_size_pretty(pg_total_relation_size('lab.products'));
SELECT routine_name,routine_type FROM information_schema.routines WHERE routine_schema='lab';
```

[Метаданные SQL Server](sql-server/examples/19_metadata.sql) · [PostgreSQL](postgresql/examples/19_metadata.sql). `regprocedure` помогает однозначно указать сигнатуру при перегрузках. При отсутствии объекта или прав результат может быть NULL либо исключением. Не изменяйте системные каталоги напрямую.

<a id="performance"></a>
## 11. Функции, процедуры и оптимизация

Перенос SELECT в функцию или процедуру не гарантирует ускорения. План зависит от статистики, индексов, параметров, размера таблицы и оптимизатора. Простое оборачивание индексированного столбца в выражение может ухудшить возможность эффективного поиска (sargability). SQL Server 2019+ при соответствующих условиях может встраивать scalar UDF; inline TVF часто доступна оптимизатору как выражение запроса. MSTVF имеет дополнительные особенности оценок кардинальности; возможны современные оптимизации (interleaved execution). PostgreSQL может встраивать некоторые SQL-функции. Не выдавайте предположение за измерение.

1. Выполните [SQL Server dataset](sql-server/optimization/01_dataset.sql) или [PostgreSQL dataset](postgresql/optimization/01_dataset.sql). Это отдельная таблица на 50 000 строк; исходные товары не меняются.
2. SQL Server: включите Actual Execution Plan (Ctrl+M в SSMS), выполните [20_optimization](sql-server/examples/20_optimization.sql). Смотрите logical reads, CPU, время, estimates/actual rows.
3. PostgreSQL: [20_optimization](postgresql/examples/20_optimization.sql) содержит EXPLAIN (ANALYZE, BUFFERS). Сравните cost, rows, actual time, buffers, Seq Scan / Index Scan / Bitmap Scan.
4. Все варианты читают 50 подходящих строк. Уберите индекс `DROP INDEX IX_Perf_Price ON lab.PerfProducts` или `DROP INDEX lab.ix_perf_price` в своей СУБД, повторите и восстановите индекс с dataset.
5. Запишите таблицу измерений: вариант, тип доступа, оценённые/фактические строки, чтения, время, вывод. Повторите несколько раз, отметьте влияние кэша и селективности. На маленькой таблице Scan может быть дешевле Seek.

`EXPLAIN ANALYZE` реально выполняет запрос, не используйте его с DML или функцией с побочным эффектом в учебном опыте. Оценочный EXPLAIN не выполняет запрос на выборку. SQL Server STATISTICS IO/TIME даёт диагностические сообщения, Actual Plan выполняет запрос. На текущем этапе измеряем только безопасные чтения.

<a id="crud"></a>
## 12. CRUD на стороне SQL

| Операция | SQL Server | PostgreSQL |
|---|---|---|
| Create | процедура INSERT + OUTPUT или ID | процедура INSERT + OUT или VOLATILE функция с RETURNING |
| Read All/By ID | TVF или процедура SELECT | TABLE/SETOF функция |
| Update | процедура UPDATE + rowcount / OUTPUT | процедура OUT или VOLATILE функция RETURNING |
| Delete | процедура DELETE + bit / OUTPUT DELETED | процедура OUT или VOLATILE функция RETURNING |

Разделы 10–17 демонстрируют разные контракты на материалах и продуктах. Итоговое задание объединяет методы продукта. В SQL Server полный CRUD только UDF невозможен; в PostgreSQL можно реализовать функцию записи, но тогда даже SELECT может менять данные. Не используйте такие вызовы в GET, аналитических запросах или оптимизационных экспериментах без понимания эффектов. Объект не должен сам безусловно возвращать успех. Для чтения допускается пустой набор, для обновления/удаления — bool или число строк; ошибки ограничений не скрываем.

<a id="errors"></a>
## 13. Типичные ошибки

| Ошибка | Как исправить |
|---|---|
| INSERT в T-SQL UDF | Использовать процедуру или обычный DML |
| EXEC функции PG / CALL функции | SELECT для функции, CALL для процедуры |
| RETURNS у PG процедуры | OUT/INOUT, без RETURNS |
| Несовпадение типа/формата результата | Проверить объявление и SELECT/RETURN |
| Забыли OUTPUT при EXEC | Указать OUTPUT и переменную |
| RETURN SQL Server воспринимают как произвольный объект | Это целочисленный статус процедуры |
| @Price<0 не ловит NULL | Явно IS NULL |
| UPDATE/DELETE без WHERE | Проверить целевое условие, rowcount |
| Считывают @@ROWCOUNT после PRINT/SET | Сохранить сразу после нужного DML |
| Параметр совпадает с именем столбца | Префикс p_, алиас таблицы, квалификация |
| GO посылают как SQL из приложения | GO — команда клиента, отправлять пакеты отдельно |
| Любая функция помечена IMMUTABLE | Оценить зависимости и побочные эффекты |
| Все ошибки превращают в 0 | Разделить ожидаемые и технические причины |
| Динамический SQL через конкатенацию | Параметры для значений, allowlist для имён |
| Считают, что процедура всегда быстрее | Измерить план и статистику |
| Меняют сигнатуру без проверки зависимостей | Миграция и повторные тесты |

Права: на продакшене не используйте административную учётную запись в приложении. SQL Server GRANT EXECUTE на процедуру и SELECT на нужный объект; PostgreSQL GRANT EXECUTE на routine плюс права схемы и другие необходимые права. Контекст выполнения, ownership chaining, SECURITY DEFINER и search_path требуют отдельного изучения; один GRANT не гарантирует изоляцию таблиц. В учебной БД работаем с разрешённым окружением.

<a id="integration"></a>
## 14. Как приложение вызывает SQL-объекты

Это только справочные фрагменты, не зависимости и не запускаемые части данного репозитория. Подключение, драйвер и параметризация должны быть настроены отдельно. Репозиторий может заменить прямой SQL на вызов функции/процедуры без изменения сервиса, если контракт остаётся прежним.

```javascript
// PostgreSQL: node-postgres (вне основного стека)
const result = await pool.query("SELECT * FROM lab.products_by_price($1,$2)", [1000,3000]);
// SQL Server: mssql
const response = await pool.request().input("Prefix",sql.NVarChar(100),"Лес").execute("lab.ListSuppliers");
```

```python
# PostgreSQL: psycopg 3
cursor.execute("SELECT * FROM lab.products_by_price(%s,%s)",(1000,3000))
rows = cursor.fetchall()
# SQL Server: pyodbc
cursor.execute("EXEC lab.ListSuppliers @Prefix=?",("Лес",))
```

```csharp
// Microsoft.Data.SqlClient, connection уже открыт
using var cmd = new SqlCommand("lab.ListSuppliers", connection);
cmd.CommandType = System.Data.CommandType.StoredProcedure;
cmd.Parameters.Add("@Prefix", System.Data.SqlDbType.NVarChar, 100).Value = "Лес";
using var reader = cmd.ExecuteReader();
// Npgsql: обычный параметризованный SELECT для функции PG
using var pg = new NpgsqlCommand("SELECT * FROM lab.products_by_price($1,$2)", pgConnection);
pg.Parameters.Add(new NpgsqlParameter { Value = 1000m });
pg.Parameters.Add(new NpgsqlParameter { Value = 3000m });
```

Выходные параметры: в mssql `.output(...)` и `result.output`, в SqlClient Direction.Output, в PostgreSQL CALL возвращает строку OUT; pyodbc можно обернуть EXEC с OUTPUT-переменной и SELECT. Ошибки драйвера переводят в прикладной контракт на границе Infrastructure. В psycopg 3 context manager подключения отличается от sqlite3: при выходе он закрывает соединение. Не смешивайте соглашения разных библиотек.

<a id="next"></a>
## 15. Что пока не изучаем подробно

Транзакции объединяют операции, чтобы их изменения были согласованы. Процедура сама по себе не универсальная гарантия атомарности. SQL Server и PostgreSQL имеют различную семантику выполнения и ограничения управления транзакциями; в PostgreSQL транзакционные команды внутри процедуры допустимы только в определённых контекстах CALL. Функция не управляет транзакцией самостоятельно. В учебных бизнес-процедурах изменение выполняется одним DML. Служебные DO-блоки PostgreSQL для тестов/сброса используются как готовая обёртка, не как тема транзакций.

Триггер автоматически реагирует на событие (например, INSERT/UPDATE/DELETE); функция/процедура вызывается явно или из другого программного объекта. Разработка триггеров, уровни изоляции, блокировки, SAVEPOINT, многокомандные бизнес-операции и сложное разграничение прав — будущие темы. Вопрос на размышление: если уменьшили остаток и не записали историю, как вернуть согласованное состояние?

<a id="practice"></a>
## 16. Практика и самопроверка

[Пять заданий и итоговая CRUD-лабораторная](TASKS.md). В каждой СУБД есть файлы-заготовки. [SQL-тренажёр](trainer/index.html) открывается локально в браузере: сравнение диалектов и короткий тест, без выполнения SQL. В GitHub HTML обычно отображается как исходник; скачайте и откройте локально. Полные решения и проверочные скрипты поставляются преподавателю отдельно от студенческих материалов.

Перед сдачей: reset исходных данных, выполнить определение, проверить корректный вызов, нулевой/NULL/несуществующий ID, повторить вызов, показать состояние таблицы. Не рассчитывайте на конкретный новый ID, если уже запускались вставки. При проверке оптимизации записать фактический план. Сдать `.sql` и небольшой отчёт с результатами. SQL-файлы репозитория подготовлены для выполнения на соответствующих серверах; см. [ограничения проверки](../VALIDATION.md).

### Контрольные вопросы ГИА

1. Для чего разработчику SQL-функции и процедуры? Приведите реальный пример.
2. Назовите три вида T-SQL UDF. Чем отличаются iTVF/MSTVF?
3. Чем RETURNS TABLE отличается от скалярного RETURNS?
4. Что означают LANGUAGE SQL и PL/pgSQL?
5. Что означают IMMUTABLE/STABLE/VOLATILE?
6. Может ли функция менять таблицу? Сравните СУБД.
7. Как вызвать функцию и процедуру?
8. Что такое IN/OUT/INOUT/OUTPUT?
9. Как вернуть ID созданной строки и всю строку?
10. Что такое RETURN процедуры SQL Server?
11. Как проверить число затронутых строк?
12. Почему UPDATE 0 строк не обязательно ошибка?
13. Как проверить NULL и отрицательную цену?
14. Что такое TRY/CATCH и RAISE EXCEPTION?
15. Как посмотреть исходник чужой процедуры?
16. Чем VIEW отличается от табличной функции?
17. Зачем схемы и перегрузки?
18. Всегда ли функция ускоряет запрос?
19. Почему EXPLAIN ANALYZE опасен с изменяющим запросом?
20. Гарантирует ли процедура атомарность всех команд? Где должна находиться логика приложения?

<a id="sources"></a>
## 17. Официальная документация

- [SQL Server CREATE FUNCTION](https://learn.microsoft.com/en-us/sql/t-sql/statements/create-function-transact-sql)
- [SQL Server CREATE PROCEDURE](https://learn.microsoft.com/en-us/sql/t-sql/statements/create-procedure-transact-sql)
- [SQL Server return data from a stored procedure](https://learn.microsoft.com/en-us/sql/relational-databases/stored-procedures/return-data-from-a-stored-procedure)
- [SQL Server scalar UDF inlining](https://learn.microsoft.com/en-us/sql/relational-databases/user-defined-functions/scalar-udf-inlining)
- [SQL Server system stored procedures](https://learn.microsoft.com/en-us/sql/relational-databases/system-stored-procedures/system-stored-procedures-transact-sql)
- [PostgreSQL 14 CREATE FUNCTION](https://www.postgresql.org/docs/14/sql-createfunction.html)
- [PostgreSQL 14 CREATE PROCEDURE](https://www.postgresql.org/docs/14/sql-createprocedure.html), [CALL](https://www.postgresql.org/docs/14/sql-call.html)
- [PostgreSQL PL/pgSQL](https://www.postgresql.org/docs/14/plpgsql.html), [function volatility](https://www.postgresql.org/docs/14/xfunc-volatility.html)
- [PostgreSQL functions](https://www.postgresql.org/docs/14/functions.html), [EXPLAIN](https://www.postgresql.org/docs/14/using-explain.html)

[↑ К началу](#why) · [Главная](../README.md)
