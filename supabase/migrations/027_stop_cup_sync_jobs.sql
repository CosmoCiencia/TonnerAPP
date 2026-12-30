-- El Mundial 2026 terminó: se apagan las dos tareas automáticas que seguían pidiendo partidos
-- (una cada 15 minutos y otra cada 6 horas). No se borra ningún dato.

do $$
declare
  job_name text;
begin
  foreach job_name in array array['tonnercup-sync-standard', 'tonnercup-sync-upcoming'] loop
    if exists (select 1 from cron.job where jobname = job_name) then
      perform cron.unschedule(job_name);
    end if;
  end loop;
end;
$$;
