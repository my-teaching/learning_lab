// Фрагменты для чтения. Для сборки нужны .NET и Microsoft.Data.Sqlite.
using System;
using System.Linq;
using System.Collections.Generic;
using System.IO;
using System.Text.Json;
using Microsoft.Data.Sqlite;

// 1. Модель и контракт репозитория.
public record Product(int Id, string Name, int PriceCents, int Quantity);

public interface IProductRepository
{
    Product Create(Product data);
    IReadOnlyList<Product> GetAll();
    Product? GetById(int id);
    bool Update(Product product);
    bool Remove(int id);
}

// 2. Класс для хранения в памяти.
public class MemoryRepository : IProductRepository
{
    private readonly List<Product> products = new();
    private int nextId = 1;

    // CREATE — ID выдаётся внутри хранилища.
    public Product Create(Product data)
    {
        var product = data with { Id = nextId++ };
        products.Add(product);
        return product;
    }

    // READ
    public IReadOnlyList<Product> GetAll() => products.ToArray();
    public Product? GetById(int id) => products.FirstOrDefault(p => p.Id == id);

    // UPDATE — ищем по ID, не по индексу.
    public bool Update(Product product)
    {
        int index = products.FindIndex(p => p.Id == product.Id);
        if (index < 0)
            return false;
        products[index] = product;
        return true;
    }

    // DELETE — количество удалённых записей превращаем в bool.
    public bool Remove(int id) => products.RemoveAll(p => p.Id == id) > 0;
}

// 3. Сервис работает через интерфейс, а не конкретный класс.
public class ProductService(IProductRepository repository)
{
    public Product Create(Product product) => repository.Create(product);
    public Product Get(int id) => repository.GetById(id) ?? throw new KeyNotFoundException();
    public void Delete(int id)
    {
        if (!repository.Remove(id))
            throw new KeyNotFoundException("Товар не найден");
    }
}

// 4. Сравнение JSON и SQLite. Не полноценные репозитории.
public static class StorageExamples
{
    // В полноценном JSON-хранилище сохраняйте и счётчик ID.
    public static void Save(string path, List<Product> products)
    {
        File.WriteAllText(path, JsonSerializer.Serialize(products));
    }
    public static List<Product> Load(string path)
    {
        return JsonSerializer.Deserialize<List<Product>>(File.ReadAllText(path))
            ?? throw new InvalidDataException();
    }

    // using освобождает соединение и команду при выходе из метода.
    public static int DeleteSql(string path, int id)
    {
        using var conn = new SqliteConnection($"Data Source={path}");
        conn.Open();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "DELETE FROM products WHERE id = $id";
        cmd.Parameters.AddWithValue("$id", id);
        return cmd.ExecuteNonQuery();
    }

    public static long CreateSql(string path, Product p)
    {
        using var conn = new SqliteConnection($"Data Source={path}");
        conn.Open();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "INSERT INTO products(name,price_cents,quantity) VALUES($n,$p,$q) RETURNING id";
        cmd.Parameters.AddWithValue("$n", p.Name);
        cmd.Parameters.AddWithValue("$p", p.PriceCents);
        cmd.Parameters.AddWithValue("$q", p.Quantity);
        return Convert.ToInt64(cmd.ExecuteScalar());
    }
}
