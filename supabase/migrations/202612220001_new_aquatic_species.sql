insert into river.species(name,price,color,active,duration_minutes)
select v.name,v.price,v.color,true,60
from (values
 ('ม้าน้ำ',60,'#e5ad3e'),
 ('ปลาดาว',45,'#ef7835'),
 ('กุ้ง',25,'#ee7436')
) as v(name,price,color)
where not exists (select 1 from river.species s where s.name=v.name);
