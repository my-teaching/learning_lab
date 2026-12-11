-- Сначала выполните optimization/01_dataset.sql.
CREATE OR ALTER FUNCTION lab.AddMarkup(@Price INT) RETURNS INT AS BEGIN RETURN @Price+100; END;
GO
CREATE OR ALTER FUNCTION lab.BigByPrice(@Price INT) RETURNS TABLE AS RETURN(SELECT Id,Price FROM lab.PerfProducts WHERE Price>=@Price);
GO
CREATE OR ALTER FUNCTION lab.BigByPriceMulti(@Price INT) RETURNS @Result TABLE(Id INT,Price INT) AS BEGIN INSERT INTO @Result SELECT Id,Price FROM lab.PerfProducts WHERE Price>=@Price; RETURN; END;
GO
SET STATISTICS IO ON;
SET STATISTICS TIME ON;
SELECT Id,Price FROM lab.PerfProducts WHERE Price>=9990;
SELECT Id,Price FROM lab.PerfProducts WHERE Price+100>=10090;
SELECT Id,Price FROM lab.PerfProducts WHERE lab.AddMarkup(Price)>=10090;
SELECT * FROM lab.BigByPrice(9990);
SELECT * FROM lab.BigByPriceMulti(9990);
SET STATISTICS IO OFF;
SET STATISTICS TIME OFF;
-- Все пять запросов дают одинаковые 50 строк. План может различаться.
