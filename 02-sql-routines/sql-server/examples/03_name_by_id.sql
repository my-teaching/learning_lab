CREATE OR ALTER FUNCTION lab.ProductName(@Id INT)
RETURNS NVARCHAR(100)
AS BEGIN
    DECLARE @Name NVARCHAR(100);
    SELECT @Name=Name FROM lab.Products WHERE Id=@Id;
    RETURN @Name;
END;
GO
SELECT lab.ProductName(1),lab.ProductName(999999); -- Стол, NULL
