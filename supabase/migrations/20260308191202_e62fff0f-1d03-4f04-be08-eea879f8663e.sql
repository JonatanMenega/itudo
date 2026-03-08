
CREATE OR REPLACE FUNCTION public.trigger_auto_generate_post()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'net', 'extensions'
AS $function$
DECLARE
  _source_type text;
BEGIN
  IF TG_TABLE_NAME = 'listings' THEN
    _source_type := 'listing';
  ELSIF TG_TABLE_NAME = 'vehicles' THEN
    _source_type := 'vehicle';
  ELSIF TG_TABLE_NAME = 'job_listings' THEN
    _source_type := 'job';
  ELSIF TG_TABLE_NAME = 'job_candidates' THEN
    _source_type := 'candidate';
  END IF;

  PERFORM net.http_post(
    url := 'https://ydafaawlriqthflbgkrh.supabase.co/functions/v1/auto-generate-post',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlkYWZhYXdscmlxdGhmbGJna3JoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAyOTY5MjYsImV4cCI6MjA4NTg3MjkyNn0.tB9SooGDzE3ZcbYGyPPMeiznHkzJ7pR_g3tXoaGz5lI'
    ),
    body := jsonb_build_object('sourceType', _source_type, 'sourceId', NEW.id::text)
  );

  RETURN NEW;
END;
$function$;
