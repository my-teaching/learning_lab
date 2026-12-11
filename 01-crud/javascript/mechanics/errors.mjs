import { MemoryRepository } from "../classes/memory.mjs";

const repository = new MemoryRepository();
class NotFoundError extends Error {}

// Вариант 1. Обычное отсутствие записи — не обязательно исключение.
function find(id) {
    return repository.getById(id);
}

// Вариант 2. Вызывающему обязательно нужен товар, иначе сценарий невозможен.
function findOrThrow(id) {
    const product = repository.getById(id);
    if (product === null) {
        throw new NotFoundError("Товар не найден");
    }
    return product;
}

// Вариант 3. Ожидаемые ошибки возвращаем в структурированном виде.
function findResult(text) {
    if (typeof text !== "string" || !/^\d+$/.test(text.trim())) {
        return { ok: false, error: { code: "INVALID_ID" } };
    }
    const id = Number(text);
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
        return { ok: false, error: { code: "INVALID_ID" } };
    }
    const product = repository.getById(id);
    if (product === null) {
        return { ok: false, error: { code: "NOT_FOUND" } };
    }
    return { ok: true, value: product };
}

console.log("find(999):", find(999));
for (const input of ["", "abc", "0", "1", "999"]) {
    console.log("Result:", JSON.stringify(input), findResult(input));
}

// Ошибка возникает в функции, а обрабатывается в вызывающем коде.
try {
    console.log(findOrThrow(999));
} catch (error) {
    if (!(error instanceof NotFoundError)) {
        throw error;
    }
    console.log("Сообщение для пользователя:", error.message);
} finally {
    console.log("Завершающая часть выполнится в любом случае");
}
