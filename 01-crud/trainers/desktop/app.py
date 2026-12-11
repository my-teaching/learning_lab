import sys
from pathlib import Path
import tkinter as tk
from tkinter import ttk, messagebox

# Добавляем каталог модуля, чтобы запустить файл из любого рабочего каталога.
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from python.onion.composition import make_service


class CrudWindow:
    def __init__(self, root, service, storage):
        self.root = root
        self.service = service
        root.title(f"CRUD Lab — {storage}")
        root.geometry("900x590")
        frame = ttk.Frame(root, padding=16)
        frame.pack(fill="both", expand=True)
        ttk.Label(frame, text="Складской учёт", font=("TkDefaultFont", 16, "bold")).pack(anchor="w")
        ttk.Label(frame, text="Выберите строку, чтобы прочитать её. Добавьте, измените или удалите товар.").pack(anchor="w", pady=5)

        # 1. Таблица — только представление данных, не хранилище.
        self.columns = ("id", "name", "price_cents", "quantity")
        self.tree = ttk.Treeview(frame, columns=self.columns, show="headings", selectmode="browse")
        for key, label, width in zip(self.columns, ("ID", "Название", "Цена, коп.", "Количество"), (60, 340, 140, 130)):
            self.tree.heading(key, text=label)
            self.tree.column(key, width=width)
        self.tree.pack(fill="both", expand=True)
        self.tree.bind("<<TreeviewSelect>>", self.load_selected)

        # 2. Поля формы — ввод пользователя.
        self.fields = {key: tk.StringVar() for key in self.columns[1:]}
        for key, label in zip(self.columns[1:], ("Название", "Цена в копейках", "Количество")):
            row = ttk.Frame(frame)
            row.pack(fill="x", pady=3)
            ttk.Label(row, text=label, width=20).pack(side="left")
            ttk.Entry(row, textvariable=self.fields[key]).pack(side="left", fill="x", expand=True)
        buttons = ttk.Frame(frame)
        buttons.pack(fill="x", pady=6)
        for title, action in [("Create · добавить", self.create), ("Update · изменить", self.update),
                              ("Delete · удалить", self.remove), ("Read · список", self.refresh)]:
            ttk.Button(buttons, text=title, command=lambda action=action: self.run(action)).pack(side="left", padx=4)
        self.status = tk.StringVar(value=f"Presentation → ProductService → {storage} repository")
        ttk.Label(frame, textvariable=self.status, wraplength=850).pack(anchor="w")
        self.refresh()

    # 3. READ — перечитываем список из сервиса.
    def refresh(self):
        for item in self.tree.get_children():
            self.tree.delete(item)
        for product in self.service.get_all():
            self.tree.insert("", "end", iid=str(product["id"]), values=[product[key] for key in self.columns])

    def selected(self):
        items = self.tree.selection()
        if not items:
            raise ValueError("Выберите товар")
        return int(items[0])

    def load_selected(self, event=None):
        if not self.tree.selection():
            return
        try:
            product = self.service.get_by_id(self.selected())
            for key in self.fields:
                self.fields[key].set(str(product[key]))
            self.status.set(f"Read #{product['id']} → {product['name']}")
        except Exception as error:
            self.show_error(error)

    def data(self):
        return {"name": self.fields["name"].get(),
                "price_cents": int(self.fields["price_cents"].get()),
                "quantity": int(self.fields["quantity"].get())}

    # 4. CRUD-обработчики вызывают сервис, а не SQL.
    def create(self):
        product = self.service.create(self.data())
        self.refresh()
        self.status.set(f"Create → создан товар #{product['id']}")

    def update(self):
        product_id = self.selected()
        self.service.update(product_id, self.data())
        self.refresh()
        self.status.set(f"Update #{product_id} → успешно")

    def remove(self):
        product_id = self.selected()
        if not messagebox.askyesno("Удаление", f"Удалить товар #{product_id}?"):
            return
        self.service.remove(product_id)
        self.refresh()
        self.status.set(f"Delete #{product_id} → успешно")

    # 5. Верхняя граница обработки исключений.
    def show_error(self, error):
        self.status.set(type(error).__name__)
        messagebox.showerror("Ошибка", str(error))

    def run(self, action):
        try:
            action()
        except Exception as error:
            self.show_error(error)


def main():
    storage = sys.argv[1] if len(sys.argv) > 1 else "sqlite"
    service = make_service(storage, Path(__file__).parent / "runtime")
    root = tk.Tk()
    CrudWindow(root, service, storage)
    # Маленькие локальные запросы допустимы в учебном интерфейсе.
    root.mainloop()


if __name__ == "__main__":
    main()
