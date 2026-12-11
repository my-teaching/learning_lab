CREATE OR ALTER PROCEDURE lab.RaiseCategoryPrices @CategoryId INT,@Percent DECIMAL(5,2),@Rows INT OUTPUT
AS BEGIN
    SET NOCOUNT ON;
    IF @Percent IS NULL OR @Percent<0 OR @Percent>100 THROW 50001,N'Некорректный процент',1;
    UPDATE lab.Products SET Price=ROUND(Price*(1+@Percent/100.0),2) WHERE CategoryId=@CategoryId;
    SET @Rows=@@ROWCOUNT;
END;
GO
DECLARE @Rows INT;
EXEC lab.RaiseCategoryPrices 1,0,@Rows OUTPUT;
SELECT @Rows AS AffectedRows; -- 2, даже если цена не изменилась
