-- NULL здесь означает, что аргументы не подходят.
CREATE OR ALTER FUNCTION lab.DiscountPrice(@Price DECIMAL(12,2), @Percent DECIMAL(5,2)=10)
RETURNS DECIMAL(12,2)
AS BEGIN
    IF @Price<0 OR @Percent<0 OR @Percent>100 RETURN NULL;
    RETURN ROUND(@Price*(1-@Percent/100.0),2);
END;
GO
SELECT lab.DiscountPrice(1000,DEFAULT) AS Price; -- 900.00
SELECT lab.DiscountPrice(1000,110) AS Price; -- NULL
