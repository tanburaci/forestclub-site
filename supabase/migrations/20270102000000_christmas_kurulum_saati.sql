-- Forest Club Urla (30.11.2026): Christmas Market kurulum saati 13.00 → 10.00 (onay sorusu)
update public.formlar f
   set sorular = (
     select jsonb_agg(case when e.q ->> 'id' = 's12'
                           then jsonb_set(e.q, '{secenekler}', '["Seçilirsem 19 Aralık 10.00''da kurulum için alanda olacağımı ve 21.00''e kadar kalacağımı onaylıyorum."]'::jsonb)
                           else e.q end order by e.i)
       from jsonb_array_elements(f.sorular) with ordinality as e(q, i)
   )
 where f.anahtar = '2454c7b8c5250e9309f22f2c7af9367a';
