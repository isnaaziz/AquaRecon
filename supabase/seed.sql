insert into farms (code, name) values
  ('WDL', 'Farm WDL'),
  ('KMB', 'Farm KMB'),
  ('WNG', 'Farm WNG');

insert into cages (farm_id, code)
select f.id, c.code
from (values
  ('WDL', 'WDLCC153'), ('WDL', 'WDLCC176'),
  ('KMB', 'KMBSC110'),
  ('WNG', 'WNGSC020'), ('WNG', 'WNGSC015'), ('WNG', 'WNGSC123')
) as c(farm_code, code)
join farms f on f.code = c.farm_code;

insert into vehicles (code, plate_number) values
  ('L 1', 'AA 1830 FD'), ('L 2', 'AA 1847 BF'), ('L 3', 'AA 1930 EF'),
  ('L 16', 'AA 1929 EF'), ('L 19', 'AA 1780 DF'), ('L 20', 'AA 1814 BF'),
  ('L 21', 'AA 1854 CF'), ('L 22', 'AA 1889 EF'), ('L 28', 'AA 1753 EF'),
  ('K 23', 'AD 1940 AD'), ('K 24', 'B 9343 GC'), ('K 25', 'AB 8539 HH'),
  ('K 26', 'AD 1874 GE'), ('K 27', 'AD 1998 AC'), ('K 32', 'AD 1810 BD'),
  ('G 4', 'AD 1517 PG'), ('G 5', 'AD 1548 LG'), ('G 6', 'AD 1456 MG'),
  ('G 7', 'F 8725 F'), ('G 8', 'AB 8246 HN'), ('G 9', 'AD 1354 QG'),
  ('G 14', 'AD 1603 JV'), ('G 15', 'AD 1449 KC'), ('G 17', 'H 1858 CD');

insert into cold_storages (code, name) values
  ('CS-SMG', 'Cold Storage SMG');
