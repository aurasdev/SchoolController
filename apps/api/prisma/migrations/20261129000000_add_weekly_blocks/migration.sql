ALTER TABLE "subjects" ADD COLUMN "weekly_blocks" INTEGER NOT NULL DEFAULT 2;

ALTER TABLE "scheduling_settings"
  ALTER COLUMN "morning_semesters" SET DEFAULT ARRAY[1, 2, 3, 4]::INTEGER[],
  ALTER COLUMN "afternoon_semesters" SET DEFAULT ARRAY[5, 6, 7, 8, 9, 10]::INTEGER[],
  ALTER COLUMN "morning_start" SET DEFAULT '07:00',
  ALTER COLUMN "afternoon_start" SET DEFAULT '13:00';
