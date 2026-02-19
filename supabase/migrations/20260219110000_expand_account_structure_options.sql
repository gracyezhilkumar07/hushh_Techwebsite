-- Expand onboarding account structure options for Step 5.
-- Keep legacy "other" for backward compatibility with existing rows.

DO $$
DECLARE
  existing_constraint_name text;
BEGIN
  FOR existing_constraint_name IN
    SELECT c.conname
    FROM pg_constraint c
    INNER JOIN pg_class t
      ON c.conrelid = t.oid
    INNER JOIN pg_namespace n
      ON t.relnamespace = n.oid
    WHERE n.nspname = 'public'
      AND t.relname = 'onboarding_data'
      AND c.contype = 'c'
      AND pg_get_constraintdef(c.oid) ILIKE '%account_structure%'
  LOOP
    EXECUTE format(
      'ALTER TABLE public.onboarding_data DROP CONSTRAINT IF EXISTS %I',
      existing_constraint_name
    );
  END LOOP;
END $$;

ALTER TABLE public.onboarding_data
ADD CONSTRAINT onboarding_data_account_structure_check
CHECK (
  account_structure IS NULL
  OR account_structure = ANY (ARRAY['individual', 'joint', 'retirement', 'trust', 'other'])
);
