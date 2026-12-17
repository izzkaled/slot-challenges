-- Applied to Neon project slot-challenges (small-bread-46520273)
CREATE TABLE IF NOT EXISTS devices (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS challenges (
  id TEXT PRIMARY KEY,
  device_id TEXT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL,
  sentence TEXT NOT NULL,
  domain TEXT NOT NULL,
  system_type TEXT NOT NULL,
  tech TEXT NOT NULL,
  domain_index INT NOT NULL CHECK (domain_index >= 0 AND domain_index < 100),
  system_index INT NOT NULL CHECK (system_index >= 0 AND system_index < 100),
  tech_index INT NOT NULL CHECK (tech_index >= 0 AND tech_index < 100),
  level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  checklist BOOLEAN[] NOT NULL,
  saved BOOLEAN NOT NULL DEFAULT false,
  completed BOOLEAN NOT NULL DEFAULT false,
  timer_enabled BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS completed_tech (
  device_id TEXT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  tech_index INT NOT NULL CHECK (tech_index >= 0 AND tech_index < 100),
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (device_id, tech_index)
);

CREATE INDEX IF NOT EXISTS challenges_device_created_idx
  ON challenges (device_id, created_at DESC);
