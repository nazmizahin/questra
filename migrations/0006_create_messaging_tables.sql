-- Migration number: 0006
-- Create Questra messaging tables

CREATE TABLE IF NOT EXISTS conversations (
  id TEXT NOT NULL PRIMARY KEY,
  questId TEXT NOT NULL UNIQUE,
  posterId TEXT NOT NULL,
  applicantId TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'cancelled', 'completed')),
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL,

  FOREIGN KEY (questId)
    REFERENCES quests (id)
    ON DELETE CASCADE,

  FOREIGN KEY (posterId)
    REFERENCES "user" (id)
    ON DELETE CASCADE,

  FOREIGN KEY (applicantId)
    REFERENCES "user" (id)
    ON DELETE CASCADE,

  CHECK (posterId != applicantId)
);

CREATE INDEX IF NOT EXISTS conversations_posterId_updatedAt_idx
ON conversations (posterId, updatedAt);

CREATE INDEX IF NOT EXISTS conversations_applicantId_updatedAt_idx
ON conversations (applicantId, updatedAt);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT NOT NULL PRIMARY KEY,
  conversationId TEXT NOT NULL,
  senderId TEXT NOT NULL,
  body TEXT NOT NULL
    CHECK (length(body) BETWEEN 1 AND 2000),
  createdAt INTEGER NOT NULL,
  readAt INTEGER,

  FOREIGN KEY (conversationId)
    REFERENCES conversations (id)
    ON DELETE CASCADE,

  FOREIGN KEY (senderId)
    REFERENCES "user" (id)
    ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS messages_conversationId_createdAt_idx
ON messages (conversationId, createdAt);

CREATE INDEX IF NOT EXISTS messages_senderId_idx
ON messages (senderId);
