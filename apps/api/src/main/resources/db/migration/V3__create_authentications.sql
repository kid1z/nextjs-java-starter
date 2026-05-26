CREATE TABLE authentications (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  access_token_hash VARCHAR(88) NOT NULL UNIQUE,
  refresh_token_hash VARCHAR(88) NOT NULL UNIQUE,
  access_token_expires_at TIMESTAMPTZ NOT NULL,
  refresh_token_expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_authentications_user_id ON authentications(user_id);
CREATE INDEX idx_authentications_access_token_hash ON authentications(access_token_hash);
CREATE INDEX idx_authentications_refresh_token_hash ON authentications(refresh_token_hash);
