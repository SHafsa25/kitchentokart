CREATE TABLE public.delivery_fees (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), city text NOT NULL, country_code text NOT NULL, currency text NOT NULL, app_name text NOT NULL,
 commission_low numeric, commission_high numeric, demo_rate numeric NOT NULL,
 source_url text NOT NULL, last_checked date NOT NULL, UNIQUE(city, app_name),
 CONSTRAINT valid_rates CHECK (demo_rate between 0 and 100 and (commission_low is null or commission_low between 0 and 100) and (commission_high is null or commission_high between 0 and 100) and (commission_low is null or commission_high is null or commission_low <= commission_high))
);
CREATE INDEX delivery_fees_city_idx ON public.delivery_fees(city);
GRANT SELECT ON public.delivery_fees TO anon, authenticated;
GRANT ALL ON public.delivery_fees TO service_role;
ALTER TABLE public.delivery_fees ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public fee estimates" ON public.delivery_fees FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.delivery_fees(city,country_code,currency,app_name,commission_low,commission_high,demo_rate,source_url,last_checked) VALUES
 ('hyderabad','IN','INR','Zomato',15,30,22,'https://www.zomato.com/partner-with-us/new/','2026-12-16'),
 ('hyderabad','IN','INR','Swiggy',15,30,22,'https://partner.swiggy.com/food/','2026-12-16'),
 ('riyadh','SA','SAR','HungerStation',NULL,NULL,20,'https://partner.hungerstation.com/en','2026-12-16'),
 ('riyadh','SA','SAR','Keeta',NULL,NULL,20,'https://merchant.keeta-global.com/sa/web/joinin?locale=en','2026-12-16'),
 ('riyadh','SA','SAR','Jahez',15,25,20,'https://www.jahez.net/index-en.html','2026-12-16');
CREATE TABLE public.ai_advice (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_key uuid NOT NULL, question text NOT NULL, language text NOT NULL, city text NOT NULL, answer text, status text NOT NULL DEFAULT 'pending', created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ai_advice_owner_created_idx ON public.ai_advice(owner_key,created_at desc);
GRANT ALL ON public.ai_advice TO service_role;
REVOKE ALL ON public.ai_advice FROM anon, authenticated;
ALTER TABLE public.ai_advice ENABLE ROW LEVEL SECURITY;