CREATE OR ALTER FUNCTION lab.ProductsByPrice(@Min DECIMAL(12,2),@Max DECIMAL(12,2))
RETURNS TABLE AS RETURN(SELECT Id,Name,Price,Quantity FROM lab.Products WHERE Price BETWEEN @Min AND @Max);
GO
SELECT * FROM lab.ProductsByPrice(1000,3000) ORDER BY Id; -- Стул
SELECT * FROM lab.ProductsByPrice(1,2); -- Пустая таблица
