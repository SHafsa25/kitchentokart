ALTER TABLE public.video_search_phrases ADD COLUMN country_code text NOT NULL DEFAULT 'IN', ADD COLUMN attempt smallint NOT NULL DEFAULT 2 CHECK (attempt IN (1,2));
ALTER TABLE public.video_search_phrases DROP CONSTRAINT video_search_phrases_pkey;
UPDATE public.video_search_phrases SET country_code='SA' WHERE language='ar' OR app IN ('HungerStation','Jahez','Keeta');
ALTER TABLE public.video_search_phrases ADD PRIMARY KEY (country_code, topic, app, language, attempt);
INSERT INTO public.video_search_phrases(topic,app,language,phrase,country_code,attempt) VALUES
('Which app to join','Zomato','te','జొమాటోలో రెస్టారెంట్ రిజిస్ట్రేషన్ ఎలా చేయాలి','IN',1),
('Which app to join','Swiggy','te','స్విగ్గీలో రెస్టారెంట్ రిజిస్ట్రేషన్','IN',1),
('Which app to join','Both','te','ఇంటి నుండి ఫుడ్ బిజినెస్ ఎలా మొదలు పెట్టాలి','IN',1),
('Licence and paperwork','Both','te','FSSAI రిజిస్ట్రేషన్ ఎలా చేయాలి','IN',1),
('Which app to join','Zomato','hi','ज़ोमैटो पर रेस्टोरेंट रजिस्ट्रेशन कैसे करें','IN',1),
('Which app to join','Swiggy','hi','स्विगी पर रेस्टोरेंट रजिस्ट्रेशन कैसे करें','IN',1),
('Which app to join','Both','hi','घर से फूड बिज़नेस कैसे शुरू करें','IN',1),
('Licence and paperwork','Both','hi','FSSAI रजिस्ट्रेशन कैसे करें','IN',1),
('Which app to join','HungerStation','ar','طريقة تسجيل مطعم في هنقرستيشن','SA',1),
('Which app to join','Jahez','ar','طريقة التسجيل في جاهز للمطاعم','SA',1),
('Which app to join','Keeta','ar','طريقة تسجيل مطعم في كيتا','SA',1),
('Which app to join','Noon Food','ar','طريقة تسجيل مطعم في نون فود','SA',1),
('Which app to join','Mrsool','ar','التسجيل في مرسول للمطاعم والأسر المنتجة','SA',1),
('Which app to join','Both','ar','تسجيل الأسر المنتجة في تطبيقات التوصيل','SA',1),
('Licence and paperwork','Both','ar','رخصة الأسر المنتجة من منصة بلدي','SA',1),
('Which app to join','Noon Food','en','how to register restaurant on Noon Food','SA',2),
('Which app to join','Mrsool','en','how to register restaurant on Mrsool','SA',2),
('Which app to join','Both','en','how to register home kitchen on delivery apps Saudi Arabia','SA',2),
('Licence and paperwork','Both','en','Saudi Arabia productive families home food licence Balady','SA',2),
('Pricing and profit','Both','en','food delivery app commission Saudi Arabia restaurant','SA',2);

CREATE TABLE public.funding_schemes (
  id text PRIMARY KEY,
  country_code text NOT NULL,
  name jsonb NOT NULL,
  who_for jsonb NOT NULL,
  official_url text NOT NULL CHECK (official_url LIKE 'https://%'),
  last_checked date NOT NULL,
  sort_order integer NOT NULL DEFAULT 0
);
CREATE INDEX funding_schemes_country ON public.funding_schemes(country_code, sort_order);
GRANT SELECT ON public.funding_schemes TO anon, authenticated;
GRANT ALL ON public.funding_schemes TO service_role;
ALTER TABLE public.funding_schemes ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_funding_schemes ON public.funding_schemes FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.funding_schemes(id,country_code,name,who_for,official_url,last_checked,sort_order) VALUES
('in-mudra','IN',
 '{"en":"PM Mudra Yojana","te":"పీఎం ముద్ర యోజన","hi":"पीएम मुद्रा योजना","ar":"برنامج مودرا للقروض الصغيرة"}',
 '{"en":"Small business loans for very small businesses, including food businesses. You apply through a bank or lender, and the lender decides.","te":"ఆహార వ్యాపారాలతో సహా చాలా చిన్న వ్యాపారాలకు రుణాలు. బ్యాంకు లేదా రుణ సంస్థ ద్వారా దరఖాస్తు చేయాలి; నిర్ణయం వారిదే.","hi":"खाने के काम सहित बहुत छोटे कारोबार के लिए लोन। बैंक या लोन देने वाली संस्था से आवेदन करें; फ़ैसला वही करती है।","ar":"قروض للمشاريع الصغيرة جدًا، ومنها مشاريع الطعام. التقديم عبر بنك أو جهة تمويل، والقرار لها."}',
 'https://www.mudra.org.in','2026-12-29',1),
('sa-sdb','SA',
 '{"en":"Social Development Bank programmes","te":"సోషల్ డెవలప్‌మెంట్ బ్యాంక్ పథకాలు","hi":"सोशल डेवलपमेंट बैंक की योजनाएँ","ar":"برامج بنك التنمية الاجتماعية"}',
 '{"en":"For Saudi productive families with a valid Productive Families Certificate, and for small businesses. The bank decides who qualifies.","te":"చెల్లుబాటు అయ్యే ప్రొడక్టివ్ ఫ్యామిలీస్ సర్టిఫికెట్ ఉన్న సౌదీ కుటుంబాలకు, చిన్న వ్యాపారాలకు. అర్హతను బ్యాంకు నిర్ణయిస్తుంది.","hi":"वैध प्रोडक्टिव फ़ैमिली सर्टिफ़िकेट वाले सऊदी परिवारों और छोटे कारोबार के लिए। पात्रता बैंक तय करता है।","ar":"للأسر المنتجة السعودية التي لديها شهادة أسر منتجة سارية، وللمنشآت الصغيرة. البنك هو من يحدد الأهلية."}',
 'https://www.sdb.gov.sa','2026-12-29',1);

CREATE TABLE public.season_events (
  id text PRIMARY KEY,
  country_code text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('festival','season')),
  name jsonb NOT NULL,
  starts_on date NOT NULL,
  ends_on date NOT NULL,
  dishes jsonb NOT NULL,
  tip jsonb NOT NULL,
  added_by text NOT NULL,
  CHECK (ends_on >= starts_on)
);
CREATE INDEX season_events_country_dates ON public.season_events(country_code, starts_on, ends_on);
GRANT SELECT ON public.season_events TO anon, authenticated;
GRANT ALL ON public.season_events TO service_role;
ALTER TABLE public.season_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_season_events ON public.season_events FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.season_events(id,country_code,kind,name,starts_on,ends_on,dishes,tip,added_by) VALUES
('in-winter-2026','IN','season','{"en":"Winter","te":"చలికాలం","hi":"सर्दी","ar":"الشتاء"}','2026-12-01','2027-02-14','{"en":"Hot soup, biryani, gajar halwa","te":"వేడి సూప్, బిర్యానీ, క్యారెట్ హల్వా","hi":"गरम सूप, बिरयानी, गाजर का हलवा","ar":"شوربة ساخنة، برياني، حلوى الجزر"}','{"en":"Pack hot dishes well so they arrive warm.","te":"వేడి వంటలు వెచ్చగా చేరేలా బాగా ప్యాక్ చేయండి.","hi":"गरम खाना अच्छे से पैक करें ताकि गरम पहुँचे।","ar":"غلّفي الأطباق الساخنة جيدًا لتصل دافئة."}','KitchenToKart team'),
('in-sankranti-2027','IN','festival','{"en":"Sankranti","te":"సంక్రాంతి","hi":"संक्रांति","ar":"سانكرانتي"}','2027-01-14','2027-01-16','{"en":"Ariselu, sweet pongal, sesame laddu","te":"అరిసెలు, చక్కెర పొంగలి, నువ్వుల లడ్డు","hi":"अरिसेलु, मीठा पोंगल, तिल के लड्डू","ar":"أريسيلو، بونغال حلو، لادو السمسم"}','{"en":"Prepare more sweets and take orders early.","te":"ఎక్కువ స్వీట్లు సిద్ధం చేయండి, ఆర్డర్లు ముందే తీసుకోండి.","hi":"ज़्यादा मिठाई बनाएँ और ऑर्डर पहले से लें।","ar":"حضّري حلويات أكثر واستقبلي الطلبات مبكرًا."}','KitchenToKart team'),
('in-ramzan-2027','IN','festival','{"en":"Ramzan","te":"రంజాన్","hi":"रमज़ान","ar":"رمضان"}','2027-02-08','2027-03-09','{"en":"Haleem, samosa, fruit chaat, sherbet","te":"హలీమ్, సమోసా, ఫ్రూట్ చాట్, షర్బత్","hi":"हलीम, समोसा, फ्रूट चाट, शरबत","ar":"هليم، سمبوسة، سلطة فواكه، شربات"}','{"en":"Add an iftar combo. Dates can change by a day with the moon.","te":"ఇఫ్తార్ కాంబో జోడించండి. చంద్రదర్శనాన్ని బట్టి తేదీ ఒక రోజు మారవచ్చు.","hi":"इफ़्तार कॉम्बो जोड़ें। चाँद के हिसाब से तारीख़ एक दिन बदल सकती है।","ar":"أضيفي وجبة إفطار متكاملة. قد يتغير التاريخ يومًا حسب رؤية الهلال."}','KitchenToKart team'),
('in-summer-2027','IN','season','{"en":"Summer","te":"వేసవి","hi":"गर्मी","ar":"الصيف"}','2027-03-15','2027-06-10','{"en":"Buttermilk, curd rice, mango drinks","te":"మజ్జిగ, పెరుగన్నం, మామిడి పానీయాలు","hi":"छाछ, दही चावल, आम के पेय","ar":"لبن، أرز بالزبادي، مشروبات المانجو"}','{"en":"Add cool drinks and light meals.","te":"చల్లని పానీయాలు, తేలికపాటి భోజనం జోడించండి.","hi":"ठंडे पेय और हल्का खाना जोड़ें।","ar":"أضيفي مشروبات باردة ووجبات خفيفة."}','KitchenToKart team'),
('in-diwali-2027','IN','festival','{"en":"Diwali","te":"దీపావళి","hi":"दीवाली","ar":"ديوالي"}','2027-10-27','2027-10-31','{"en":"Laddu, kaju katli, murukku","te":"లడ్డు, కాజు కట్లీ, మురుకులు","hi":"लड्डू, काजू कतली, मुरुक्कू","ar":"لادو، حلوى الكاجو، موروكو"}','{"en":"Add a festival combo and gift packing.","te":"పండుగ కాంబో, గిఫ్ట్ ప్యాకింగ్ జోడించండి.","hi":"त्योहार कॉम्बो और गिफ़्ट पैकिंग जोड़ें।","ar":"أضيفي وجبة للعيد وتغليف هدايا."}','KitchenToKart team'),
('sa-winter-2026','SA','season','{"en":"Winter","te":"చలికాలం","hi":"सर्दी","ar":"الشتاء"}','2026-12-01','2027-02-28','{"en":"Saleeg, jareesh, lentil soup","te":"సలీగ్, జరీష్, పప్పు సూప్","hi":"सलीग, जरीश, दाल का सूप","ar":"سليق، جريش، شوربة عدس"}','{"en":"Pack hot dishes well so they arrive warm.","te":"వేడి వంటలు వెచ్చగా చేరేలా బాగా ప్యాక్ చేయండి.","hi":"गरम खाना अच्छे से पैक करें ताकि गरम पहुँचे।","ar":"غلّفي الأطباق الساخنة جيدًا لتصل دافئة."}','KitchenToKart team'),
('sa-ramadan-2027','SA','festival','{"en":"Ramadan","te":"రంజాన్","hi":"रमज़ान","ar":"رمضان"}','2027-02-08','2027-03-08','{"en":"Sambousek, luqaimat, soup, Vimto drinks","te":"సంబూసా, లుఖైమత్, సూప్, విమ్టో పానీయాలు","hi":"सम्बूसा, लुक़ैमत, सूप, विम्टो पेय","ar":"سمبوسة، لقيمات، شوربة، فيمتو"}','{"en":"Add an iftar combo. Dates can change by a day with the moon.","te":"ఇఫ్తార్ కాంబో జోడించండి. చంద్రదర్శనాన్ని బట్టి తేదీ ఒక రోజు మారవచ్చు.","hi":"इफ़्तार कॉम्बो जोड़ें। चाँद के हिसाब से तारीख़ एक दिन बदल सकती है।","ar":"أضيفي وجبة إفطار متكاملة. قد يتغير التاريخ يومًا حسب رؤية الهلال."}','KitchenToKart team'),
('sa-eid-fitr-2027','SA','festival','{"en":"Eid al-Fitr","te":"ఈద్ అల్-ఫితర్","hi":"ईद अल-फ़ित्र","ar":"عيد الفطر"}','2027-03-09','2027-03-12','{"en":"Maamoul, kabsa trays, date sweets","te":"మామూల్, కబ్సా ట్రేలు, ఖర్జూరం స్వీట్లు","hi":"मामूल, कब्सा ट्रे, खजूर की मिठाई","ar":"معمول، صواني كبسة، حلويات التمر"}','{"en":"Prepare more sweets. Dates can change by a day with the moon.","te":"ఎక్కువ స్వీట్లు సిద్ధం చేయండి. చంద్రదర్శనాన్ని బట్టి తేదీ ఒక రోజు మారవచ్చు.","hi":"ज़्यादा मिठाई बनाएँ। चाँद के हिसाब से तारीख़ एक दिन बदल सकती है।","ar":"حضّري حلويات أكثر. قد يتغير التاريخ يومًا حسب رؤية الهلال."}','KitchenToKart team'),
('sa-summer-2027','SA','season','{"en":"Summer","te":"వేసవి","hi":"गर्मी","ar":"الصيف"}','2027-06-01','2027-09-15','{"en":"Cold juices, salads, light meals","te":"చల్లని జ్యూస్‌లు, సలాడ్‌లు, తేలికపాటి భోజనం","hi":"ठंडे जूस, सलाद, हल्का खाना","ar":"عصائر باردة، سلطات، وجبات خفيفة"}','{"en":"Add cool drinks and keep food safe in the heat.","te":"చల్లని పానీయాలు జోడించండి, ఎండలో ఆహారాన్ని జాగ్రత్తగా ఉంచండి.","hi":"ठंडे पेय जोड़ें और गर्मी में खाना सुरक्षित रखें।","ar":"أضيفي مشروبات باردة وحافظي على سلامة الطعام في الحر."}','KitchenToKart team');

ALTER TABLE public.cook_preferences ADD COLUMN first_opened_at timestamptz, ADD COLUMN first_order_at timestamptz;
UPDATE public.cook_preferences SET first_opened_at = consented_at WHERE first_opened_at IS NULL;

CREATE TABLE public.dish_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_key uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX dish_photos_owner ON public.dish_photos(owner_key);
GRANT ALL ON public.dish_photos TO service_role;
ALTER TABLE public.dish_photos ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.delete_cook_data(p_owner uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  DELETE FROM answer_feedback WHERE owner_key=p_owner;
  DELETE FROM ai_advice WHERE owner_key=p_owner;
  DELETE FROM paper_completions WHERE owner_key=p_owner;
  DELETE FROM kitchens WHERE owner_key=p_owner;
  DELETE FROM device_choices WHERE owner_key=p_owner;
  DELETE FROM dish_photos WHERE owner_key=p_owner;
  DELETE FROM cook_preferences WHERE owner_key=p_owner;
END $$;

CREATE FUNCTION public.cook_progress_impact() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  WITH cooks AS (
    SELECT p.owner_key, p.first_opened_at, p.first_order_at,
      (EXISTS (SELECT 1 FROM ai_advice a WHERE a.owner_key=p.owner_key AND a.money_report IS NOT NULL)
       OR EXISTS (SELECT 1 FROM kitchens k, jsonb_each(k.dishes) c, jsonb_array_elements(c.value) d
                  WHERE k.owner_key=p.owner_key AND jsonb_typeof(d->'cost')='number' AND jsonb_typeof(d->'price')='number')) AS knows
    FROM cook_preferences p WHERE p.consented_at IS NOT NULL
  )
  SELECT jsonb_build_object(
    'cooks', count(*),
    'know_profit', count(*) FILTER (WHERE knows),
    'first_orders', count(*) FILTER (WHERE first_order_at IS NOT NULL AND first_opened_at IS NOT NULL),
    'average_days', avg(extract(epoch FROM first_order_at-first_opened_at)/86400) FILTER (WHERE first_order_at IS NOT NULL AND first_opened_at IS NOT NULL)
  ) FROM cooks;
$$;
REVOKE ALL ON FUNCTION public.cook_progress_impact() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cook_progress_impact() TO service_role;