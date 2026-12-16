-- Nama : Danis Setiyawan   
-- NIM : 25523072   
-- Kelas : E

USE hr;

--BAGIAN 1A

-- 1A.1  (45 baris)
SELECT first_name, last_name, email
FROM employees
WHERE department_id = 50
ORDER BY last_name;

-- 1A.2  (25 baris)
SELECT last_name, salary, salary * 12 AS gaji_setahun
FROM employees
WHERE salary BETWEEN 5000 AND 8000
ORDER BY gaji_setahun DESC;

-- 1A.3  (33 baris)
SELECT last_name
FROM employees
WHERE last_name LIKE '_a%';

-- 1A.4  (13 baris)
SELECT last_name, job_id, hire_date
FROM employees
WHERE job_id IN ('ST_CLERK', 'SH_CLERK')
  AND hire_date BETWEEN '1998-01-01' AND '1998-12-31'
ORDER BY hire_date;

-- 1A.5  (3 baris)
SELECT DISTINCT job_id
FROM employees
WHERE department_id = 50;

-- 1A.6  (11 baris)
SELECT last_name, salary, commission_pct
FROM employees
WHERE commission_pct >= 0.3
ORDER BY commission_pct DESC, last_name;

-- 1A.P1  (pertanyaan 1: dua pegawai bernama King, 2 baris)
SELECT employee_id, first_name, last_name, job_id, department_id, salary, commission_pct
FROM employees
WHERE last_name = 'King';

--BAGIAN 1B

-- 1B.a  (0 baris)
SELECT last_name FROM employees WHERE commission_pct = NULL;

-- 1B.b  (35 baris)
SELECT last_name FROM employees
WHERE department_id = 80 OR department_id = 50 AND salary > 8000;

-- 1B.c  (21 baris)
SELECT last_name FROM employees
WHERE (department_id = 80 OR department_id = 50) AND salary > 8000;

-- 1B.d  (103 baris)
SELECT last_name FROM employees WHERE department_id NOT IN (10, 20);

-- 1B.d-cek  (pegawai yang department_id-nya NULL, 1 baris)
SELECT last_name FROM employees WHERE department_id IS NULL;

--BAGIAN 2A 

-- 2A.1  (1 baris)
SELECT COUNT(*) AS jumlah_pegawai,
       SUM(salary) AS total_gaji,
       ROUND(AVG(salary), 2) AS rata_rata_gaji
FROM employees
WHERE department_id = 50;

-- 2A.2  (19 baris)
SELECT job_id, COUNT(*) AS jumlah
FROM employees
GROUP BY job_id
ORDER BY jumlah DESC;

-- 2A.3  (4 baris)
SELECT department_id, COUNT(*) AS jumlah_pegawai, ROUND(AVG(salary), 2) AS rata_rata_gaji
FROM employees
GROUP BY department_id
HAVING COUNT(*) > 5;

-- 2A.4  (14 baris)
SELECT manager_id, COUNT(*) AS jumlah_bawahan
FROM employees
WHERE manager_id IS NOT NULL
GROUP BY manager_id
HAVING COUNT(*) >= 5;

-- 2A.5  (1 baris)
SELECT COUNT(*) AS semua_baris,
       COUNT(commission_pct) AS punya_komisi,
       COUNT(DISTINCT department_id) AS departemen_berbeda
FROM employees;

--BAGIAN 2B

-- 2B.a SALAH  (tanpa GROUP BY: department_id tidak jelas)
-- SELECT department_id, COUNT(*) FROM employees;

-- 2B.a PERBAIKAN  (12 baris)
SELECT department_id, COUNT(*) FROM employees GROUP BY department_id;

-- 2B.b SALAH  (ERROR 1111 Invalid use of group function)
-- SELECT department_id, AVG(salary)
-- FROM employees
-- WHERE AVG(salary) > 8000
-- GROUP BY department_id;

-- 2B.b PERBAIKAN  (6 baris)
SELECT department_id, AVG(salary)
FROM employees
GROUP BY department_id
HAVING AVG(salary) > 8000;

-- 2B.c SALAH  (job_id tidak ada di GROUP BY)
-- SELECT department_id, job_id, SUM(salary)
-- FROM employees
-- GROUP BY department_id;

-- 2B.c PERBAIKAN  (20 baris)
SELECT department_id, job_id, SUM(salary)
FROM employees
GROUP BY department_id, job_id;

-- ===== BAGIAN 2C =====

-- 2C.1 sesudah WHERE  (58 baris)
SELECT * FROM employees WHERE salary >= 5000;

-- 2C.2 sesudah GROUP BY  (11 kelompok)
SELECT department_id, COUNT(*) AS jumlah FROM employees WHERE salary >= 5000 GROUP BY department_id;

-- 2C.3 sesudah HAVING  (4 kelompok)
SELECT department_id, COUNT(*) AS jumlah FROM employees WHERE salary >= 5000 GROUP BY department_id HAVING COUNT(*) >= 3;

-- 2C.4 query lengkap  (4 baris)
SELECT department_id, COUNT(*) AS jumlah
FROM employees
WHERE salary >= 5000
GROUP BY department_id
HAVING COUNT(*) >= 3
ORDER BY jumlah DESC;

--BAGIAN 3A

-- 3A.1  (5 baris)
SELECT e.last_name, j.job_title, e.salary
FROM employees e
JOIN jobs j ON e.job_id = j.job_id
WHERE e.department_id = 60;

-- 3A.2  (18 baris)
SELECT e.last_name, d.department_name, l.city
FROM employees e
JOIN departments d ON e.department_id = d.department_id
JOIN locations l ON d.location_id = l.location_id
WHERE l.city = 'Seattle';

-- 3A.3  (4 baris)
SELECT d.department_name, l.city, c.country_name
FROM departments d
JOIN locations l ON d.location_id = l.location_id
JOIN countries c ON l.country_id = c.country_id
WHERE c.country_name <> 'United States of America';

-- 3A.4  (16 baris)
SELECT d.department_name
FROM departments d
LEFT JOIN employees e ON d.department_id = e.department_id
WHERE e.employee_id IS NULL;

-- 3A.5  (27 baris)
SELECT d.department_name, COUNT(e.employee_id) AS jumlah_pegawai
FROM departments d
LEFT JOIN employees e ON d.department_id = e.department_id
GROUP BY d.department_id, d.department_name;

-- 3A.6  (5 baris)
SELECT e.last_name AS pegawai, m.last_name AS atasan
FROM employees e
JOIN employees m ON e.manager_id = m.employee_id
WHERE e.department_id = 60;

-- 3A.P1 (COUNT(*) bukan COUNT(e.employee_id))  (departemen tanpa pegawai tampil 1, bukan 0)
SELECT d.department_name, COUNT(*) AS jumlah_pegawai
FROM departments d
LEFT JOIN employees e ON d.department_id = e.department_id
GROUP BY d.department_id, d.department_name
HAVING COUNT(e.employee_id) = 0;

-- 3A.P2 NATURAL JOIN  (32)
SELECT COUNT(*) AS n FROM employees NATURAL JOIN departments;

-- 3A.P2 USING  (106)
SELECT COUNT(*) AS n FROM employees JOIN departments USING (department_id);

--BAGIAN 3B

-- 3B.1  (51 baris)
SELECT last_name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees);

-- 3B.2  (33 baris)
SELECT last_name
FROM employees
WHERE department_id = (SELECT department_id FROM employees WHERE last_name = 'Zlotkey')
  AND last_name <> 'Zlotkey';

-- 3B.3  (18 baris)
SELECT last_name
FROM employees
WHERE department_id IN (SELECT department_id
                        FROM departments
                        WHERE location_id IN (SELECT location_id
                                              FROM locations
                                              WHERE city = 'Seattle'));

-- 3B.4  (23 baris)
SELECT last_name, salary
FROM employees
WHERE salary > ALL (SELECT salary FROM employees WHERE department_id = 60);

--BAGIAN 3C

-- 3C SALAH  (ERROR 1242 Subquery returns more than 1 row)
-- SELECT last_name FROM employees
-- WHERE department_id = (SELECT department_id FROM departments WHERE location_id = 1700);

-- 3C PERBAIKAN  (18 baris)
SELECT last_name FROM employees
WHERE department_id IN (SELECT department_id FROM departments WHERE location_id = 1700);

--BAGIAN 3D

-- 3D.1  (1 baris)
SELECT AVG(salary) AS rata_rata_semua FROM employees;

-- 3D.2  (11 baris)
SELECT d.department_name, ROUND(AVG(e.salary), 2) AS rata_rata
FROM employees e
JOIN departments d ON e.department_id = d.department_id
GROUP BY d.department_id, d.department_name;

-- 3D.3  (7 baris)
SELECT d.department_name, ROUND(AVG(e.salary), 2) AS rata_rata
FROM employees e
JOIN departments d ON e.department_id = d.department_id
GROUP BY d.department_id, d.department_name
HAVING AVG(e.salary) > (SELECT AVG(salary) FROM employees)
ORDER BY rata_rata DESC;

USE pustakauii;

--BAGIAN 4A

-- 4A.1  (3 baris)
SELECT b.judul, p.tanggal_pinjam
FROM anggota a
JOIN peminjaman p ON p.anggota_id = a.anggota_id
JOIN detail_peminjaman dp ON dp.peminjaman_id = p.peminjaman_id
JOIN buku b ON b.buku_id = dp.buku_id
WHERE a.nama = 'Rina';

-- 4A.2  (6 baris)
SELECT pg.nama AS pengarang, COUNT(*) AS kali_dipinjam
FROM pengarang pg
JOIN buku_pengarang bp ON bp.pengarang_id = pg.pengarang_id
JOIN buku b ON b.buku_id = bp.buku_id
JOIN detail_peminjaman dp ON dp.buku_id = b.buku_id
GROUP BY pg.pengarang_id, pg.nama
ORDER BY kali_dipinjam DESC, pg.nama;

--BAGIAN 4B

-- 4B.1  (2 baris)
SELECT b.judul, a.nama AS anggota, p.tanggal_jatuh_tempo
FROM detail_peminjaman dp
JOIN peminjaman p ON p.peminjaman_id = dp.peminjaman_id
JOIN buku b ON b.buku_id = dp.buku_id
JOIN anggota a ON a.anggota_id = p.anggota_id
WHERE dp.tanggal_kembali IS NULL;

-- 4B.2  (2 baris)
SELECT b.judul
FROM buku b
LEFT JOIN detail_peminjaman dp ON dp.buku_id = b.buku_id
WHERE dp.buku_id IS NULL;

-- 4B.3  (3 baris)
SELECT a.nama AS anggota, SUM(dp.denda) AS total_denda
FROM anggota a
JOIN peminjaman p ON p.anggota_id = a.anggota_id
JOIN detail_peminjaman dp ON dp.peminjaman_id = p.peminjaman_id
GROUP BY a.anggota_id, a.nama
HAVING SUM(dp.denda) > 0
ORDER BY total_denda DESC, a.nama;

-- 4B.4  (2 baris)
SELECT a.nama
FROM anggota a
LEFT JOIN kartu k ON k.anggota_id = a.anggota_id
WHERE k.kartu_id IS NULL;

-- 4B.5  (2 baris)
SELECT b.judul, COUNT(*) AS jumlah_pengarang
FROM buku b
JOIN buku_pengarang bp ON bp.buku_id = b.buku_id
GROUP BY b.buku_id, b.judul
HAVING COUNT(*) > 1;

-- 4B.6  (2 baris)
SELECT judul, jumlah_eksemplar
FROM buku
WHERE jumlah_eksemplar > (SELECT AVG(jumlah_eksemplar) FROM buku);

-- 4B.7  (3 baris)
SELECT nama
FROM anggota
WHERE anggota_id IN (SELECT p.anggota_id
                     FROM peminjaman p
                     WHERE p.peminjaman_id IN (SELECT dp.peminjaman_id
                                               FROM detail_peminjaman dp
                                               WHERE dp.buku_id IN (SELECT b.buku_id
                                                                    FROM buku b
                                                                    JOIN kategori k ON k.kategori_id = b.kategori_id
                                                                    WHERE k.nama_kategori = 'Komputer')));

--BAGIAN 4C

-- 4C.1  (3 baris)
SELECT b.judul,
       DATEDIFF(dp.tanggal_kembali, p.tanggal_jatuh_tempo) AS hari_terlambat,
       dp.denda
FROM detail_peminjaman dp
JOIN peminjaman p ON p.peminjaman_id = dp.peminjaman_id
JOIN buku b ON b.buku_id = dp.buku_id
WHERE dp.tanggal_kembali > p.tanggal_jatuh_tempo;
