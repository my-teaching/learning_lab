import { pathToFileURL } from "node:url";

const SEED = [
    { id: 1, name: "Клавиатура", price_cents: 250000, quantity: 15 },
    { id: 2, name: "Мышь", price_cents: 150000, quantity: 30 },
    { id: 3, name: "Монитор", price_cents: 2200000, quantity: 8 }
];

// Проверки общие для Create и Update. Не принимаем чужой ID из data.
const MAX_ID = 2147483647;
function checkId(id) {
    if (!Number.isInteger(id) || id < 1 || id > MAX_ID) {
        throw new RangeError("Некорректный ID");
    }
}

function validate(data) {
    if (!data || typeof data.name !== "string") {
        throw new TypeError("Требуется название товара");
    }
    const name = data.name.trim();
    if (!name || [...name].length > 100) {
        throw new RangeError("Название: от 1 до 100 символов");
    }
    if (!Number.isInteger(data.price_cents) || data.price_cents < 0 || data.price_cents > 1000000000) {
        throw new RangeError("Некорректная цена в копейках");
    }
    if (!Number.isInteger(data.quantity) || data.quantity < 0 || data.quantity > 1000000) {
        throw new RangeError("Некорректный остаток");
    }
    return { name, price_cents: data.price_cents, quantity: data.quantity };
}

// Один экземпляр класса — один независимый список товаров.
export class MemoryRepository {
    constructor() {
        this.products = SEED.map(product => ({ ...product }));
        this.nextId = 4;
    }

    // CREATE
    create(data) {
        const fields = validate(data);
        if (this.nextId > MAX_ID) {
            throw new RangeError("Закончились ID");
        }
        const product = { id: this.nextId, ...fields };
        this.nextId += 1;
        this.products.push(product);
        return { ...product };
    }

    // READ
    getAll() {
        return this.products.map(product => ({ ...product }));
    }

    getById(id) {
        checkId(id);
        const product = this.products.find(product => product.id === id);
        return product ? { ...product } : null;
    }

    search(query) {
        if (typeof query !== "string") {
            throw new TypeError("Нужна строка");
        }
        return this.getAll().filter(product =>
            product.name.toLowerCase().includes(query.toLowerCase())
        );
    }

    // UPDATE
    update(id, data) {
        checkId(id);
        const fields = validate(data);
        const index = this.products.findIndex(product => product.id === id);
        if (index === -1) {
            return false;
        }
        this.products[index] = { id, ...fields };
        return true;
    }

    // DELETE
    remove(id) {
        checkId(id);
        const index = this.products.findIndex(product => product.id === id);
        if (index === -1) {
            return false;
        }
        this.products.splice(index, 1);
        return true;
    }
}

// Проверочный сценарий запускается только при прямом запуске файла.
function demo(repo) {
    const product = repo.create({ name: "Наушники", price_cents: 350000, quantity: 10 });
    console.log("CREATE:", product);
    console.log("READ:", repo.getById(product.id));
    console.log("SEARCH:", repo.search("клав"));
    console.log("UPDATE:", repo.update(product.id, { ...product, quantity: 0 }));
    console.log("После Update:", repo.getById(product.id));
    console.log("DELETE:", repo.remove(product.id));
    console.log("После Delete:", repo.getById(product.id));
    console.table(repo.getAll());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const first = new MemoryRepository();
    const second = new MemoryRepository();
    demo(first);
    first.remove(1);
    console.log("Первый склад:", first.getAll().length); // 2
    console.log("Второй склад:", second.getAll().length); // 3
}
