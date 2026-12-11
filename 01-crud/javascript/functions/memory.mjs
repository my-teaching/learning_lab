// 1. Теперь храним не числа, а карточки товаров.
const products = [
    { id: 1, name: "Клавиатура", price_cents: 250000, quantity: 15 },
    { id: 2, name: "Мышь", price_cents: 150000, quantity: 30 },
    { id: 3, name: "Монитор", price_cents: 2200000, quantity: 8 }
];
let nextId = 4;

// 2. CREATE — выдаём ID и возвращаем созданную карточку.
function create(data) {
    const product = {
        id: nextId,
        name: data.name,
        price_cents: data.price_cents,
        quantity: data.quantity
    };
    nextId += 1;
    products.push(product);
    return { ...product };
}

// 3. READ — ID и индекс массива уже не одно и то же.
function getAll() {
    return products.map(product => ({ ...product }));
}

function getById(id) {
    const product = products.find(product => product.id === id);
    if (product === undefined) {
        return null;
    }
    return { ...product };
}

function search(query) {
    return getAll().filter(product =>
        product.name.toLowerCase().includes(query.toLowerCase())
    );
}

// 4. UPDATE — находим индекс по ID, затем заменяем карточку.
function update(id, data) {
    const index = products.findIndex(product => product.id === id);
    if (index === -1) {
        return false;
    }
    products[index] = {
        id: id,
        name: data.name,
        price_cents: data.price_cents,
        quantity: data.quantity
    };
    return true;
}

// 5. DELETE — не вызываем splice, если товар не найден.
function remove(id) {
    const index = products.findIndex(product => product.id === id);
    if (index === -1) {
        return false;
    }
    products.splice(index, 1);
    return true;
}

// 6. Один сценарий: создать, прочитать, изменить, удалить.
// Пока передаём только корректные данные. Валидация — отдельный урок.
const created = create({ name: "Наушники", price_cents: 350000, quantity: 10 });
console.log("Создано:", created);
console.log("Найдено:", getById(created.id));
console.log("Поиск:", search("клав"));
console.log("Изменено:", update(created.id, {
    name: "Наушники", price_cents: 400000, quantity: 0
}));
console.log("После изменения:", getById(created.id));
console.log("Удалено:", remove(created.id));
console.log("После удаления:", getById(created.id)); // null
console.table(getAll());
