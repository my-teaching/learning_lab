import unittest
from tempfile import TemporaryDirectory
from pathlib import Path
from ..classes.memory import MemoryRepository
from ..classes.json_store import JsonRepository
from ..classes.sqlite import SQLiteRepository
from ..onion.application.service import ProductService, NotFoundError
from ..onion.domain.product import ValidationError

DATA = {"name":"Тест","price_cents":0,"quantity":0}

class ContractTests(unittest.TestCase):
    def check_repo(self, factory, persistent):
        with TemporaryDirectory() as directory:
            r = factory(Path(directory))
            self.assertEqual(len(r.get_all()),3)
            p = r.create(DATA)
            self.assertEqual(p["id"],4)
            self.assertEqual(r.get_by_id(p["id"]),p)
            p["name"] = "Изменено извне"
            self.assertEqual(r.get_by_id(p["id"])["name"],"Тест")
            self.assertEqual(len(r.search("КЛАВ")),1)
            self.assertFalse(r.update(999,DATA))
            self.assertTrue(r.update(p["id"],{**DATA,"quantity":9}))
            self.assertEqual(r.get_by_id(p["id"])["quantity"],9)
            self.assertTrue(r.remove(p["id"]))
            self.assertFalse(r.remove(p["id"]))
            self.assertIsNone(r.get_by_id(p["id"]))
            self.assertGreater(r.create(DATA)["id"],p["id"])
            with self.assertRaises(ValueError): r.create({**DATA,"quantity":True})
            with self.assertRaises(ValueError): r.get_by_id(0)
            s = ProductService(r)
            with self.assertRaises(NotFoundError): s.get_by_id(999)
            with self.assertRaises(ValidationError): s.create({**DATA,"price_cents":-1})
            x = s.create(DATA)
            s.patch(x["id"],{"quantity":7})
            s.patch(x["id"],{"quantity":0})
            self.assertEqual(s.get_by_id(x["id"])["quantity"],0)
            with self.assertRaises(ValidationError): s.patch(x["id"],{"id":9})
            self.assertEqual(len(s.get_page(1,2)["items"]),2)
            if persistent:
                self.assertEqual(factory(Path(directory)).get_by_id(x["id"]),s.get_by_id(x["id"]))
    def test_memory(self): self.check_repo(lambda d:MemoryRepository(),False)
    def test_json(self): self.check_repo(lambda d:JsonRepository(d/"data.json"),True)
    def test_sqlite(self): self.check_repo(lambda d:SQLiteRepository(d/"data.sqlite"),True)
    def test_corrupt_json(self):
        with TemporaryDirectory() as directory:
            path=Path(directory)/"data.json"
            r=JsonRepository(path)
            path.write_text("{",encoding="utf-8")
            with self.assertRaises(ValueError): r.get_all()
    def test_service_fake(self):
        class Fake:
            def create(self,data): return {"id":9,**data}
        self.assertEqual(ProductService(Fake()).create(DATA)["id"],9)

# Новые уроки: проверяем, зачем понадобились классы и отдельный сервис.
from types import SimpleNamespace
from ..layered.service import ProductService as LayeredService, BusinessError
from ..onion.application.dto import to_product_dto


class NewLessonsTests(unittest.TestCase):
    def test_independent_instances(self):
        first = MemoryRepository()
        second = MemoryRepository()
        first.remove(1)
        self.assertEqual(len(first.get_all()), 2)
        self.assertEqual(len(second.get_all()), 3)

    def test_business_rule(self):
        repository = MemoryRepository()
        service = LayeredService(repository)
        product = service.create({**DATA, "quantity": 5})
        with self.assertRaises(BusinessError):
            service.remove(product["id"])
        self.assertEqual(repository.get_by_id(product["id"])["quantity"], 5)
        service.update(product["id"], {**product, "quantity": 0})
        service.remove(product["id"])
        self.assertIsNone(repository.get_by_id(product["id"]))

    def test_dto(self):
        source = SimpleNamespace(id=1, **DATA, internal_note="Служебное поле")
        self.assertEqual(to_product_dto(source), {"id": 1, **DATA})


if __name__ == "__main__":
    unittest.main()
