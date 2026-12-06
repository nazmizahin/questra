-- Migration number: 0007
-- Make conversations specific to accepted applications

-- Remove the empty messages table before rebuilding its parent.
DROP TABLE messages;

-- Rebuild conversations with one conversation per application.
CREATE TABLE conversations_new (
  id TEXT NOT NULL PRIMARY KEY,
  applicationId TEXT NOT NULL UNIQUE,
  questId TEXT NOT NULL,
  posterId TEXT NOT NULL,
  applicantId TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'cancelled', 'completed')),
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL,

  FOREIGN KEY (applicationId)
    REFERENCES quest_applications (id)
    ON DELETE CASCADE,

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

DROP TABLE conversations;

ALTER TABLE conversations_new
RENAME TO conversations;

-- Restore conversation indexes.
CREATE INDEX conversations_posterId_updatedAt_idx
ON conversations (posterId, updatedAt);

CREATE INDEX conversations_applicantId_updatedAt_idx
ON conversations (applicantId, updatedAt);

-- Recreate messages with the updated conversation relationship.
CREATE TABLE messages (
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

CREATE INDEX messages_conversationId_createdAt_idx
ON messages (conversationId, createdAt);

CREATE INDEX messages_senderId_idx
ON messages (senderId);
