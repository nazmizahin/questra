
-- Migration number: 0002
-- Questra marketplace tables

CREATE TABLE IF NOT EXISTS quests (
  id TEXT NOT NULL PRIMARY KEY,
  userId TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  payment REAL NOT NULL CHECK (payment >= 0),
  location TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'in_progress', 'completed', 'cancelled')),
  time TEXT NOT NULL,
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL,

  FOREIGN KEY (userId)
    REFERENCES "user" (id)
    ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS quests_userId_idx
ON quests (userId);

CREATE INDEX IF NOT EXISTS quests_status_idx
ON quests (status);

CREATE INDEX IF NOT EXISTS quests_createdAt_idx
ON quests (createdAt);


CREATE TABLE IF NOT EXISTS quest_applications (
  id TEXT NOT NULL PRIMARY KEY,
  questId TEXT NOT NULL,
  userId TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'rejected')),
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL,

  FOREIGN KEY (questId)
    REFERENCES quests (id)
    ON DELETE CASCADE,

  FOREIGN KEY (userId)
    REFERENCES "user" (id)
    ON DELETE CASCADE,

  UNIQUE (questId, userId)
);

CREATE INDEX IF NOT EXISTS quest_applications_questId_idx
ON quest_applications (questId);

CREATE INDEX IF NOT EXISTS quest_applications_userId_idx
ON quest_applications (userId);