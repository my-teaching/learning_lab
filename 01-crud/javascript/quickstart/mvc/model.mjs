// Model хранит карточки. Здесь нет console.log и бизнес-сценариев.
function checkId(id) {
    if (!Number.isSafeInteger(id) || id < 1) {
        throw new Error("ID должен быть положительным целым числом");
    }
}

export class ProductModel {
    constructor() {
        this.products = [{ id: 1, name: "Мышь", price_cents: 150000, quantity: 3 }];
        this.nextId = 2;
    }

    create(data) {
        const product = { id: this.nextId++, name: data.name,
            price_cents: data.price_cents, quantity: data.quantity };
        this.products.push(product);
        return { ...product };
    }

    getAll() {
        return this.products.map(product => ({ ...product }));
    }

    getById(id) {
        checkId(id);
        const product = this.products.find(product => product.id === id);
        return product ? { ...product } : null;
    }

    // Сервис передаёт уже проверенные поля целиком.
    update(id, data) {
        checkId(id);
        const index = this.products.findIndex(product => product.id === id);
        if (index === -1) return null;
        const product = { id, name: data.name,
            price_cents: data.price_cents, quantity: data.quantity };
        this.products[index] = product;
        return { ...product };
    }

    remove(id) {
        checkId(id);
        const index = this.products.findIndex(product => product.id === id);
        if (index === -1) return false;
        this.products.splice(index, 1);
        return true;
    }
}
