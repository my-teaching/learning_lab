CREATE OR ALTER PROCEDURE lab.AddDemoMaterial @Name NVARCHAR(100),@SupplierId INT,@Price DECIMAL(12,2),@Quantity INT
AS BEGIN
    SET NOCOUNT ON;
    INSERT INTO lab.Materials(Name,SupplierId,Price,Quantity) VALUES(@Name,@SupplierId,@Price,@Quantity);
END;
GO
EXEC lab.AddDemoMaterial N'Демо 10',1,12,0;
SELECT * FROM lab.Materials WHERE Name=N'Демо 10'; -- Новая строка
DELETE FROM lab.Materials WHERE Name=N'Демо 10';
