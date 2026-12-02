/* ============================================================
   HIFZ — configuration (seul fichier à modifier avant la mise en ligne)
   ============================================================
   1. SUPABASE_URL et SUPABASE_ANON_KEY : les MÊMES valeurs que celles
      d'AKHAWAT (Supabase → Project Settings → API).
      La clé « anon » est publique par conception : la sécurité vient des
      règles RLS du fichier supabase/schema.sql (chacune ne voit que ses données).
      N'utilisez JAMAIS la clé « service_role » ici.
   2. ALLOW_SIGNUP : false = seuls les comptes existants (ceux d'AKHAWAT)
      peuvent se connecter. Mettez true pour autoriser la création de compte. */
window.HIFZ_CONFIG = {
  SUPABASE_URL: 'https://fmqhcurhvnqxisccgagk.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZtcWhjdXJodm5xeGlzY2NnYWdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwNTUxMDYsImV4cCI6MjExMTYzMTEwNn0.W7OvF1SYXWRHA5jIXw2waXTmC8tH4cGuAuXCHybTUkE',
  ALLOW_SIGNUP: false,

  // Ne pas modifier sauf besoin particulier
  TABLE: 'hifz_sourates',
  SUPABASE_JS: 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm',
  QURAN_URL: 'https://cdn.jsdelivr.net/npm/quran-json@3.1.2/dist/quran.json'
};
