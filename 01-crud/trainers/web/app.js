const $ = id => document.getElementById(id);
const form = $("product");
let editing = null;
let busy = false;

// 1. Один помощник для реальных HTTP-запросов.
async function api(path, method = "GET", data) {
    const request = `${method} ${path}` + (data ? `\n${JSON.stringify(data, null, 2)}` : "");
    $("request").textContent = request;
    const response = await fetch(path, {
        method,
        headers: data ? { "Content-Type": "application/json" } : {},
        body: data ? JSON.stringify(data) : undefined
    });
    const value = response.status === 204 ? null : await response.json();
    const reply = `HTTP ${response.status}\n` + (response.status === 204 ? "Тело ответа отсутствует" : JSON.stringify(value, null, 2));
    $("response").textContent = reply;
    $("log").textContent = (request + "\n" + reply + "\n\n" + $("log").textContent).slice(0, 16000);
    const descriptions = {
        200: "200: сервер вернул результат чтения.",
        201: "201: создана запись, её ID в теле ответа.",
        204: "204: операция выполнена, тело ответа не требуется.",
        400: "400: сервер отклонил некорректные данные.",
        404: "404: запрошенная запись не найдена.",
        500: "500: техническая ошибка, это не отсутствие записи."
    };
    $("explanation").textContent = descriptions[response.status] || `Ответ ${response.status}`;
    if (!response.ok) {
        throw new Error(value.error ?? "Ошибка запроса");
    }
    return value;
}

// 2. Состояние формы и вывод сообщений.
function message(text, error = false) {
    $("message").textContent = text;
    $("message").className = error ? "error" : "";
}
function reset() {
    editing = null;
    form.reset();
    $("form-title").textContent = "2. Create — добавление товара";
    $("save").textContent = "Добавить (POST)";
    $("patch-option").hidden = true;
}
function edit(product) {
    editing = product.id;
    for (const key of ["name", "price_cents", "quantity"]) form.elements[key].value = product[key];
    $("form-title").textContent = `2. Update — товар #${product.id}`;
    $("save").textContent = "Сохранить (PUT)";
    $("partial").checked = false;
    $("patch-option").hidden = false;
}
function td(row, value) {
    const cell = row.insertCell();
    cell.textContent = value;
    return cell;
}
function actionButton(label, action, className = "secondary") {
    const button = document.createElement("button");
    button.textContent = label;
    button.className = className;
    button.onclick = action;
    return button;
}

// 3. READ — обновляем таблицу только после получения данных.
async function load() {
    const products = await api("/api/products?q=" + encodeURIComponent($("search").value));
    $("rows").replaceChildren();
    for (const product of products) {
        const row = $("rows").insertRow();
        td(row, product.id);
        td(row, product.name);
        td(row, (product.price_cents / 100).toFixed(2));
        td(row, product.quantity);
        const cell = row.insertCell();
        const read = actionButton("Прочитать", () => run(async () => {
            $("read-id").value = product.id;
            const found = await api(`/api/products/${product.id}`);
            message(`Получена карточка #${found.id}`);
        }));
        const change = actionButton("Изменить", () => edit(product));
        const remove = actionButton("Удалить", () => run(async () => {
            if (!confirm(`Удалить #${product.id}?`)) return;
            await api(`/api/products/${product.id}`, "DELETE");
            $("read-id").value = product.id;
            if (editing === product.id) reset();
            // Сохраняем на панели ответ Delete, а таблицу перечитываем.
            await refreshAfterMutation();
            message(`Удалено #${product.id}. Теперь попробуйте Read по этому ID.`);
        }), "danger");
        cell.append(read, change, remove);
    }
}

async function refreshAfterMutation() {
    const request = $("request").textContent;
    const response = $("response").textContent;
    const explanation = $("explanation").textContent;
    await load();
    // В истории остаётся и реальный GET, и предыдущий запрос изменения.
    $("request").textContent = request;
    $("response").textContent = response;
    $("explanation").textContent = explanation + " После этого таблица перечитана через GET.";
}

// 4. CREATE / UPDATE — вызываем сервер, а не изменяем таблицу напрямую.
form.onsubmit = event => {
    event.preventDefault();
    run(async () => {
        const data = {
            name: form.elements.name.value,
            price_cents: Number(form.elements.price_cents.value),
            quantity: Number(form.elements.quantity.value)
        };
        if (editing === null) {
            const created = await api("/api/products", "POST", data);
            $("read-id").value = created.id;
            message(`Создан товар #${created.id}`);
        } else if ($("partial").checked) {
            await api(`/api/products/${editing}`, "PATCH", { quantity: data.quantity });
            message(`Изменено количество товара #${editing}`);
        } else {
            await api(`/api/products/${editing}`, "PUT", data);
            message(`Изменён товар #${editing}`);
        }
        reset();
        await refreshAfterMutation();
    });
};

// 5. Общая обработка ошибок на границе интерфейса.
async function run(action) {
    if (busy) return;
    busy = true;
    try {
        await action();
    } catch (error) {
        message(error.message, true);
    } finally {
        busy = false;
    }
}
$("cancel").onclick = reset;
$("refresh").onclick = () => run(load);
$("search").onchange = () => run(load);
$("partial").onchange = () => { $("save").textContent = $("partial").checked ? "Сохранить (PATCH)" : "Сохранить (PUT)"; };
$("read-one").onclick = () => run(async () => {
    const id = $("read-id").value;
    if (!/^[1-9]\d*$/.test(id)) throw new Error("Введите положительный ID");
    const product = await api(`/api/products/${id}`);
    message(`Получена карточка #${product.id}`);
});
$("missing").onclick = () => run(() => api("/api/products/2147483647"));
$("bad-input").onclick = () => run(() => api("/api/products", "POST", { name: "Ошибочный пример", price_cents: 100, quantity: -1 }));
run(async () => {
    const info = await api("/api/info");
    $("info").textContent = `${info.language} · ${info.storage} · локальный учебный сервер`;
    $("repo").textContent = { memory: "MemoryRepository", json: "JsonRepository", sqlite: "SQLiteRepository" }[info.storage];
    await load();
});
