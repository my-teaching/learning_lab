from service import ValidationError, NotFoundError


# Controller принимает действие. View в этом примере — обычная консоль.
class ProductController:
    def __init__(self, service):
        self.service = service

    # Общая обработка ожидаемых ошибок для всех операций.
    def run(self, label, action, *args):
        try:
            print(label + ":", action(*args))
        except (ValidationError, NotFoundError) as error:
            print(label + ":", error)
        # Неожиданные ошибки автоматически передаются выше.

    def create(self, data):
        self.run("Create", self.service.create, data)

    def get_all(self):
        self.run("Read all", self.service.get_all)

    def get_by_id(self, product_id):
        self.run("Read", self.service.get_by_id, product_id)

    def update(self, product_id, data):
        self.run("Update", self.service.update, product_id, data)

    def remove(self, product_id):
        self.run("Delete", self.service.remove, product_id)
