-- Обычная скалярная функция: одно значение.
CREATE OR ALTER FUNCTION lab.CalculateTotal(@Price DECIMAL(12,2), @Quantity INT)
RETURNS DECIMAL(24,2)
AS BEGIN RETURN @Price*@Quantity; END;
GO
SELECT lab.CalculateTotal(1500,5) AS Total; -- 7500.00
SELECT lab.CalculateTotal(1500,0) AS Total; -- 0.00
SELECT lab.CalculateTotal(NULL,5) AS Total; -- NULL
