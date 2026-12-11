"""Удаляет только runtime внутри модуля; образцы data не затрагиваются."""
from pathlib import Path
import shutil
import sys
root=Path(__file__).resolve().parent
if "--yes" not in sys.argv:
    print("Закройте тренажёры. Для удаления учебных runtime: python 01-crud/reset.py --yes")
else:
    for path in sorted(root.rglob("runtime")):
        if path.is_dir() and not path.is_symlink():
            print("Удаляем",path.relative_to(root));shutil.rmtree(path)
