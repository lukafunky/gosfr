-- supabase/migrations/YYYYMMDDHHMMSS_create_event_rides_table.sql
CREATE TABLE public.event_rides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid REFERENCES public.events(id) ON DELETE CASCADE NOT NULL,
  driver_registration_id uuid REFERENCES public.drivers(id) ON DELETE CASCADE NOT NULL,
  origin text NOT NULL,
  available_seats integer NOT NULL DEFAULT 1,
  departure_time time without time zone NOT NULL,
  price_per_person numeric(10, 2) NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE public.event_rides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view event rides."
ON public.event_rides FOR SELECT
TO public
USING (true);

CREATE POLICY "Confirmed drivers can create ride offers for their events."
ON public.event_rides FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.drivers
    WHERE drivers.id = event_rides.driver_registration_id
      AND drivers.user_id = auth.uid()
      AND drivers.status = 'confirmed'
  )
);

CREATE POLICY "Drivers can update their own ride offers."
ON public.event_rides FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.drivers
    WHERE drivers.id = event_rides.driver_registration_id
      AND drivers.user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.drivers
    WHERE drivers.id = event_rides.driver_registration_id
      AND drivers.user_id = auth.uid()
  )
);

CREATE POLICY "Drivers can delete their own ride offers."
ON public.event_rides FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.drivers
    WHERE drivers.id = event_rides.driver_registration_id
      AND drivers.user_id = auth.uid()
  )
);