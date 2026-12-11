-- ВНИМАНИЕ: удаляет все записи только из учебных таблиц lab.
IF DB_NAME() <> N'DatabaseLearningLab' THROW 50000,N'Не учебная БД',1;
DELETE FROM lab.ProductMaterials;
DELETE FROM lab.Products;
DELETE FROM lab.Materials;
DELETE FROM lab.Categories;
DELETE FROM lab.Suppliers;
SET IDENTITY_INSERT lab.Categories ON;
INSERT INTO lab.Categories(Id,Name) VALUES
(1,N'Мебель'),
(2,N'Аксессуары');
SET IDENTITY_INSERT lab.Categories OFF;
DBCC CHECKIDENT ('lab.Categories', RESEED, 2) WITH NO_INFOMSGS;
SET IDENTITY_INSERT lab.Suppliers ON;
INSERT INTO lab.Suppliers(Id,Name,Phone) VALUES
(1,N'ЛесПром',N'+7 000 000-01'),
(2,N'МеталлСнаб',N'+7 000 000-02');
SET IDENTITY_INSERT lab.Suppliers OFF;
DBCC CHECKIDENT ('lab.Suppliers', RESEED, 2) WITH NO_INFOMSGS;
SET IDENTITY_INSERT lab.Products ON;
INSERT INTO lab.Products(Id,Name,CategoryId,Price,Quantity) VALUES
(1,N'Стол',1,6500,10),
(2,N'Стул',1,2500,20),
(3,N'Подставка',2,800,15);
SET IDENTITY_INSERT lab.Products OFF;
DBCC CHECKIDENT ('lab.Products', RESEED, 3) WITH NO_INFOMSGS;
SET IDENTITY_INSERT lab.Materials ON;
INSERT INTO lab.Materials(Id,Name,SupplierId,Price,Quantity) VALUES
(1,N'Древесина',1,500,120),
(2,N'Металл',2,250,35),
(3,N'Крепёж',2,10,8),
(4,N'Стекло',2,450,15),
(5,N'Краска',1,300,4),
(6,N'Пластик',2,120,8);
SET IDENTITY_INSERT lab.Materials OFF;
DBCC CHECKIDENT ('lab.Materials', RESEED, 6) WITH NO_INFOMSGS;
INSERT INTO lab.ProductMaterials(ProductId,MaterialId,Quantity) VALUES
(1,1,4),
(1,2,2),
(1,3,12),
(1,5,1),
(2,1,2),
(2,3,4),
(3,6,2);

-- Ожидается 3 продукта, 6 материалов, 7 строк состава.
