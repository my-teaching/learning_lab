CREATE OR ALTER PROCEDURE lab.SetPrice @Id INT,@Price DECIMAL(12,2)
AS BEGIN
    SET NOCOUNT ON;
    IF @Price IS NULL OR @Price<0 THROW 50001,N'Некорректная цена',1;
    UPDATE lab.Products SET Price=@Price OUTPUT INSERTED.Id,DELETED.Price AS OldPrice,INSERTED.Price AS NewPrice WHERE Id=@Id;
END;
GO
DECLARE @Old DECIMAL(12,2)=(SELECT Price FROM lab.Products WHERE Id=1);
EXEC lab.SetPrice 1,7000; -- 6500 -> 7000 на исходных данных
UPDATE lab.Products SET Price=@Old WHERE Id=1;
