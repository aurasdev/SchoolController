ALTER TABLE "classrooms" DROP CONSTRAINT "classrooms_type_check";
ALTER TABLE "classrooms" ADD CONSTRAINT "classrooms_type_check"
  CHECK ("type" IN ('standard', 'workshop', 'laboratory', 'auditorium', 'virtual'));

-- Online classes share one virtual room, so the room overlap constraint must skip them. A constraint
-- cannot look at another table, so each assignment copies that fact from its classroom.
ALTER TABLE "schedule_assignments" ADD COLUMN "online_room" BOOLEAN NOT NULL DEFAULT false;

CREATE FUNCTION "set_assignment_online_room"() RETURNS trigger AS $$
BEGIN
  NEW."online_room" := EXISTS (
    SELECT 1 FROM "classrooms" WHERE "id" = NEW."classroom_id" AND "type" = 'virtual'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "schedule_assignments_online_room"
  BEFORE INSERT OR UPDATE ON "schedule_assignments"
  FOR EACH ROW EXECUTE FUNCTION "set_assignment_online_room"();

ALTER TABLE "schedule_assignments" DROP CONSTRAINT "schedule_assignments_classroom_time_excl";
ALTER TABLE "schedule_assignments" ADD CONSTRAINT "schedule_assignments_classroom_time_excl"
  EXCLUDE USING gist (
    "academic_period_id" WITH =,
    "classroom_id" WITH =,
    "day_of_week" WITH =,
    tsrange(DATE '2000-01-01' + "start_time", DATE '2000-01-01' + "end_time", '[)') WITH &&
  ) WHERE (NOT "online_room");
