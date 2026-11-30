-- Forest Club Urla (30.11.2026): "Tezgâh başvurusu" adı "Üretici başvurusu" oldu; onay cümlesi "Seçilirsem" → "Katılımım kesinleşirse" (kullanıcı isteği)
update public.formlar f
   set baslik = replace(f.baslik, 'Tezgâh Başvurusu', 'Üretici Başvurusu'),
       sorular = (
         select jsonb_agg(
                  case e.q ->> 'id'
                    when 's12' then jsonb_set(e.q, '{secenekler}', '["Katılımım kesinleşirse 19 Aralık 10.00''da kurulum için alanda olacağımı ve 21.00''e kadar kalacağımı onaylıyorum."]'::jsonb)
                    when 's1' then jsonb_set(e.q, '{metin}', '"Marka / üretici adı"')
                    when 's13' then jsonb_set(e.q, '{secenekler}', (
                      select jsonb_agg(replace(replace(o, 'Kendi masam / tezgâhım', 'Kendi masam / standım'), 'tezgâh süsü', 'stand süsü') order by n)
                        from jsonb_array_elements_text(e.q -> 'secenekler') with ordinality as x(o, n)))
                    else e.q end order by e.i)
           from jsonb_array_elements(f.sorular) with ordinality as e(q, i))
 where f.anahtar = '2454c7b8c5250e9309f22f2c7af9367a';
