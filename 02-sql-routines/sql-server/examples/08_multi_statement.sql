-- MSTVF возвращает табличную переменную.
CREATE OR ALTER FUNCTION lab.StockLabels(@Threshold INT)
RETURNS @Result TABLE(Id INT,Name NVARCHAR(100),StockLabel NVARCHAR(20))
AS BEGIN
    INSERT INTO @Result SELECT Id,Name,N'Мало' FROM lab.Products WHERE Quantity<@Threshold;
    INSERT INTO @Result SELECT Id,Name,N'Достаточно' FROM lab.Products WHERE Quantity>=@Threshold;
    RETURN;
END;
GO
SELECT * FROM lab.StockLabels(15) ORDER BY Id; -- Мало, Достаточно, Достаточно
