ALTER TABLE public.delivery_fees ADD COLUMN gst_on_commission_pct numeric NOT NULL DEFAULT 0, ADD COLUMN payment_fee_pct numeric NOT NULL DEFAULT 0, ADD COLUMN tds_pct numeric NOT NULL DEFAULT 0, ADD COLUMN delivery_paid_by text NOT NULL DEFAULT 'customer', ADD COLUMN is_public boolean NOT NULL DEFAULT false;
UPDATE public.delivery_fees SET gst_on_commission_pct=18,payment_fee_pct=2,tds_pct=0.1,demo_rate=22,commission_low=CASE WHEN app_name='Zomato' THEN 16 ELSE 17 END,commission_high=CASE WHEN app_name='Zomato' THEN 30 ELSE 25 END,source_url=CASE WHEN app_name='Zomato' THEN 'https://www.restropress.com/zomato-commission-for-restaurants/' ELSE 'https://limetray.com/blog/swiggy-commission-for-restaurants/' END WHERE country_code='IN';
UPDATE public.delivery_fees SET last_checked='2026-12-29' WHERE city IS NOT NULL;
ALTER TABLE public.device_choices ADD COLUMN coach_answers jsonb NOT NULL DEFAULT '{}';
ALTER TABLE public.ai_advice ADD COLUMN money_report jsonb;
CREATE TABLE public.listing_steps (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),country_code text NOT NULL,app_name text NOT NULL,step_number integer NOT NULL,text_key text NOT NULL,source_url text NOT NULL,last_checked date NOT NULL DEFAULT '2026-12-29',UNIQUE(country_code,app_name,step_number));
CREATE INDEX listing_steps_country_idx ON public.listing_steps(country_code);
GRANT SELECT ON public.listing_steps TO anon,authenticated;
GRANT ALL ON public.listing_steps TO service_role;
ALTER TABLE public.listing_steps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public listing steps" ON public.listing_steps FOR SELECT TO anon,authenticated USING (true);
INSERT INTO public.listing_steps(country_code,app_name,step_number,text_key,source_url) VALUES
('IN','Zomato',1,'listFssai','https://foscos.fssai.gov.in'),
('IN','Zomato',2,'listDocs','https://onlineemenu.com/blog/zomato-restaurant-registration-2026.html'),
('IN','Zomato',3,'listZomato','https://onlineemenu.com/blog/zomato-restaurant-registration-2026.html'),
('IN','Zomato',4,'listKitchen','https://onlineemenu.com/blog/zomato-restaurant-registration-2026.html'),
('IN','Zomato',5,'listContract','https://onlineemenu.com/blog/zomato-restaurant-registration-2026.html'),
('IN','Zomato',6,'listVerifyZ','https://onlineemenu.com/blog/zomato-restaurant-registration-2026.html'),
('IN','Swiggy',1,'listFssai','https://foscos.fssai.gov.in'),
('IN','Swiggy',2,'listDocsS','https://limetray.com/blog/swiggy-commission-for-restaurants/'),
('IN','Swiggy',3,'listSwiggy','https://partner.swiggy.com'),
('IN','Swiggy',4,'listKitchen','https://limetray.com/blog/swiggy-commission-for-restaurants/'),
('IN','Swiggy',5,'listContract','https://limetray.com/blog/swiggy-commission-for-restaurants/'),
('IN','Swiggy',6,'listVerifyS','https://limetray.com/blog/swiggy-commission-for-restaurants/');