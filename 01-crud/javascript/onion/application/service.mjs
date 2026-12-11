import { checkId, productFields, Product, ValidationError } from "../domain/product.mjs";
import { checkRepository } from "./contract.mjs";
import { toProductDto } from "./dto.mjs";

export class NotFoundError extends Error {}
export class ConflictError extends Error {}

function dto(row) {
    const product = new Product(row.id, row);
    return toProductDto(product);
}

// Сервис знает набор методов репозитория, но не способ хранения.
export class ProductService {
    constructor(repository) {
        this.repo = checkRepository(repository);
    }

    // CREATE — сначала правила данных, потом сохранение, потом DTO.
    create(data) {
        const fields = productFields(data);
        const saved = this.repo.create(fields);
        return dto(saved);
    }

    // READ — список может быть пустым, а конкретный товар обязателен.
    getAll() {
        return this.repo.getAll().map(dto);
    }

    getById(id) {
        checkId(id);
        const row = this.repo.getById(id);
        if (row === null) {
            throw new NotFoundError("Товар не найден");
        }
        return dto(row);
    }

    search(query) {
        if (typeof query !== "string") {
            throw new ValidationError("Нужна строка");
        }
        return this.repo.search(query).map(dto);
    }

    // Дополнительный Read. Для большой БД страницу лучше получать через SQL.
    getPage(page = 1, size = 10) {
        const offset = (page - 1) * size;
        if (!Number.isSafeInteger(page) || page < 1 ||
            !Number.isInteger(size) || size < 1 || size > 100 ||
            !Number.isSafeInteger(offset)) {
            throw new ValidationError("Некорректная страница");
        }
        const all = this.getAll();
        return { items: all.slice(offset, offset + size), total: all.length, page, size };
    }

    // UPDATE — репозиторий вернул bool, сервис при отказе выбрасывает ошибку.
    update(id, data) {
        checkId(id);
        const fields = productFields(data);
        const updated = this.repo.update(id, fields);
        if (!updated) {
            throw new NotFoundError("Товар не найден");
        }
    }

    // PATCH — сохраняем остальные поля, даже если новое значение равно нулю.
    patch(id, changes) {
        const allowed = ["name", "price_cents", "quantity"];
        if (!changes || typeof changes !== "object" || Array.isArray(changes)) {
            throw new ValidationError("Ожидается объект изменений");
        }
        const keys = Object.keys(changes);
        if (keys.length === 0 || keys.some(key => !allowed.includes(key))) {
            throw new ValidationError("Недопустимые поля");
        }
        const old = this.getById(id);
        this.update(id, { ...old, ...changes });
        // В многопользовательской системе понадобится контроль версии.
    }

    // DELETE — успешное завершение без return; ошибки перехватывает UI.
    remove(id) {
        checkId(id);
        if (!this.repo.remove(id)) {
            throw new NotFoundError("Товар не найден");
        }
    }
}
