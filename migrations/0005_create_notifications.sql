-- Migration number: 0005
-- Create notifications table

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT NOT NULL PRIMARY KEY,
  userId TEXT NOT NULL,
  actorId TEXT,
  questId TEXT,
  type TEXT NOT NULL CHECK (
    type IN (
      'application_received',
      'application_accepted',
      'application_rejected',
      'job_cancelled',
      'job_completed'
    )
  ),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  isRead INTEGER NOT NULL DEFAULT 0
    CHECK (isRead IN (0, 1)),
  createdAt INTEGER NOT NULL,

  FOREIGN KEY (userId)
    REFERENCES "user" (id)
    ON DELETE CASCADE,

  FOREIGN KEY (actorId)
    REFERENCES "user" (id)
    ON DELETE SET NULL,

  FOREIGN KEY (questId)
    REFERENCES quests (id)
    ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS notifications_userId_createdAt_idx
ON notifications (userId, createdAt);

CREATE INDEX IF NOT EXISTS notifications_userId_isRead_idx
ON notifications (userId, isRead);
