-- Migration number: 0003
-- Update quest applications for the Take This Job workflow

ALTER TABLE quest_applications
ADD COLUMN fullName TEXT NOT NULL DEFAULT '';

ALTER TABLE quest_applications
ADD COLUMN matricNumber TEXT NOT NULL DEFAULT '';

ALTER TABLE quest_applications
ADD COLUMN phoneNumber TEXT NOT NULL DEFAULT '';

ALTER TABLE quest_applications
ADD COLUMN email TEXT NOT NULL DEFAULT '';

ALTER TABLE quest_applications
ADD COLUMN termsAccepted INTEGER NOT NULL DEFAULT 0
CHECK (termsAccepted IN (0, 1));

CREATE UNIQUE INDEX IF NOT EXISTS quest_applications_one_accepted_per_quest_idx
ON quest_applications (questId)
WHERE status = 'accepted';