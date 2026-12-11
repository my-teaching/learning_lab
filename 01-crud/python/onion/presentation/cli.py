import sys
from ..composition import make_service
from ..application.service import NotFoundError

def main():
    service = make_service(sys.argv[1] if len(sys.argv)>1 else "memory")
    p = service.create({"name":"Учебный товар","price_cents":10000,"quantity":3})
    print("CREATE",p)
    print("READ",service.get_by_id(p["id"]))
    service.patch(p["id"], {"quantity":0})
    print("UPDATE",service.get_by_id(p["id"]))
    service.remove(p["id"])
    try:
        service.get_by_id(p["id"])
    except NotFoundError as error:
        print(type(error).__name__,error)
    print(service.get_all())

if __name__ == "__main__":
    main()
