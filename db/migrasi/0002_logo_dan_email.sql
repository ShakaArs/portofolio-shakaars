-- Email kontak baru, dan catatan kaki tanpa logo KAI.
-- Hanya mengganti isi bawaan. Kalau sudah diubah lewat admin, isinya dibiarkan.

UPDATE pengaturan SET nilai = json_set(nilai, '$.email', 'shakaarisyaa@gmail.com')
WHERE kunci = 'profil' AND json_extract(nilai, '$.email') = '111202113406@mhs.dinus.ac.id';

UPDATE pengaturan SET nilai = json_set(nilai, '$.kaki', 'Situs pribadi, tidak berafiliasi dengan PT Kereta Api Indonesia (Persero).')
WHERE kunci = 'profil' AND json_extract(nilai, '$.kaki') = 'Logo KAI milik PT Kereta Api Indonesia (Persero). Situs pribadi ini tidak berafiliasi dengan KAI.';
