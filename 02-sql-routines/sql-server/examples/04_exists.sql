CREATE OR ALTER FUNCTION lab.ProductExists(@Id INT)
RETURNS BIT AS BEGIN
    IF EXISTS(SELECT 1 FROM lab.Products WHERE Id=@Id) RETURN 1;
    RETURN 0;
END;
GO
SELECT lab.ProductExists(1),lab.ProductExists(999999); -- 1, 0
