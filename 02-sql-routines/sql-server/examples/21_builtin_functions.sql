SELECT LEN(N'Стол') AS Length,UPPER(N'Стол') AS UpperName,LOWER(N'СТОЛ') AS LowerName,CONCAT(N'Товар ',1) AS Label;
SELECT TRIM(N'  Стол  ') AS Trimmed,REPLACE(N'Стол',N'Ст',N'П') AS Replaced,SUBSTRING(N'Стол',1,2) AS Part,CHARINDEX(N'ол',N'Стол') AS Position;
SELECT value FROM STRING_SPLIT(N'дерево,металл',N',');
SELECT ABS(-5),ROUND(12.345,2),CEILING(1.1),FLOOR(1.9),POWER(2,3),SQRT(9),RAND();
SELECT GETDATE(),SYSDATETIME(),CAST(GETDATE() AS DATE),DATEADD(day,7,CAST('2026-01-01' AS DATE)),DATEDIFF(day,'20260101','20260108'),DATEPART(year,'20260101');
SELECT FORMAT(CAST('2026-01-01' AS DATE),'yyyy-MM-dd'),COALESCE(NULL,0),ISNULL(NULL,0),NULLIF(5,5),CAST('42' AS INT),TRY_CAST('oops' AS INT);
SELECT COUNT(*),SUM(Quantity),AVG(Price),MIN(Price),MAX(Price),STRING_AGG(Name,N', ') FROM lab.Products;
SELECT Name,Price,ROW_NUMBER() OVER(ORDER BY Price,Id) AS RowNum,RANK() OVER(ORDER BY Price) AS PriceRank,DENSE_RANK() OVER(ORDER BY Price) AS DenseRank,LAG(Price) OVER(ORDER BY Price,Id) AS PrevPrice,LEAD(Price) OVER(ORDER BY Price,Id) AS NextPrice FROM lab.Products;
-- Дата, случайное значение и порядок STRING_AGG без ORDER BY могут различаться.
