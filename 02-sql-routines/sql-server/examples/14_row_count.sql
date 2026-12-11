CREATE OR ALTER PROCEDURE lab.ChangeQuantity @Id INT,@Quantity INT,@Rows INT OUTPUT
AS BEGIN
    SET NOCOUNT ON;
    UPDATE lab.Products SET Quantity=@Quantity WHERE Id=@Id;
    SET @Rows=@@ROWCOUNT; -- Считываем сразу после UPDATE.
END;
GO
DECLARE @Rows INT;
EXEC lab.ChangeQuantity 999999,0,@Rows OUTPUT;
SELECT @Rows AS AffectedRows; -- 0
EXEC lab.ChangeQuantity 1,10,@Rows OUTPUT;
SELECT @Rows AS AffectedRows; -- 1
