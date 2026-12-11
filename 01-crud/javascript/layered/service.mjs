export class NotFoundError extends Error {}
export class BusinessError extends Error {}

export class ProductService {
    constructor(repository) {
        this.repository = repository;
    }

    create(data) {
        return this.repository.create(data);
    }

    getAll() {
        return this.repository.getAll();
    }

    getById(id) {
        const product = this.repository.getById(id);
        if (product === null) {
            throw new NotFoundError("Товар не найден");
        }
        return product;
    }

    update(id, data) {
        if (!this.repository.update(id, data)) {
            throw new NotFoundError("Товар не найден");
        }
    }

    // Правило магазина, а не ограничение массива: нельзя удалять остаток.
    remove(id) {
        const product = this.getById(id);
        if (product.quantity > 0) {
            throw new BusinessError("Сначала спишите или реализуйте остаток товара");
        }
        if (!this.repository.remove(id)) {
            throw new NotFoundError("Товар не найден");
        }
    }
}
