-- Forest Club Urla · Christmas Market formu (pgTAP): girişsiz açılır; "Kendim getireceğim" ihtiyaç sorusunun ardında.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(7);

select ok(has_function_privilege('anon', 'public.ozel_form(text)', 'execute'), 'ziyaretçi özel formu açabilir');
select is((select count(*)::int from formlar where anahtar = '2454c7b8c5250e9309f22f2c7af9367a' and sorular @> '[{"id":"s13"}]'), 1, 'kendim getireceğim sorusu var');
select is((select (e.i)::int from formlar f, jsonb_array_elements(f.sorular) with ordinality e(q, i)
            where f.anahtar = '2454c7b8c5250e9309f22f2c7af9367a' and e.q ->> 'id' = 's13'),
          (select (e.i)::int + 1 from formlar f, jsonb_array_elements(f.sorular) with ordinality e(q, i)
            where f.anahtar = '2454c7b8c5250e9309f22f2c7af9367a' and e.q ->> 'id' = 's8'), 'ihtiyaç sorusunun hemen ardında');
select ok(not (select sorular @> '[{"id":"s8","secenekler":["Askılık / stant (kendim getireceğim)"]}]' from formlar where anahtar = '2454c7b8c5250e9309f22f2c7af9367a'), 'askılık ihtiyaç sorusundan çıktı');
select ok((select sorular @> '[{"id":"s12","secenekler":["Katılımım kesinleşirse 19 Aralık 10.00''da kurulum için alanda olacağımı ve 21.00''e kadar kalacağımı onaylıyorum."]}]' from formlar where anahtar = '2454c7b8c5250e9309f22f2c7af9367a'), 'kurulum 10.00');
select ok((select baslik like '%Üretici Başvurusu' and sorular::text not ilike '%tezg%' from formlar where anahtar = '2454c7b8c5250e9309f22f2c7af9367a'), 'tezgâh yok, üretici başvurusu');
set local role anon;
select ok((select count(*) from ozel_form('2454c7b8c5250e9309f22f2c7af9367a')) = 1, 'anon olarak form geliyor');
select * from finish();
rollback;
