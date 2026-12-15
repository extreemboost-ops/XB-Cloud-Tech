CREATE TABLE IF NOT EXISTS admin_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash char(64) NOT NULL UNIQUE,
  name varchar(120) NOT NULL,
  email varchar(254) NOT NULL,
  role text NOT NULL CHECK (role IN ('super_admin', 'admin', 'editor', 'marketing', 'viewer')),
  invited_by uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_invitations_email_idx ON admin_invitations(lower(email));
CREATE INDEX IF NOT EXISTS admin_invitations_expiry_idx
  ON admin_invitations(expires_at) WHERE accepted_at IS NULL AND revoked_at IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS admin_invitations_pending_email_idx
  ON admin_invitations(lower(email)) WHERE accepted_at IS NULL AND revoked_at IS NULL;
