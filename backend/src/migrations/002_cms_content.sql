-- Phase 1 CMS content architecture. JSON payloads hold validated content fields only;
-- front-end component names remain code-owned and are not executable CMS input.

ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS consented_at timestamptz,
  ADD COLUMN IF NOT EXISTS consent_version varchar(80);

CREATE TABLE IF NOT EXISTS admin_password_reset_tokens (
  token_hash char(64) PRIMARY KEY,
  admin_user_id uuid NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_password_reset_expiry_idx
  ON admin_password_reset_tokens(expires_at) WHERE consumed_at IS NULL;

CREATE TABLE IF NOT EXISTS content_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug varchar(160) NOT NULL UNIQUE,
  route varchar(500) NOT NULL UNIQUE,
  title varchar(240) NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  draft_content jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(draft_content) = 'object'),
  published_content jsonb CHECK (published_content IS NULL OR jsonb_typeof(published_content) = 'object'),
  version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  published_at timestamptz,
  updated_by uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status <> 'published' OR published_content IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS content_pages_status_updated_idx ON content_pages(status, updated_at DESC);

CREATE TABLE IF NOT EXISTS content_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug varchar(160) NOT NULL UNIQUE,
  name varchar(240) NOT NULL,
  category varchar(160),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  draft_content jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(draft_content) = 'object'),
  published_content jsonb CHECK (published_content IS NULL OR jsonb_typeof(published_content) = 'object'),
  version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  published_at timestamptz,
  updated_by uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status <> 'published' OR published_content IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS content_products_status_updated_idx ON content_products(status, updated_at DESC);

CREATE TABLE IF NOT EXISTS campaign_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug varchar(160) NOT NULL UNIQUE,
  name varchar(240) NOT NULL,
  route varchar(500) NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  draft_content jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(draft_content) = 'object'),
  published_content jsonb CHECK (published_content IS NULL OR jsonb_typeof(published_content) = 'object'),
  version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  published_at timestamptz,
  updated_by uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status <> 'published' OR published_content IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS campaign_pages_status_updated_idx ON campaign_pages(status, updated_at DESC);

CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug varchar(180) NOT NULL UNIQUE,
  title varchar(300) NOT NULL,
  excerpt text,
  category varchar(160),
  author_admin_user_id uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  draft_content jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(draft_content) = 'object'),
  published_content jsonb CHECK (published_content IS NULL OR jsonb_typeof(published_content) = 'object'),
  version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  published_at timestamptz,
  updated_by uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status <> 'published' OR published_content IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS blog_posts_status_published_idx ON blog_posts(status, published_at DESC);

CREATE TABLE IF NOT EXISTS site_settings (
  setting_key varchar(160) PRIMARY KEY,
  draft_value jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(draft_value) = 'object'),
  published_value jsonb CHECK (published_value IS NULL OR jsonb_typeof(published_value) = 'object'),
  version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  updated_by uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS site_navigation (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot varchar(40) NOT NULL UNIQUE CHECK (slot IN ('header', 'footer')),
  draft_content jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(draft_content) = 'object'),
  published_content jsonb CHECK (published_content IS NULL OR jsonb_typeof(published_content) = 'object'),
  version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  updated_by uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider varchar(40) NOT NULL DEFAULT 'cloudinary' CHECK (provider = 'cloudinary'),
  public_id varchar(500) NOT NULL UNIQUE,
  secure_url text NOT NULL,
  resource_type varchar(40) NOT NULL DEFAULT 'image',
  format varchar(40),
  width integer CHECK (width IS NULL OR width > 0),
  height integer CHECK (height IS NULL OR height > 0),
  bytes bigint CHECK (bytes IS NULL OR bytes >= 0),
  alt_text varchar(500) NOT NULL DEFAULT '',
  folder varchar(300) NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(metadata) = 'object'),
  uploaded_by uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS media_assets_created_idx ON media_assets(created_at DESC);

CREATE TABLE IF NOT EXISTS form_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  form_key varchar(120) NOT NULL UNIQUE,
  title varchar(240) NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  form_schema jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(form_schema) = 'object'),
  updated_by uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS content_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type varchar(40) NOT NULL CHECK (entity_type IN ('page', 'product', 'campaign', 'blog_post', 'site_setting', 'navigation')),
  entity_id uuid NOT NULL,
  version_number integer NOT NULL CHECK (version_number > 0),
  change_summary varchar(500) NOT NULL DEFAULT '',
  snapshot jsonb NOT NULL CHECK (jsonb_typeof(snapshot) = 'object'),
  created_by uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(entity_type, entity_id, version_number)
);
CREATE INDEX IF NOT EXISTS content_versions_entity_idx ON content_versions(entity_type, entity_id, version_number DESC);
CREATE INDEX IF NOT EXISTS content_versions_created_idx ON content_versions(created_at DESC);

ALTER TABLE activity_logs
  ADD COLUMN IF NOT EXISTS details jsonb NOT NULL DEFAULT '{}'::jsonb;
CREATE INDEX IF NOT EXISTS lead_events_lead_created_idx ON lead_events(lead_id, created_at DESC);
