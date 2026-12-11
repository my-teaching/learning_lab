-- Создайте отдельную БД DatabaseLearningLab и подключитесь к ней.
IF DB_NAME() <> N'DatabaseLearningLab' THROW 50000, N'Выберите учебную БД DatabaseLearningLab', 1;
GO
IF SCHEMA_ID(N'lab') IS NULL EXEC(N'CREATE SCHEMA lab');
GO
IF OBJECT_ID(N'lab.Categories', N'U') IS NULL
CREATE TABLE lab.Categories(Id INT IDENTITY PRIMARY KEY, Name NVARCHAR(100) NOT NULL UNIQUE);
IF OBJECT_ID(N'lab.Suppliers', N'U') IS NULL
CREATE TABLE lab.Suppliers(Id INT IDENTITY PRIMARY KEY, Name NVARCHAR(100) NOT NULL, Phone NVARCHAR(30) NULL);
IF OBJECT_ID(N'lab.Products', N'U') IS NULL
CREATE TABLE lab.Products(
    Id INT IDENTITY PRIMARY KEY, Name NVARCHAR(100) NOT NULL CHECK(LEN(TRIM(Name))>0),
    CategoryId INT NOT NULL REFERENCES lab.Categories(Id),
    Price DECIMAL(12,2) NOT NULL CHECK(Price>=0), Quantity INT NOT NULL CHECK(Quantity>=0));
IF OBJECT_ID(N'lab.Materials', N'U') IS NULL
CREATE TABLE lab.Materials(
    Id INT IDENTITY PRIMARY KEY, Name NVARCHAR(100) NOT NULL CHECK(LEN(TRIM(Name))>0),
    SupplierId INT NOT NULL REFERENCES lab.Suppliers(Id),
    Price DECIMAL(12,2) NOT NULL CHECK(Price>=0), Quantity INT NOT NULL CHECK(Quantity>=0));
IF OBJECT_ID(N'lab.ProductMaterials', N'U') IS NULL
CREATE TABLE lab.ProductMaterials(
    ProductId INT NOT NULL REFERENCES lab.Products(Id), MaterialId INT NOT NULL REFERENCES lab.Materials(Id),
    Quantity INT NOT NULL CHECK(Quantity>0), PRIMARY KEY(ProductId,MaterialId));
