-- Ошибка ожидаемая, поэтому перехватываем её в вызывающем коде.
CREATE OR ALTER PROCEDURE lab.CheckQuantity @Quantity INT
AS BEGIN
    IF @Quantity IS NULL OR @Quantity<0 THROW 50001,N'Количество должно быть неотрицательным',1;
    SELECT @Quantity AS Quantity;
END;
GO
EXEC lab.CheckQuantity 0;
BEGIN TRY
    EXEC lab.CheckQuantity -1;
END TRY
BEGIN CATCH
    SELECT ERROR_NUMBER() AS ErrorCode,ERROR_MESSAGE() AS ErrorMessage; -- 50001
END CATCH;
