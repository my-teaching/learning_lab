CREATE OR ALTER PROCEDURE lab.AddMaterialRow @Name NVARCHAR(100)
AS BEGIN
    SET NOCOUNT ON;
    INSERT INTO lab.Materials(Name,SupplierId,Price,Quantity)
    OUTPUT INSERTED.Id,INSERTED.Name,INSERTED.SupplierId,INSERTED.Price,INSERTED.Quantity
    VALUES(@Name,1,0,0);
END;
GO
EXEC lab.AddMaterialRow N'Демо 12'; -- Вся созданная запись
DELETE FROM lab.Materials WHERE Name=N'Демо 12';
