PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS series (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  project_type TEXT NOT NULL CHECK (project_type IN ('anime_continuation','manga_manwha')),
  description TEXT NOT NULL DEFAULT '',
  source_status TEXT NOT NULL CHECK (source_status IN ('licensed','permission_pending','original','commentary_only')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS story_arcs (
  id TEXT PRIMARY KEY,
  series_id TEXT NOT NULL REFERENCES series(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  sequence_no INTEGER NOT NULL,
  synopsis TEXT NOT NULL DEFAULT '',
  UNIQUE(series_id, sequence_no)
);

CREATE TABLE IF NOT EXISTS episodes (
  id TEXT PRIMARY KEY,
  series_id TEXT NOT NULL REFERENCES series(id) ON DELETE CASCADE,
  arc_id TEXT REFERENCES story_arcs(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  source_range TEXT NOT NULL DEFAULT '',
  target_minutes INTEGER NOT NULL DEFAULT 17 CHECK (target_minutes BETWEEN 5 AND 60),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','needs_review','approved','rejected')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS scenes (
  id TEXT PRIMARY KEY,
  episode_id TEXT NOT NULL REFERENCES episodes(id) ON DELETE CASCADE,
  sequence_no INTEGER NOT NULL,
  heading TEXT NOT NULL,
  narration_en TEXT NOT NULL DEFAULT '',
  narration_hi TEXT NOT NULL DEFAULT '',
  visual_plan TEXT NOT NULL DEFAULT '',
  source_note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','needs_review','approved','rejected')),
  UNIQUE(episode_id, sequence_no)
);

CREATE TABLE IF NOT EXISTS source_references (
  id TEXT PRIMARY KEY,
  series_id TEXT NOT NULL REFERENCES series(id) ON DELETE CASCADE,
  episode_id TEXT REFERENCES episodes(id) ON DELETE CASCADE,
  reference_type TEXT NOT NULL CHECK (reference_type IN ('official_page','licensed_file','interview','review','other')),
  title TEXT NOT NULL,
  locator TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  checked_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY,
  series_id TEXT REFERENCES series(id) ON DELETE SET NULL,
  episode_id TEXT REFERENCES episodes(id) ON DELETE SET NULL,
  scene_id TEXT REFERENCES scenes(id) ON DELETE SET NULL,
  asset_type TEXT NOT NULL CHECK (asset_type IN ('image','audio','font','music','sfx','video','graphic')),
  storage_key TEXT NOT NULL,
  creator TEXT NOT NULL DEFAULT '',
  source_url TEXT NOT NULL DEFAULT '',
  rights_basis TEXT NOT NULL CHECK (rights_basis IN ('original','licensed','permission','public_domain','commentary_reference','pending','unknown')),
  commercial_use INTEGER NOT NULL DEFAULT 0 CHECK (commercial_use IN (0,1)),
  evidence_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS approvals (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('episode','scene','asset')),
  entity_id TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('approved','rejected','needs_changes')),
  reviewer TEXT NOT NULL DEFAULT 'local-user',
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_episodes_series ON episodes(series_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_scenes_episode ON scenes(episode_id, sequence_no);
CREATE INDEX IF NOT EXISTS idx_assets_episode ON assets(episode_id);
CREATE INDEX IF NOT EXISTS idx_sources_series ON source_references(series_id);
