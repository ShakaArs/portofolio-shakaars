-- Logo tiap tempat di papan nama stasiun. Bisa diganti atau dilepas lewat admin.

ALTER TABLE stasiun ADD COLUMN logo TEXT NOT NULL DEFAULT '';

UPDATE stasiun SET logo = '/img/logo/' || id || '.webp'
WHERE id IN ('udinus', 'bem', 'ppk', 'bengkod', 'apple', 'lldikti', 'indosat', 'mustika', 'freelance');
