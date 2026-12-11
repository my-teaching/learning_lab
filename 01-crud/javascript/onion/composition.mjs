import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { MemoryRepository } from "./infrastructure/memory.mjs";
import { JsonRepository } from "./infrastructure/json.mjs";
import { SQLiteRepository } from "./infrastructure/sqlite.mjs";
import { ProductService } from "./application/service.mjs";

// Это единственное место, где выбираем конкретный источник данных.
export function makeService(storage = "memory", dir = fileURLToPath(new URL("./runtime/", import.meta.url))) {
    let repository;
    if (storage === "memory") {
        repository = new MemoryRepository();
    } else if (storage === "json") {
        repository = new JsonRepository(join(dir, "products.json"));
    } else if (storage === "sqlite") {
        repository = new SQLiteRepository(join(dir, "products.sqlite"));
    } else {
        throw new Error("Выберите memory, json или sqlite");
    }
    // Передаём готовую зависимость сервису, а не создаём её внутри сервиса.
    return new ProductService(repository);
}
