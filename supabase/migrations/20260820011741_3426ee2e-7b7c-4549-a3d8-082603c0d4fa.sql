DELETE FROM public.vehicles v WHERE NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v.user_id);

ALTER TABLE public.vehicles
  ADD CONSTRAINT vehicles_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;