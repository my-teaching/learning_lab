import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, unlinkSync } from "node:fs";
import { randomUUID } from "node:crypto";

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

// Не подменяем повреждённый файл пустым списком.
function readState(file) {
    const state = JSON.parse(readFileSync(file, "utf8"));
    if (!state || !Array.isArray(state.products) || !Number.isInteger(state.next_id) || state.next_id < 1 || state.next_id > MAX_ID + 1)
        throw new Error("Повреждён формат хранилища");
    const ids = new Set();
    for (const p of state.products) {
        checkId(p.id);
        validate(p);
        if (ids.has(p.id) || p.id >= state.next_id) throw new Error("Некорректные ID в JSON");
        ids.add(p.id);
    }
    return state;
}
function writeState(file, state) {
    // Сначала пишем временный файл, затем заменяем основной.
    const temp = `${file}.${randomUUID()}.tmp`;
    try {
        writeFileSync(temp, JSON.stringify(state, null, 2), {encoding:"utf8", flag:"wx"});
        renameSync(temp, file);
    } finally {
        if (existsSync(temp)) {
            unlinkSync(temp);
        }
    }
}
function initFile(file) {
    mkdirSync(dirname(file), {recursive:true});
    if (!existsSync(file)) writeState(file, {next_id:4, products:structuredClone(SEED)});
}

const DEFAULT_FILE = join(dirname(fileURLToPath(import.meta.url)), "runtime", "classes-json.json");

export class JsonRepository {
    constructor(file = DEFAULT_FILE) {
        this.file = file;
        initFile(file);
    }

    // CREATE
    create(data) {
        const fields = validate(data);
        const state = readState(this.file);
        if (state.next_id > MAX_ID) throw new RangeError("Закончились ID");
        const product = {id: state.next_id++, ...fields};
        state.products.push(product);
        writeState(this.file, state);
        return {...product};
    }

    // READ
    getAll() {
        return readState(this.file).products.map(p => ({...p}));
    }

    getById(id) {
        checkId(id);
        const product = readState(this.file).products.find(p => p.id === id);
        return product ? {...product} : null;
    }

    search(query) {
        if (typeof query !== "string") throw new TypeError("Нужна строка");
        return this.getAll().filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
    }

    // UPDATE
    update(id, data) {
        checkId(id);
        const fields = validate(data);
        const state = readState(this.file);
        const index = state.products.findIndex(p => p.id === id);
        if (index === -1) return false;
        state.products[index] = {id, ...fields};
        writeState(this.file, state);
        return true;
    }

    // DELETE
    remove(id) {
        checkId(id);
        const state = readState(this.file);
        const index = state.products.findIndex(p => p.id === id);
        if (index === -1) return false;
        state.products.splice(index, 1);
        writeState(this.file, state);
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

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) demo(new JsonRepository());
