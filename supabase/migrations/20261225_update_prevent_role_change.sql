-- Migration: Allow trusted project owner (SQL Editor) to bootstrap initial admin
-- Preserves all RLS policies and blocks non-admin API/frontend role changes.

create or replace function public.prevent_role_change()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role then
    if public.is_admin() then
      return new;
    end if;

    if auth.uid() is null and current_user in ('postgres', 'supabase_admin') then
      return new;
    end if;

    raise exception 'Only admins can change user roles.';
  end if;

  return new;
end;
$$;
