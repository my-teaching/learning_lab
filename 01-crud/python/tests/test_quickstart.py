import unittest
from python.quickstart.mvc.model import ProductModel
from python.quickstart.mvc.service import ProductService, ValidationError, NotFoundError

LAMP = {"name": "Лампа", "price_cents": 250000, "quantity": 5}


class QuickstartTests(unittest.TestCase):
    def test_model_absence(self):
        model = ProductModel()
        self.assertIsNone(model.get_by_id(99))
        self.assertIsNone(model.update(99, LAMP))
        self.assertFalse(model.remove(99))
        self.assertTrue(model.remove(1))
        self.assertEqual(model.get_all(), [])

    def test_service_crud(self):
        service = ProductService(ProductModel())
        created = service.create(LAMP)
        self.assertEqual(created["id"], 2)
        self.assertEqual(service.get_by_id(2), created)
        self.assertEqual(service.update(2, {"quantity": 0}), {**created, "quantity": 0})
        self.assertTrue(service.remove(2))
        with self.assertRaises(NotFoundError):
            service.get_by_id(2)
        with self.assertRaises(NotFoundError):
            service.remove(2)
        with self.assertRaises(NotFoundError):
            service.update(2, {"quantity": 1})

    def test_validation(self):
        service = ProductService(ProductModel())
        before = service.get_all()
        for price in (float("nan"), float("inf"), -1, "1", None, True):
            with self.assertRaises(ValidationError):
                service.create({**LAMP, "price_cents": price})
        with self.assertRaises(ValidationError):
            service.create({**LAMP, "name": "  "})
        for change in ({"quantity": None}, {"price_cents": -1}, {"id": 8}):
            with self.assertRaises(ValidationError):
                service.update(1, change)
        with self.assertRaises(ValidationError):
            service.get_by_id(0)
        self.assertEqual(service.get_all(), before)
        self.assertEqual(service.create(LAMP)["id"], 2)

    def test_copies(self):
        service = ProductService(ProductModel())
        service.get_by_id(1)["quantity"] = 99
        service.get_all()[0]["quantity"] = 99
        self.assertEqual(service.get_by_id(1)["quantity"], 3)

    def test_storage_error(self):
        error = OSError("Хранилище недоступно")

        class FailingModel:
            def get_by_id(self, product_id):
                raise error

        service = ProductService(FailingModel())
        with self.assertRaises(OSError) as caught:
            service.get_by_id(1)
        self.assertIs(caught.exception, error)
