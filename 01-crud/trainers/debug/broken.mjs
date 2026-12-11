// Здесь намеренно оставлены четыре ошибки. Найдите их до исправления.
const products = [
    { id: 1, name: "Стол", quantity: 5 },
    { id: 3, name: "Стул", quantity: 2 }
];

function create(name) {
    const product = { id: products.length + 1, name, quantity: 0 };
    products.push(product);
    return true;
}

function read(id) {
    return products[id];
}

function patch(id, data) {
    const product = products.find(item => item.id === id);
    product.quantity = data.quantity || product.quantity;
}

function remove(id) {
    try {
        products.splice(products.findIndex(product => product.id === id), 1);
        return true;
    } catch {
        return false;
    }
}

// Сравните фактический результат с ожидаемым.
console.log("Create:", create("Лампа"), products);
console.log("Read ID 1:", read(1));
patch(1, { quantity: 0 });
console.log("После PATCH 0:", products);
console.log("Delete 999:", remove(999));
console.log("После Delete:", products);
