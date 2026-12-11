# Правило: название не пустое, количество — целое число от нуля.
products = []


class ValidationError(ValueError):
    pass


def create_product(name, quantity):
    if not isinstance(name, str) or not name.strip():
        raise ValidationError("Введите название")
    if type(quantity) is not int or quantity < 0:
        raise ValidationError("Количество должно быть целым и неотрицательным")
    product = {"name": name.strip(), "quantity": quantity}
    products.append(product)
    return product.copy()


# int('abc') выбрасывает ValueError, а не возвращает NaN.
def parse_quantity(text):
    if not text.strip():
        raise ValidationError("Введите количество")
    try:
        return int(text)
    except ValueError as error:
        raise ValidationError("Введите целое число") from error


# Здесь ловим ошибку: мы знаем, как сообщить о ней пользователю.
for value in ["5", "0", "-2", "abc", "", "2.5"]:
    try:
        product = create_product("Клавиатура", parse_quantity(value))
        print(repr(value), "→", product)
    except ValidationError as error:
        print(repr(value), "→", error)

print("Сохранено товаров:", len(products))  # 2
