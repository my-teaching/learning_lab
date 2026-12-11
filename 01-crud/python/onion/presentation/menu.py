import sys
from ..composition import make_service


# Разбираем ввод, прежде чем передать его сервису.
def integer(prompt):
    value = input(prompt).strip()
    if not value.isascii() or not value.isdecimal():
        raise ValueError("Введите целое число")
    return int(value)


def fields():
    return {"name": input("Название: "),
            "price_cents": integer("Цена в копейках: "),
            "quantity": integer("Количество: ")}


# Каждый пункт меню вызывает одну прикладную операцию.
def main():
    service = make_service(sys.argv[1] if len(sys.argv) > 1 else "memory")
    while True:
        try:
            action = input("\n1 Список | 2 По ID | 3 Создать | 4 Обновить | 5 Удалить | 6 Поиск | 0 Выход: ")
            if action == "0":
                break
            if action == "1":
                print(*service.get_all(), sep="\n")
            elif action == "2":
                print(service.get_by_id(integer("ID: ")))
            elif action == "3":
                print(service.create(fields()))
            elif action == "4":
                product_id = integer("ID: ")
                service.update(product_id, fields())
                print("Обновлено")
            elif action == "5":
                product_id = integer("ID: ")
                if input("Удалить? y/N: ") == "y":
                    service.remove(product_id)
                    print("Удалено")
            elif action == "6":
                print(service.search(input("Поиск: ")))
            else:
                print("Неизвестная команда")
        except EOFError:
            break
        except Exception as error:
            print(type(error).__name__, error)


if __name__ == "__main__":
    main()
