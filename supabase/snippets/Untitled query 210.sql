DROP TABLE IF EXISTS contents;
DROP TYPE IF EXISTS content_status;

CREATE TYPE content_status AS ENUM ('DRAFT', 'REVIEW', 'PUBLISHED', 'ARCHIVED');

CREATE TYPE content_visibility AS ENUM ('PRIVATE', 'MEMBERS', 'UNLISTED_QR', 'PUBLIC');

-- 3. Créer la table contents
CREATE TABLE contents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    summary TEXT NOT NULL,
    body TEXT NOT NULL,
    status content_status NOT NULL DEFAULT 'DRAFT',
    visibility content_visibility NOT NULL DEFAULT 'PRIVATE',
    category TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);