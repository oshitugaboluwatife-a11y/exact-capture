CREATE TYPE public.app_role AS ENUM ('admin','agent');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL, UNIQUE(user_id, role));
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $$;
CREATE POLICY "own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.settings (id int PRIMARY KEY DEFAULT 1 CHECK (id=1), onboarding_fee numeric NOT NULL DEFAULT 3000, commission_rate numeric NOT NULL DEFAULT 5, updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.settings TO anon, authenticated;
GRANT UPDATE ON public.settings TO authenticated;
GRANT ALL ON public.settings TO service_role;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read settings" ON public.settings FOR SELECT USING (true);
CREATE POLICY "admin update settings" ON public.settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
INSERT INTO public.settings (id) VALUES (1);

CREATE TABLE public.rooms (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), slug text UNIQUE NOT NULL, name text NOT NULL, description text NOT NULL DEFAULT '', price numeric NOT NULL, capacity int NOT NULL DEFAULT 2, amenities text[] NOT NULL DEFAULT '{}', active boolean NOT NULL DEFAULT true, sort int NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.rooms TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.rooms TO authenticated;
GRANT ALL ON public.rooms TO service_role;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read rooms" ON public.rooms FOR SELECT USING (true);
CREATE POLICY "admin rooms" ON public.rooms FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
INSERT INTO public.rooms (slug,name,description,price,capacity,amenities,sort) VALUES
('deluxe-double','Deluxe Double','A calm, well-lit room with a queen bed, rain shower and warm evening ambience.',45000,2,ARRAY['Queen bed','Wi-Fi','Smart TV','Air conditioning','Breakfast'],1),
('executive-king','Executive King','A spacious king room with a work desk, minibar and wide windows.',78000,2,ARRAY['King bed','Work desk','Minibar','Wi-Fi','Breakfast'],2),
('bfssquare-suite','BFSSquare Suite','A two-room suite with a separate living area and premium amenities.',140000,4,ARRAY['King bed','Living room','Minibar','Bar access','Breakfast'],3);

CREATE TABLE public.agents (user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, agent_code text UNIQUE NOT NULL DEFAULT ('AGT-' || upper(substr(md5(random()::text),1,6))), promo_code text UNIQUE, full_name text NOT NULL, email text NOT NULL, phone text NOT NULL DEFAULT '', city text NOT NULL DEFAULT '', bank_name text NOT NULL DEFAULT '', account_number text NOT NULL DEFAULT '', account_name text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'pending_payment', activated_at timestamptz, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, UPDATE ON public.agents TO authenticated;
GRANT ALL ON public.agents TO service_role;
ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "agent read own" ON public.agents FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "agent insert own" ON public.agents FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND status='pending_payment' AND promo_code IS NULL);
CREATE POLICY "admin update agents" ON public.agents FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.onboarding_payments (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, reference text UNIQUE NOT NULL, amount numeric NOT NULL, gateway text NOT NULL DEFAULT 'paystack', status text NOT NULL DEFAULT 'pending', verified boolean NOT NULL DEFAULT false, paid_at timestamptz, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.onboarding_payments TO authenticated;
GRANT ALL ON public.onboarding_payments TO service_role;
ALTER TABLE public.onboarding_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read own payments" ON public.onboarding_payments FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.bookings (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), booking_ref text UNIQUE NOT NULL DEFAULT ('BK-' || upper(substr(md5(random()::text),1,8))), room_id uuid NOT NULL REFERENCES public.rooms(id), guest_name text NOT NULL, guest_email text NOT NULL, guest_phone text NOT NULL, guests int NOT NULL DEFAULT 1, check_in date NOT NULL, check_out date NOT NULL, nights int NOT NULL, total numeric NOT NULL, promo_code text, agent_id uuid REFERENCES public.agents(user_id) ON DELETE SET NULL, status text NOT NULL DEFAULT 'pending', commission_rate numeric NOT NULL DEFAULT 0, commission_amount numeric NOT NULL DEFAULT 0, commission_status text NOT NULL DEFAULT 'pending', notes text NOT NULL DEFAULT '', is_demo boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, UPDATE, DELETE ON public.bookings TO authenticated;
GRANT ALL ON public.bookings TO service_role;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read bookings" ON public.bookings FOR SELECT TO authenticated USING (agent_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin update bookings" ON public.bookings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin delete bookings" ON public.bookings FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role='admin') THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin');
  ELSE
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'agent');
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();