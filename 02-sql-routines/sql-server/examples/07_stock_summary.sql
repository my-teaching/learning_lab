CREATE OR ALTER FUNCTION lab.StockSummary()
RETURNS TABLE AS RETURN(SELECT COUNT_BIG(*) AS ProductCount,COALESCE(SUM(CAST(Quantity AS BIGINT)),0) AS Units,COALESCE(SUM(Price*Quantity),0) AS StockValue FROM lab.Products);
GO
SELECT * FROM lab.StockSummary(); -- 3, 45, 127000.00
