-- Allow any authenticated Hashpass account to start an event draft in the
-- hashpass.club panel. The owner grant and draft insert are atomic; callers
-- cannot insert into events or grant themselves access to an existing event.

BEGIN;

CREATE OR REPLACE FUNCTION public.create_self_service_event(
  p_name text,
  p_slug text,
  p_timezone text,
  p_starts_local timestamp without time zone DEFAULT NULL,
  p_ends_local timestamp without time zone DEFAULT NULL,
  p_venue_name text DEFAULT NULL,
  p_city text DEFAULT NULL,
  p_country text DEFAULT NULL,
  p_description text DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_name text := regexp_replace(trim(COALESCE(p_name, '')), '[[:cntrl:]]', ' ', 'g');
  v_slug text := lower(trim(COALESCE(p_slug, '')));
  v_timezone text := trim(COALESCE(p_timezone, ''));
  v_venue_name text := nullif(regexp_replace(trim(COALESCE(p_venue_name, '')), '[[:cntrl:]]', ' ', 'g'), '');
  v_city text := nullif(regexp_replace(trim(COALESCE(p_city, '')), '[[:cntrl:]]', ' ', 'g'), '');
  v_country text := nullif(regexp_replace(trim(COALESCE(p_country, '')), '[[:cntrl:]]', ' ', 'g'), '');
  v_description text := nullif(trim(COALESCE(p_description, '')), '');
  v_event_id text;
  v_starts_at timestamptz;
  v_ends_at timestamptz;
  v_created_at timestamptz;
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  IF char_length(v_name) < 3 OR char_length(v_name) > 160 THEN
    RAISE EXCEPTION 'Event name must be between 3 and 160 characters' USING ERRCODE = '22023';
  END IF;

  IF char_length(v_slug) < 3 OR char_length(v_slug) > 80
     OR v_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' THEN
    RAISE EXCEPTION 'Event slug is invalid' USING ERRCODE = '22023';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_timezone_names AS zones WHERE zones.name = v_timezone
  ) THEN
    RAISE EXCEPTION 'Event timezone is invalid' USING ERRCODE = '22023';
  END IF;

  IF p_ends_local IS NOT NULL AND p_starts_local IS NULL THEN
    RAISE EXCEPTION 'An end time requires a start time' USING ERRCODE = '22023';
  END IF;

  IF p_starts_local IS NOT NULL THEN
    v_starts_at := p_starts_local AT TIME ZONE v_timezone;
  END IF;
  IF p_ends_local IS NOT NULL THEN
    v_ends_at := p_ends_local AT TIME ZONE v_timezone;
  END IF;
  IF v_ends_at IS NOT NULL AND v_starts_at IS NOT NULL AND v_ends_at < v_starts_at THEN
    RAISE EXCEPTION 'Event end time must be after its start time' USING ERRCODE = '22023';
  END IF;

  IF v_venue_name IS NOT NULL AND char_length(v_venue_name) > 200 THEN
    RAISE EXCEPTION 'Venue name is too long' USING ERRCODE = '22023';
  END IF;
  IF v_city IS NOT NULL AND char_length(v_city) > 120 THEN
    RAISE EXCEPTION 'City is too long' USING ERRCODE = '22023';
  END IF;
  IF v_country IS NOT NULL AND char_length(v_country) > 100 THEN
    RAISE EXCEPTION 'Country is too long' USING ERRCODE = '22023';
  END IF;
  IF v_description IS NOT NULL AND char_length(v_description) > 5000 THEN
    RAISE EXCEPTION 'Event description is too long' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.events (
    id, name, slug, status, starts_at, ends_at, timezone,
    venue_name, city, country, description, created_by
  ) VALUES (
    pg_catalog.gen_random_uuid()::text, v_name, v_slug, 'draft', v_starts_at, v_ends_at, v_timezone,
    v_venue_name, v_city, v_country, v_description, v_actor
  )
  RETURNING id, created_at INTO v_event_id, v_created_at;

  INSERT INTO public.event_roles (event_id, user_id, role, granted_by)
  VALUES (v_event_id, v_actor, 'event_admin'::public.event_role, v_actor);

  INSERT INTO public.admin_action_log (actor_user_id, event_id, action, target_type, target_id, metadata)
  VALUES (
    v_actor,
    v_event_id,
    'event.create_draft',
    'event',
    v_event_id,
    jsonb_build_object('slug', v_slug)
  );

  RETURN jsonb_build_object(
    'id', v_event_id,
    'name', v_name,
    'slug', v_slug,
    'status', 'draft',
    'starts_at', v_starts_at,
    'ends_at', v_ends_at,
    'timezone', v_timezone,
    'venue_name', v_venue_name,
    'city', v_city,
    'country', v_country,
    'description', v_description,
    'created_at', v_created_at
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_self_service_event(
  text, text, text, timestamp without time zone, timestamp without time zone,
  text, text, text, text
) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_self_service_event(
  text, text, text, timestamp without time zone, timestamp without time zone,
  text, text, text, text
) TO authenticated;

CREATE OR REPLACE FUNCTION public.update_self_service_event_draft(
  p_event_id text,
  p_name text,
  p_slug text,
  p_timezone text,
  p_starts_local timestamp without time zone DEFAULT NULL,
  p_ends_local timestamp without time zone DEFAULT NULL,
  p_venue_name text DEFAULT NULL,
  p_city text DEFAULT NULL,
  p_country text DEFAULT NULL,
  p_description text DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_name text := regexp_replace(trim(COALESCE(p_name, '')), '[[:cntrl:]]', ' ', 'g');
  v_slug text := lower(trim(COALESCE(p_slug, '')));
  v_timezone text := trim(COALESCE(p_timezone, ''));
  v_venue_name text := nullif(regexp_replace(trim(COALESCE(p_venue_name, '')), '[[:cntrl:]]', ' ', 'g'), '');
  v_city text := nullif(regexp_replace(trim(COALESCE(p_city, '')), '[[:cntrl:]]', ' ', 'g'), '');
  v_country text := nullif(regexp_replace(trim(COALESCE(p_country, '')), '[[:cntrl:]]', ' ', 'g'), '');
  v_description text := nullif(trim(COALESCE(p_description, '')), '');
  v_starts_at timestamptz;
  v_ends_at timestamptz;
  v_event public.events%ROWTYPE;
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;
  IF char_length(v_name) < 3 OR char_length(v_name) > 160 THEN
    RAISE EXCEPTION 'Event name must be between 3 and 160 characters' USING ERRCODE = '22023';
  END IF;
  IF char_length(v_slug) < 3 OR char_length(v_slug) > 80
     OR v_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' THEN
    RAISE EXCEPTION 'Event slug is invalid' USING ERRCODE = '22023';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_timezone_names AS zones WHERE zones.name = v_timezone
  ) THEN
    RAISE EXCEPTION 'Event timezone is invalid' USING ERRCODE = '22023';
  END IF;
  IF p_ends_local IS NOT NULL AND p_starts_local IS NULL THEN
    RAISE EXCEPTION 'An end time requires a start time' USING ERRCODE = '22023';
  END IF;
  IF p_starts_local IS NOT NULL THEN
    v_starts_at := p_starts_local AT TIME ZONE v_timezone;
  END IF;
  IF p_ends_local IS NOT NULL THEN
    v_ends_at := p_ends_local AT TIME ZONE v_timezone;
  END IF;
  IF v_ends_at IS NOT NULL AND v_starts_at IS NOT NULL AND v_ends_at < v_starts_at THEN
    RAISE EXCEPTION 'Event end time must be after its start time' USING ERRCODE = '22023';
  END IF;
  IF v_venue_name IS NOT NULL AND char_length(v_venue_name) > 200 THEN
    RAISE EXCEPTION 'Venue name is too long' USING ERRCODE = '22023';
  END IF;
  IF v_city IS NOT NULL AND char_length(v_city) > 120 THEN
    RAISE EXCEPTION 'City is too long' USING ERRCODE = '22023';
  END IF;
  IF v_country IS NOT NULL AND char_length(v_country) > 100 THEN
    RAISE EXCEPTION 'Country is too long' USING ERRCODE = '22023';
  END IF;
  IF v_description IS NOT NULL AND char_length(v_description) > 5000 THEN
    RAISE EXCEPTION 'Event description is too long' USING ERRCODE = '22023';
  END IF;

  UPDATE public.events AS event
  SET name = v_name,
      slug = v_slug,
      starts_at = v_starts_at,
      ends_at = v_ends_at,
      timezone = v_timezone,
      venue_name = v_venue_name,
      city = v_city,
      country = v_country,
      description = v_description,
      updated_at = now()
  WHERE event.id = p_event_id
    AND event.created_by = v_actor
    AND event.status = 'draft'
    AND public.has_event_admin_access(v_actor, event.id, false)
  RETURNING event.* INTO v_event;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Draft event not found or access denied' USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.admin_action_log (actor_user_id, event_id, action, target_type, target_id, metadata)
  VALUES (v_actor, v_event.id, 'event.update_draft', 'event', v_event.id, jsonb_build_object('slug', v_slug));

  RETURN jsonb_build_object(
    'id', v_event.id,
    'name', v_event.name,
    'slug', v_event.slug,
    'status', v_event.status,
    'starts_at', v_event.starts_at,
    'ends_at', v_event.ends_at,
    'timezone', v_event.timezone,
    'venue_name', v_event.venue_name,
    'city', v_event.city,
    'country', v_event.country,
    'description', v_event.description,
    'created_at', v_event.created_at
  );
END;
$$;

REVOKE ALL ON FUNCTION public.update_self_service_event_draft(
  text, text, text, text, timestamp without time zone, timestamp without time zone,
  text, text, text, text
) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_self_service_event_draft(
  text, text, text, text, timestamp without time zone, timestamp without time zone,
  text, text, text, text
) TO authenticated;

CREATE OR REPLACE FUNCTION public.publish_self_service_event(p_event_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_event public.events%ROWTYPE;
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_event
  FROM public.events AS event
  WHERE event.id = p_event_id
    AND event.created_by = v_actor
    AND event.status = 'draft'
  FOR UPDATE;

  IF NOT FOUND OR NOT public.has_event_admin_access(v_actor, p_event_id, false) THEN
    RAISE EXCEPTION 'Draft event not found or access denied' USING ERRCODE = '42501';
  END IF;
  IF v_event.starts_at IS NULL OR v_event.description IS NULL OR char_length(trim(v_event.description)) < 20 THEN
    RAISE EXCEPTION 'Add a start date and a description of at least 20 characters before publishing' USING ERRCODE = '22023';
  END IF;

  UPDATE public.events
  SET status = 'published', updated_at = now()
  WHERE id = v_event.id
  RETURNING * INTO v_event;

  INSERT INTO public.admin_action_log (actor_user_id, event_id, action, target_type, target_id, metadata)
  VALUES (v_actor, v_event.id, 'event.publish', 'event', v_event.id, jsonb_build_object('slug', v_event.slug));

  RETURN jsonb_build_object(
    'id', v_event.id,
    'name', v_event.name,
    'slug', v_event.slug,
    'status', v_event.status,
    'starts_at', v_event.starts_at,
    'ends_at', v_event.ends_at,
    'timezone', v_event.timezone,
    'venue_name', v_event.venue_name,
    'city', v_event.city,
    'country', v_event.country,
    'description', v_event.description,
    'created_at', v_event.created_at
  );
END;
$$;

REVOKE ALL ON FUNCTION public.publish_self_service_event(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.publish_self_service_event(text) TO authenticated;

GRANT SELECT ON public.events TO anon, authenticated;
GRANT SELECT ON public.event_roles TO authenticated;

DROP POLICY IF EXISTS events_event_admin_read ON public.events;
CREATE POLICY events_event_admin_read ON public.events
  FOR SELECT TO authenticated
  USING (public.has_event_admin_access(auth.uid(), id, false));

COMMIT;
