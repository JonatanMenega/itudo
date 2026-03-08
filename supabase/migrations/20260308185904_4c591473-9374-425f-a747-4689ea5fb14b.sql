
-- Enable pg_net if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Function to auto-generate Facebook post on new content
CREATE OR REPLACE FUNCTION public.trigger_auto_generate_post()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $$
DECLARE
  _source_type text;
  _supabase_url text := current_setting('app.settings.supabase_url', true);
  _anon_key text := current_setting('app.settings.supabase_anon_key', true);
BEGIN
  -- Determine source type from table name
  IF TG_TABLE_NAME = 'listings' THEN
    _source_type := 'listing';
  ELSIF TG_TABLE_NAME = 'vehicles' THEN
    _source_type := 'vehicle';
  ELSIF TG_TABLE_NAME = 'job_listings' THEN
    _source_type := 'job';
  ELSIF TG_TABLE_NAME = 'job_candidates' THEN
    _source_type := 'candidate';
  END IF;

  -- Call edge function via pg_net
  PERFORM extensions.http_post(
    url := concat('https://ydafaawlriqthflbgkrh.supabase.co/functions/v1/auto-generate-post'),
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', concat('Bearer ', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlkYWZhYXdscmlxdGhmbGJna3JoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAyOTY5MjYsImV4cCI6MjA4NTg3MjkyNn0.tB9SooGDzE3ZcbYGyPPMeiznHkzJ7pR_g3tXoaGz5lI')
    ),
    body := jsonb_build_object('sourceType', _source_type, 'sourceId', NEW.id::text)
  );

  RETURN NEW;
END;
$$;

-- Attach triggers
CREATE TRIGGER auto_generate_post_listing
  AFTER INSERT ON public.listings
  FOR EACH ROW EXECUTE FUNCTION public.trigger_auto_generate_post();

CREATE TRIGGER auto_generate_post_vehicle
  AFTER INSERT ON public.vehicles
  FOR EACH ROW EXECUTE FUNCTION public.trigger_auto_generate_post();

CREATE TRIGGER auto_generate_post_job
  AFTER INSERT ON public.job_listings
  FOR EACH ROW EXECUTE FUNCTION public.trigger_auto_generate_post();

CREATE TRIGGER auto_generate_post_candidate
  AFTER INSERT ON public.job_candidates
  FOR EACH ROW EXECUTE FUNCTION public.trigger_auto_generate_post();
