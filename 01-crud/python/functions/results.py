products = []
next_id = 1


# Общая операция добавления. ID выдаётся только один раз.
def insert(name):
    global next_id
    if not isinstance(name, str) or not name.strip():
        raise ValueError("Введите название")
    product = {"id": next_id, "name": name.strip()}
    next_id += 1
    products.append(product)
    return product.copy()


# Три альтернативных контракта Create.
def create_without_result(name):
    insert(name)


def create_and_get_id(name):
    return insert(name)["id"]


def create_and_get_object(name):
    return insert(name)


# Read: объект или отсутствие объекта.
def read(product_id):
    for product in products:
        if product["id"] == product_id:
            return product.copy()
    return None


# Update: возвращаем, удалось ли найти и изменить карточку.
def update(product_id, name):
    if not isinstance(name, str) or not name.strip():
        raise ValueError("Введите название")
    for product in products:
        if product["id"] == product_id:
            product["name"] = name.strip()
            return True
    return False


# Delete: возвращаем удалённую карточку, если она была.
def remove(product_id):
    for index, product in enumerate(products):
        if product["id"] == product_id:
            return products.pop(index)
    return None


# Каждая строка Create добавляет свой товар.
print("Без результата:", create_without_result("Стол"))  # None
print("ID:", create_and_get_id("Стул"))                    # 2
print("Объект:", create_and_get_object("Лампа"))            # id 3
print("Read:", read(2))
print("Update:", update(2, "Кресло"))                       # True
print("Update 99:", update(99, "Кресло"))                   # False
print("Удалённая карточка:", remove(2))
print("Read после удаления:", read(2))                     # None
try:
    create_and_get_id("")
except ValueError as error:
    print("Ошибка:", error)
print(products)  # Стол и лампа. Пустое название не сохранилось.
