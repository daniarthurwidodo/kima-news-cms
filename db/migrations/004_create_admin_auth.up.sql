CREATE TABLE admin_users (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,           -- stored lowercase; uniqueness enforced in service
  password_hash VARCHAR(255) NOT NULL,   -- scrypt: "salt:hash" hex
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ NULL DEFAULT NULL
);
CREATE INDEX idx_admin_users_email ON admin_users (email);

-- logical FK: admin_sessions.admin_user_id → admin_users.id (enforced in service layer)
CREATE TABLE admin_sessions (
  id BIGSERIAL PRIMARY KEY,
  token_hash CHAR(64) NOT NULL,          -- sha256 of cookie token; raw token never stored
  admin_user_id BIGINT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ NULL DEFAULT NULL  -- set on logout
);
CREATE INDEX idx_admin_sessions_token_hash ON admin_sessions (token_hash);
CREATE INDEX idx_admin_sessions_admin_user_id ON admin_sessions (admin_user_id);

-- One row per failed login. A successful login soft deletes its own row.
CREATE TABLE login_attempts (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ NULL DEFAULT NULL
);
CREATE INDEX idx_login_attempts_email_created_at ON login_attempts (email, created_at);
