CREATE OR ALTER PROCEDURE lab.AddMaterialId @Name NVARCHAR(100),@NewId INT OUTPUT
AS BEGIN
    SET NOCOUNT ON;
    INSERT INTO lab.Materials(Name,SupplierId,Price,Quantity) VALUES(@Name,1,0,0);
    SET @NewId=CONVERT(INT,SCOPE_IDENTITY());
END;
GO
DECLARE @Id INT;
EXEC lab.AddMaterialId @Name=N'Демо 11',@NewId=@Id OUTPUT;
SELECT @Id AS NewId; -- Реальный ID, не обязательно 7
DELETE FROM lab.Materials WHERE Id=@Id;
