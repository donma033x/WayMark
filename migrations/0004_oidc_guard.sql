CREATE TABLE oidc_verified_origins (
  configuration_digest TEXT PRIMARY KEY NOT NULL,
  verified_at INTEGER NOT NULL
);
