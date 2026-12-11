# C# · справочные фрагменты

[← CRUD](../README.md) · [Основной исходник](CrudExamples.cs)

Эти материалы предназначены для сравнительного чтения. Они не образуют самостоятельный .NET проект и не требуют Visual Studio. Основной исходник использует синтаксис C# 12 (.NET 8). Для запуска C# отдельно понадобились бы .NET SDK и пакет Microsoft.Data.Sqlite; в данном курсе запускаются JavaScript и Python.

## Первый шаг: числа

```csharp
var numbers = new List<int> { 10, 20, 30 };
numbers.Add(40);          // Create
int second = numbers[1];  // Read
numbers[1] = 25;          // Update
numbers.RemoveAt(0);      // Delete
```

Это тот же пример, что в [уроке 01](../lessons/01-first-crud.md), только на C#. Перед обращением к индексу в полноценной функции нужно проверить границы списка. В этом файле показываем лишь синтаксис.

## Функциональный подход, коллекции

```csharp
var products = new List<Product>();
int nextId = 1;
Product Create(string name, int priceCents, int quantity)
{
    var p = new Product(nextId++, name, priceCents, quantity);
    products.Add(p);
    return p;
}
Product? Find(int id) => products.FirstOrDefault(p => p.Id == id);
List<Product> GetAll() => products.ToList();
bool Update(Product product)
{
    int i = products.FindIndex(p => p.Id == product.Id);
    if (i < 0) return false;
    products[i] = product;
    return true;
}
bool Remove(int id) => products.RemoveAll(p => p.Id == id) > 0;
```

Пример предполагает `record Product` из исходника и `using System.Linq; using System.Collections.Generic;`. Для JSON можно сериализовать состояние со счётчиком, а не только List. В файле исходника методы Save/Load специально показывают базовый синтаксис сериализации без обещания транзакционности. В C# record удобно создавать изменённые копии через `with`.

## Работа с SQLite

```csharp
using var conn = new SqliteConnection(connectionString);
conn.Open();
using var cmd = conn.CreateCommand();
cmd.CommandText = "SELECT id,name,price_cents,quantity FROM products WHERE id=$id";
cmd.Parameters.AddWithValue("$id", id);
using var reader = cmd.ExecuteReader();
Product? p = reader.Read() ? new Product(reader.GetInt32(0), reader.GetString(1), reader.GetInt32(2), reader.GetInt32(3)) : null;
```

Для Update/Delete `ExecuteNonQuery()` возвращает число строк. Для Create `ExecuteScalar()` может получить ID через RETURNING. `using` освобождает ресурсы в обратном порядке. В общей транзакции передавайте connection и transaction, не создавайте отдельную транзакцию на каждую команду.

## Варианты контрактов

```csharp
void DeleteOrThrow(int id) { if (!repository.Remove(id)) throw new KeyNotFoundException(); }
bool TryDelete(int id) => repository.Remove(id);
int CreateId(Product p) => repository.Create(p).Id;
Product CreateRow(Product p) => repository.Create(p);
Product? Find(int id) => repository.GetById(id);
IReadOnlyList<Product> List() => repository.GetAll();
```

`Result<T>` можно выразить record с Value/Error; `enum UpdateStatus { Updated, NotFound, Conflict }` — явные исходы; `Task<Product>` — асинхронный результат. Для учебного синхронного репозитория не нужно бессмысленно оборачивать работу в Task. C# `decimal` — десятичная арифметика, но здесь используем копейки как в JS/Python.
