CREATE OR REPLACE FUNCTION public.is_museum_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT COALESCE(
    auth.jwt() -> 'app_metadata' ->> 'role' = 'admin',
    FALSE
  );
$$;

REVOKE ALL ON FUNCTION public.is_museum_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_museum_admin() TO authenticated;
