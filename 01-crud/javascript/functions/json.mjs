import { existsSync, mkdirSync, copyFileSync, readFileSync, writeFileSync } from "node:fs";

// 1. Подготовка файла. Эталон никогда не изменяем.
const directory = new URL("./runtime/", import.meta.url);
const file = new URL("products.json", directory);
mkdirSync(directory, { recursive: true });
if (!existsSync(file)) {
    copyFileSync(new URL("../../data/products.json", import.meta.url), file);
}

// 2. Общие функции: читаем JSON и сохраняем обратно.
function load() {
    const text = readFileSync(file, "utf8");
    return JSON.parse(text);
}

function save(state) {
    // Простой учебный вариант для одного процесса.
    writeFileSync(file, JSON.stringify(state, null, 2), "utf8");
}

// 3. CREATE — счётчик ID тоже хранится в файле.
function create(data) {
    const state = load();
    const product = { ...data, id: state.next_id };
    state.next_id += 1;
    state.products.push(product);
    save(state);
    return product;
}

// 4. READ — чтение ничего не записывает в файл.
function getAll() {
    return load().products;
}

function getById(id) {
    const product = getAll().find(product => product.id === id);
    return product ?? null;
}

// 5. UPDATE — сначала читаем, затем меняем и сохраняем.
function update(id, data) {
    const state = load();
    const index = state.products.findIndex(product => product.id === id);
    if (index === -1) {
        return false;
    }
    state.products[index] = { ...data, id: id };
    save(state);
    return true;
}

// 6. DELETE — сохраняем изменённый список.
function remove(id) {
    const state = load();
    const index = state.products.findIndex(product => product.id === id);
    if (index === -1) {
        return false;
    }
    state.products.splice(index, 1);
    save(state);
    return true;
}

// 7. Запуск. Новый ID при каждом запуске, даже после удаления.
try {
    const product = create({ name: "Наушники", price_cents: 350000, quantity: 10 });
    console.log("Создано:", product);
    console.log("Read:", getById(product.id));
    console.log("Update:", update(product.id, { ...product, quantity: 0 }));
    console.log("После Update:", getById(product.id));
    console.log("Delete:", remove(product.id));
    console.table(getAll());
    console.log("Файл:", file.pathname);
} catch (error) {
    console.error("Не удалось выполнить операцию:", error.message);
    process.exitCode = 1;
}
