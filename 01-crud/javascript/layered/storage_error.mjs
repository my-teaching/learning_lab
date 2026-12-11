import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { JsonRepository } from "../classes/json.mjs";

class StorageError extends Error {}

// Service знает, как преобразовать ошибку разбора JSON. Не скрывает её.
function getProducts(repository) {
    try {
        return repository.getAll();
    } catch (error) {
        if (error instanceof SyntaxError) {
            throw new StorageError("Файл товаров повреждён", { cause: error });
        }
        throw error;
    }
}

// Отдельный временный файл, не учебный эталон.
const directory = mkdtempSync(join(tmpdir(), "crud-errors-"));
try {
    const file = join(directory, "products.json");
    const repository = new JsonRepository(file);
    writeFileSync(file, "{", "utf8");

    // Presentation ловит известную ошибку и сообщает её пользователю.
    try {
        console.log(getProducts(repository));
    } catch (error) {
        if (!(error instanceof StorageError)) throw error;
        console.log("Сообщение:", error.message);
        console.log("Причина для разработчика:", error.cause.name);
    }
} finally {
    rmSync(directory, { recursive: true, force: true });
}
