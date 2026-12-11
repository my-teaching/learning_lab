CREATE OR ALTER PROCEDURE lab.ListSuppliers @Prefix NVARCHAR(100)=N''
AS BEGIN
    SET NOCOUNT ON;
    SELECT Id,Name,Phone FROM lab.Suppliers WHERE Name LIKE @Prefix+N'%' ORDER BY Id;
END;
GO
EXEC lab.ListSuppliers @Prefix=N'Лес'; -- ЛесПром
