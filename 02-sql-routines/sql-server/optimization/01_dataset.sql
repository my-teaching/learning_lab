IF DB_NAME() <> N'DatabaseLearningLab' THROW 50000,N'Не учебная БД',1;
IF OBJECT_ID('lab.PerfProducts','U') IS NOT NULL DROP TABLE lab.PerfProducts;
CREATE TABLE lab.PerfProducts(Id INT PRIMARY KEY,Price INT NOT NULL);
WITH digits(n) AS (SELECT n FROM (VALUES(0),(1),(2),(3),(4),(5),(6),(7),(8),(9)) d(n)),
nums AS (SELECT 1+a.n+10*b.n+100*c.n+1000*d.n+10000*e.n AS n FROM digits a CROSS JOIN digits b CROSS JOIN digits c CROSS JOIN digits d CROSS JOIN digits e)
INSERT INTO lab.PerfProducts SELECT n,n%10000 FROM nums WHERE n<=50000;
CREATE INDEX IX_Perf_Price ON lab.PerfProducts(Price);
-- 50000 строк, 50 строк с Price >= 9990.
SELECT COUNT(*) AS Total FROM lab.PerfProducts;
