SELECT length('Стол'),upper('Стол'),lower('СТОЛ'),concat('Товар ',1);
SELECT trim('  Стол  '),replace('Стол','Ст','П'),substring('Стол' from 1 for 2),position('ол' in 'Стол');
SELECT * FROM regexp_split_to_table('дерево,металл',',');
SELECT abs(-5),round(12.345,2),ceil(1.1),floor(1.9),power(2,3),sqrt(9),random();
SELECT now(),current_date,date '2026-01-01'+interval '7 days',date '2026-01-08'-date '2026-01-01',extract(year from date '2026-01-01'),to_char(date '2026-01-01','YYYY-MM-DD');
SELECT coalesce(NULL,0),nullif(5,5),cast('42' AS integer),'42'::integer;
SELECT (CASE WHEN value ~ '^[0-9]{1,9}$' THEN value ELSE NULL END)::integer FROM (VALUES ('oops'),('42')) AS t(value); -- Только неотрицательные числа до 9 цифр.
SELECT count(*),sum(quantity),avg(price),min(price),max(price),string_agg(name,', ' ORDER BY id) FROM lab.products;
SELECT name,price,row_number() OVER(ORDER BY price,id),rank() OVER(ORDER BY price),dense_rank() OVER(ORDER BY price),lag(price) OVER(ORDER BY price,id),lead(price) OVER(ORDER BY price,id) FROM lab.products;
