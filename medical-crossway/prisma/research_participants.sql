-- Accepted participants for Research Labs studies.
-- Run after prisma/research_studies.sql and Better Auth's user table exist.
CREATE TABLE IF NOT EXISTS public.research_study_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  research_study_id UUID NOT NULL
    REFERENCES public.research_studies(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL
    REFERENCES public."user"(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'rejected', 'completed')),
  role TEXT,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (research_study_id, user_id),
  CHECK ((status = 'accepted' AND accepted_at IS NOT NULL) OR status <> 'accepted')
);

CREATE INDEX IF NOT EXISTS research_study_participants_user_status_idx
  ON public.research_study_participants (user_id, status, accepted_at DESC);

CREATE INDEX IF NOT EXISTS research_study_participants_study_status_idx
  ON public.research_study_participants (research_study_id, status);
