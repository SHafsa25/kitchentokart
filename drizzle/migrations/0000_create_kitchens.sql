CREATE TABLE public.kitchens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_key uuid NOT NULL UNIQUE,
  name text NOT NULL,
  city text NOT NULL DEFAULT 'hyderabad' CHECK (city IN ('hyderabad', 'riyadh')),
  dishes jsonb NOT NULL DEFAULT '{"hyderabad": [], "riyadh": []}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON COLUMN public.kitchens.owner_key IS 'Random key held by the cook''s browser; stands in for sign-in. Never expose it in a list or URL.';
COMMENT ON COLUMN public.kitchens.dishes IS 'Dishes per city: {hyderabad: [{name, cost, price}], riyadh: [...]}. INR for hyderabad, SAR for riyadh.';

REVOKE ALL ON public.kitchens FROM anon, authenticated;
GRANT ALL ON public.kitchens TO service_role;
ALTER TABLE public.kitchens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Only the app server can use kitchens" ON public.kitchens
  FOR ALL TO service_role USING (true) WITH CHECK (true);