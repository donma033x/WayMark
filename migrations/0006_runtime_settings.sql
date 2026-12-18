CREATE TABLE runtime_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision INTEGER NOT NULL DEFAULT 0,
  oidc_generation INTEGER NOT NULL DEFAULT 0,
  overrides TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(overrides) AND json_type(overrides) = 'object')
);
INSERT INTO runtime_settings (id) VALUES (1);

CREATE TRIGGER clear_oidc_verification_after_settings_change
AFTER UPDATE OF oidc_generation ON runtime_settings
WHEN OLD.oidc_generation <> NEW.oidc_generation
BEGIN
  DELETE FROM oidc_verified_origins;
  DELETE FROM oidc_transactions;
END;
