# 1. Исходные данные. Индексы начинаются с нуля.
numbers = [10, 20, 30]


# 2. CREATE — добавляем число в конец списка.
def create(value):
    numbers.append(value)


# 3. READ — читаем всё или один элемент по индексу.
def get_all():
    return numbers.copy()


def get_by_index(index):
    if type(index) is int and 0 <= index < len(numbers):
        return numbers[index]
    return None


# 4. UPDATE — заменяем значение по индексу.
def update(index, value):
    if type(index) is not int or not 0 <= index < len(numbers):
        return False
    numbers[index] = value
    return True


# 5. DELETE — удаляем ровно один элемент.
def remove(index):
    if type(index) is not int or not 0 <= index < len(numbers):
        return False
    del numbers[index]
    return True


# 6. Проверяем каждую операцию по порядку.
print("До изменений:", get_all())             # [10, 20, 30]
create(40)
print("После Create:", get_all())             # [10, 20, 30, 40]
print("Read:", get_by_index(1))                # 20
print("Update:", update(1, 25), get_all())     # True, [10, 25, 30, 40]
print("Delete:", remove(0), get_all())         # True, [25, 30, 40]
print("Нет индекса:", get_by_index(99))        # None
print("Удаление отсутствующего:", remove(99)) # False
