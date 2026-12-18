CREATE TABLE login_rate_limits (
  bucket TEXT NOT NULL,
  window INTEGER NOT NULL,
  hits INTEGER NOT NULL,
  PRIMARY KEY (bucket, window)
);
CREATE INDEX login_rate_expiry ON login_rate_limits(window);
