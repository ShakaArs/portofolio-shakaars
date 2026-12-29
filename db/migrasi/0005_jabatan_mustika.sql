-- Jabatan di PT Mustika Jaya Lestari: Software Developer, departemen Management Information System.
-- Hanya mengganti isi bawaan. Kalau sudah diubah lewat admin, isinya dibiarkan.

UPDATE stasiun SET peran = 'Software Developer, Management Information System'
WHERE id = 'mustika' AND peran = 'Web dan Mobile Developer, tim MIS';

UPDATE proyek SET peran = 'Software Developer'
WHERE id = 'mis' AND peran = 'Web dan Mobile Developer';

UPDATE proyek SET peran = 'Software Developer'
WHERE id = 'notulen' AND peran = 'Mobile Developer';
