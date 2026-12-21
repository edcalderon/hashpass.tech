BEGIN;

UPDATE public.attending_artwork_shares
SET event_url = CASE
  WHEN event_slug IN ('cbweek', 'cbweek2026') THEN 'https://hashpass.tech/attending/cbweek'
  ELSE 'https://hashpass.tech/attending/' || event_slug
END
WHERE event_slug IN ('bsl', 'bsl2025', 'peru2026', 'chile2026', 'colombia2026', 'cbweek', 'cbweek2026');

ALTER TABLE public.attending_artwork_shares
  DROP CONSTRAINT IF EXISTS attending_artwork_shares_event_url_check;

ALTER TABLE public.attending_artwork_shares
  ADD CONSTRAINT attending_artwork_shares_event_url_check CHECK (
    (event_slug = 'community' AND event_url ~ '^https://hashpass\.club/attendings/?$')
    OR (
      event_slug IN ('bsl', 'bsl2025', 'peru2026', 'chile2026', 'colombia2026', 'cbweek', 'cbweek2026')
      AND event_url ~ (
        '^https://hashpass\.tech/attending/'
        || CASE WHEN event_slug IN ('cbweek', 'cbweek2026') THEN 'cbweek' ELSE event_slug END
        || '/?$'
      )
    )
    OR (
      event_slug NOT IN ('bsl', 'bsl2025', 'community', 'peru2026', 'chile2026', 'colombia2026', 'cbweek', 'cbweek2026')
      AND event_url ~ ('^https://' || event_slug || '\.hashpass\.tech/?$')
    )
  );

COMMIT;
