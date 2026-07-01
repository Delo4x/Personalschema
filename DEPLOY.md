# PersonalSchema — Driftsättning (Deploy)

## Gratis deploy: Vercel + Supabase

Allt du behöver är gratis. Ingen kreditkort krävs för free tier.

---

## Steg 1 — Supabase (databas)

1. Gå till **https://supabase.com** och klicka **Start your project**
2. Logga in med GitHub
3. Klicka **New project**, välj ett namn t.ex. `personalschema`
4. Välj region: **eu-central-1 (Frankfurt)** — närmast Sverige
5. Välj ett lösenord och klicka **Create new project** (vänta ~2 min)

### Kör SQL-schemat

6. Klicka på **SQL Editor** i vänstermenyn
7. Öppna filen `supabase/schema.sql` från projektet
8. Klistra in hela innehållet i editorn och klicka **Run**

### Skapa ditt admin-konto

9. Klicka på **Authentication** → **Users** → **Add user**
10. Fyll i din email och ett lösenord, klicka **Create User**
11. Kopiera UUID:t från listan (ser ut som: `abc123de-...`)
12. Gå till **SQL Editor** och kör:

```sql
INSERT INTO public.profiles (id, username, full_name, email, work_role, is_admin)
VALUES (
  'KLISTRA-IN-DIN-UUID',
  'admin',
  'Ditt Namn',
  'din@email.com',
  'servitor',
  true
);
```

### Hämta dina nycklar

13. Gå till **Settings** → **API**
14. Kopiera:
    - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
    - **anon / public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
    - **service_role** → `SUPABASE_SERVICE_ROLE_KEY` ⚠️ Håll denna hemlig!

---

## Steg 2 — GitHub (kod)

1. Gå till **https://github.com** och skapa ett nytt **privat** repo
2. Kör i terminalen (i projektmappen):

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/DITT-NAMN/personalschema.git
git push -u origin main
```

---

## Steg 3 — Vercel (hosting)

1. Gå till **https://vercel.com** och logga in med GitHub
2. Klicka **New Project** → välj ditt `personalschema` repo → **Import**
3. Under **Environment Variables**, lägg till:

| Namn | Värde |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | din Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | din anon nyckel |
| `SUPABASE_SERVICE_ROLE_KEY` | din service_role nyckel |

4. Klicka **Deploy** — klart på ~2 minuter!

Din hemsida får en URL som: `https://personalschema.vercel.app`

---

## Egna domäner (valfritt, gratis)

Du kan koppla en gratis `.vercel.app` subdomain ELLER köpa en egen domän
via t.ex. Namecheap (~10 kr/år) och koppla den i Vercel Settings.

---

## Vanliga fel

**"Invalid login credentials"** → Kontrollera att profilen finns i `profiles`-tabellen med rätt UUID.

**Blank page / 500** → Kontrollera att alla 3 miljövariabler är satta i Vercel.

**"permission denied for table profiles"** → Kör SQL-schemat igen, RLS-policies saknades.
