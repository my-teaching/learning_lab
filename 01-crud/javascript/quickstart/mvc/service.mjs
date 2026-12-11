// Service решает, какие данные и действия допустимы.
export class ValidationError extends Error {}
export class NotFoundError extends Error {}

function validate(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new ValidationError("Ожидается объект товара");
    }
    if (typeof data.name !== "string" || !data.name.trim()) {
        throw new ValidationError("Введите название");
    }
    if (!Number.isSafeInteger(data.price_cents) || data.price_cents < 0) {
        throw new ValidationError("Цена должна быть целым неотрицательным числом");
    }
    if (!Number.isSafeInteger(data.quantity) || data.quantity < 0) {
        throw new ValidationError("Количество должно быть целым неотрицательным числом");
    }
    return { name: data.name.trim(), price_cents: data.price_cents, quantity: data.quantity };
}

function checkId(id) {
    if (!Number.isSafeInteger(id) || id < 1) {
        throw new ValidationError("ID должен быть положительным целым числом");
    }
}

function mergeChanges(product, changes) {
    if (!changes || typeof changes !== "object" || Array.isArray(changes)) {
        throw new ValidationError("Ожидается объект изменений");
    }
    // Разрешаем менять только эти поля. ID остаётся прежним.
    for (const key of Object.keys(changes)) {
        if (!["name", "price_cents", "quantity"].includes(key)) {
            throw new ValidationError("Неизвестное поле: " + key);
        }
    }
    return validate({ ...product, ...changes });
}

export class ProductService {
    constructor(model) {
        this.model = model;
    }

    create(data) {
        return this.model.create(validate(data));
    }

    getAll() {
        return this.model.getAll();
    }

    getById(id) {
        checkId(id);
        const product = this.model.getById(id);
        if (product === null) throw new NotFoundError("Товар не найден");
        return product;
    }

    update(id, changes) {
        const product = this.getById(id);
        const updated = this.model.update(id, mergeChanges(product, changes));
        if (updated === null) throw new NotFoundError("Товар не найден");
        return updated;
    }

    remove(id) {
        checkId(id);
        if (!this.model.remove(id)) throw new NotFoundError("Товар не найден");
        return true;
    }
}
