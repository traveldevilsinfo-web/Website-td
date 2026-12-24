-- Row-level security on every table that still lacks it (the ops ones: staff, payroll, vendors, expenses…).
-- No policies on purpose: Supabase's public API then returns nothing. The site connects as the tables' owner, which RLS doesn't restrict.
DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT oid::regclass AS tbl FROM pg_class WHERE relnamespace = 'public'::regnamespace AND relkind IN ('r', 'p') AND NOT relrowsecurity LOOP
    EXECUTE format('ALTER TABLE %s ENABLE ROW LEVEL SECURITY', r.tbl);
  END LOOP;
END $$;
