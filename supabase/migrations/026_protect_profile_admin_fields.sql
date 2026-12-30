-- El rol, el tipo de cuenta y el estado de un perfil solo los cambia Tonner Manager.
--
-- La migración 025 dio permiso de escribir esas columnas a todo usuario con sesión, porque el Manager
-- las necesita. Con eso, una persona bloqueada podía quitarse el bloqueo a sí misma, y cualquiera podía
-- ponerse como distribuidor. Este guardia deja pasar solo a los administradores y al servidor.

create or replace function public.protect_profile_admin_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.is_tonner_manager() then
    return new;
  end if;

  new.role = old.role;
  new.status = old.status;
  new.cup_user_type = old.cup_user_type;
  return new;
end;
$$;

revoke all on function public.protect_profile_admin_fields() from public, anon, authenticated;

drop trigger if exists protect_profile_admin_fields on public.profiles;
create trigger protect_profile_admin_fields
before update on public.profiles
for each row execute function public.protect_profile_admin_fields();

-- Con el guardia puesto, cada quien puede corregir su nombre aunque ya no sea cliente normal.
-- Antes, a un distribuidor la base le rechazaba el cambio.
drop policy if exists "users can update own safe profile fields" on public.profiles;
create policy "users can update own safe profile fields"
on public.profiles
for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());
