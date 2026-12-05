
-- Migration number: 0004
-- Allow students to cancel accepted applications.

CREATE TABLE quest_applications_new (
  id TEXT NOT NULL PRIMARY KEY,
  questId TEXT NOT NULL,
  userId TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL,
  fullName TEXT NOT NULL DEFAULT '',
  matricNumber TEXT NOT NULL DEFAULT '',
  phoneNumber TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  termsAccepted INTEGER NOT NULL DEFAULT 0
    CHECK (termsAccepted IN (0, 1)),

  FOREIGN KEY (questId)
    REFERENCES quests (id)
    ON DELETE CASCADE,

  FOREIGN KEY (userId)
    REFERENCES "user" (id)
    ON DELETE CASCADE,

  UNIQUE (questId, userId)
);

-- Preserve all existing application records.
INSERT INTO quest_applications_new (
  id, questId, userId, message, status,
  createdAt, updatedAt, fullName, matricNumber,
  phoneNumber, email, termsAccepted
)
SELECT
  id, questId, userId, message, status,
  createdAt, updatedAt, fullName, matricNumber,
  phoneNumber, email, termsAccepted
FROM quest_applications;

-- Replace the old table.
DROP TABLE quest_applications;

ALTER TABLE quest_applications_new
RENAME TO quest_applications;

-- Restore indexes.
CREATE INDEX quest_applications_questId_idx
ON quest_applications (questId);

CREATE INDEX quest_applications_userId_idx
ON quest_applications (userId);

CREATE UNIQUE INDEX quest_applications_one_accepted_per_quest_idx
ON quest_applications (questId)
WHERE status = 'accepted';
