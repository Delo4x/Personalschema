-- ============================================================
-- PersonalSchema — Supabase SQL-schema
-- Kör detta i Supabase SQL Editor: https://app.supabase.com
-- ============================================================

-- 1. Profiltabell (kopplar till Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username    TEXT UNIQUE NOT NULL,
  full_name   TEXT NOT NULL,
  email       TEXT NOT NULL,
  work_role   TEXT NOT NULL DEFAULT 'servitor'
                CHECK (work_role IN ('kokket', 'disken', 'servitor')),
  is_admin    BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Skifttabell
CREATE TABLE IF NOT EXISTS public.shifts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date        DATE NOT NULL,
  start_time  TIME NOT NULL,
  end_time    TIME NOT NULL,
  work_role   TEXT NOT NULL
                CHECK (work_role IN ('kokket', 'disken', 'servitor')),
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT end_after_start CHECK (end_time > start_time)
);

-- Index för snabba queries
CREATE INDEX IF NOT EXISTS shifts_user_id_idx ON public.shifts(user_id);
CREATE INDEX IF NOT EXISTS shifts_date_idx ON public.shifts(date);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shifts ENABLE ROW LEVEL SECURITY;

-- Profiles: admin kan se alla, övriga bara sin egen
CREATE POLICY "profiles_select" ON public.profiles
  FOR SELECT USING (
    auth.uid() = id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_admin = true
    )
  );

CREATE POLICY "profiles_insert_admin" ON public.profiles
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_admin = true
    )
  );

CREATE POLICY "profiles_update_admin" ON public.profiles
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_admin = true
    )
  );

CREATE POLICY "profiles_delete_admin" ON public.profiles
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_admin = true
    )
  );

-- Shifts: admin kan allt, personal bara se sina egna
CREATE POLICY "shifts_select" ON public.shifts
  FOR SELECT USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_admin = true
    )
  );

CREATE POLICY "shifts_insert_admin" ON public.shifts
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_admin = true
    )
  );

CREATE POLICY "shifts_update_admin" ON public.shifts
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_admin = true
    )
  );

CREATE POLICY "shifts_delete_admin" ON public.shifts
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_admin = true
    )
  );

-- ============================================================
-- Service role bypass (för admin-API-anrop)
-- ============================================================

-- Tillåt service_role att kringgå RLS
CREATE POLICY "service_role_bypass_profiles" ON public.profiles
  FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "service_role_bypass_shifts" ON public.shifts
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- ============================================================
-- STEG: Skapa din admin-användare manuellt
-- Ersätt värdena nedan och kör i SQL Editor
-- ============================================================

-- OBS: Skapa FÖRST användaren i Supabase Authentication > Users
-- (eller via Dashboard), kopiera sedan deras UUID och kör:
--
-- INSERT INTO public.profiles (id, username, full_name, email, work_role, is_admin)
-- VALUES (
--   'KLISTRA-IN-DIN-UUID-HÄR',
--   'admin',
--   'Ditt Namn',
--   'din@email.com',
--   'servitor',
--   true
-- );
