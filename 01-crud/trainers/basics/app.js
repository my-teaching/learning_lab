// Состояние двух учебных режимов. Никакого сервера или файла здесь нет.
const $ = id => document.getElementById(id);
let mode = "numbers";
let operation = "create";
let numbers;
let products;
let nextId;

function reset() {
    numbers = [10, 20, 30];
    products = [
        { id: 1, name: "Клавиатура", price_cents: 250000, quantity: 15 },
        { id: 2, name: "Мышь", price_cents: 150000, quantity: 30 },
        { id: 3, name: "Монитор", price_cents: 2200000, quantity: 8 }
    ];
    nextId = 4;
    for (const id of ["call", "result", "before", "after"]) $(id).textContent = "—";
    message("Исходные данные восстановлены");
    render();
}

// CREATE / READ / UPDATE / DELETE для чисел.
function changeNumbers(op, index, value) {
    if (op === "create") {
        numbers.push(value);
        return undefined;
    }
    const exists = index >= 0 && index < numbers.length;
    if (op === "read") return exists ? numbers[index] : undefined;
    if (!exists) return false;
    if (op === "update") numbers[index] = value;
    if (op === "delete") numbers.splice(index, 1);
    return true;
}

// CREATE / READ / UPDATE / DELETE для карточек.
function changeProducts(op, id, data) {
    if (op === "create") {
        const product = { id: nextId++, ...data };
        products.push(product);
        return { ...product };
    }
    const index = products.findIndex(product => product.id === id);
    if (op === "read") return index === -1 ? null : { ...products[index] };
    if (index === -1) return false;
    if (op === "update") products[index] = { id, ...data };
    if (op === "delete") products.splice(index, 1);
    return true;
}

// Валидация ввода отделена от операций с данными.
function integer(id, minimum) {
    const text = $(id).value.trim();
    const value = Number(text);
    if (!text || !Number.isSafeInteger(value) || value < minimum) {
        throw new Error("Введите допустимое целое число");
    }
    return value;
}

function inputData() {
    const name = $("name").value.trim();
    if (!name || [...name].length > 100) throw new Error("Введите название (1–100 символов)");
    const price = integer("price", 0);
    const quantity = integer("quantity", 0);
    if (price > 1000000000 || quantity > 1000000) throw new Error("Значение вне учебного диапазона");
    return { name, price_cents: price, quantity };
}

// UI: рисуем состояние, не изменяя данные.
function state() {
    return mode === "numbers" ? [...numbers] : products.map(product => ({ ...product }));
}
function show(value) {
    return value === undefined ? "undefined (нет результата)" : JSON.stringify(value, null, 2);
}
function message(text, error = false) {
    $("message").textContent = text;
    $("message").className = error ? "error" : "";
}
function render() {
    $("numbers-mode").setAttribute("aria-pressed", String(mode === "numbers"));
    $("objects-mode").setAttribute("aria-pressed", String(mode === "objects"));
    $("mode-help").textContent = mode === "numbers" ? "Индекс — позиция элемента, начиная с нуля." : "ID остаётся прежним при удалении соседних записей.";
    const headers = mode === "numbers" ? ["Индекс", "Значение"] : ["Индекс", "ID", "Название", "Цена, коп.", "Количество"];
    const head = document.createElement("tr");
    for (const title of headers) {
        const th = document.createElement("th");
        th.textContent = title;
        head.append(th);
    }
    $("columns").replaceChildren(head);
    $("rows").replaceChildren();
    state().forEach((item, index) => {
        const row = $("rows").insertRow();
        const values = mode === "numbers" ? [index, item] : [index, item.id, item.name, item.price_cents, item.quantity];
        for (const value of values) row.insertCell().textContent = value;
    });
    $("key-label").textContent = mode === "numbers" ? "Индекс" : "ID товара";
    const writes = operation === "create" || operation === "update";
    $("key-field").hidden = operation === "create";
    $("value-field").hidden = !(writes && mode === "numbers");
    for (const id of ["name-field", "price-field", "quantity-field"]) $(id).hidden = !(writes && mode === "objects");
    for (const button of $("operations").querySelectorAll("button")) button.setAttribute("aria-pressed", String(button.dataset.op === operation));
    const labels = { create: "Добавляем новую запись.", read: "Читаем одну запись, ничего не меняя.", update: "Изменяем существующую запись.", delete: "Удаляем только найденную запись." };
    $("operation-help").textContent = labels[operation];
    const mapping = { create: "Create → INSERT → POST", read: "Read → SELECT → GET", update: "Update → UPDATE → PUT/PATCH", delete: "Delete → DELETE → DELETE" };
    $("mapping").textContent = mapping[operation] + ". Здесь запросы SQL и HTTP не выполняются.";
}

// Вызываем нужную функцию и показываем её фактический результат.
$("operation-form").addEventListener("submit", event => {
    event.preventDefault();
    $("before").textContent = show(state());
    try {
        const key = operation === "create" ? null : integer("key", mode === "numbers" ? 0 : 1);
        const writes = operation === "create" || operation === "update";
        const data = writes ? (mode === "numbers" ? integer("value", Number.MIN_SAFE_INTEGER) : inputData()) : undefined;
        const args = operation === "create" ? [data] : writes ? [key, data] : [key];
        $("call").textContent = `${operation}(${args.map(x => JSON.stringify(x)).join(", ")})`;
        const result = mode === "numbers" ? changeNumbers(operation, key, data) : changeProducts(operation, key, data);
        $("result").textContent = show(result);
        message(result === false || result === null || (result === undefined && operation === "read") ? "Запись не найдена. Данные не изменены." : "Операция завершена. Сравните состояние до и после.");
    } catch (error) {
        $("call").textContent = "Проверка ввода";
        $("result").textContent = `Исключение: ${error.message}`;
        message(error.message, true);
    }
    $("after").textContent = show(state());
    render();
});
$("read-all").onclick = () => {
    operation = "read";
    $("call").textContent = "getAll()";
    $("before").textContent = show(state());
    $("result").textContent = show(state());
    $("after").textContent = show(state());
    message("Read All не изменяет данные");
    render();
};
$("numbers-mode").onclick = () => { mode = "numbers"; reset(); };
$("objects-mode").onclick = () => { mode = "objects"; reset(); };
$("reset").onclick = reset;
for (const button of $("operations").querySelectorAll("button")) {
    button.onclick = () => { operation = button.dataset.op; render(); };
}
reset();
