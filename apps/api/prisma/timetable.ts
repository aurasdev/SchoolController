// Places weekly classes in 90 minute blocks with as few free blocks between classes as possible.
// ponytail: greedy, one subject at a time with no backtracking; it is enough for the seeded school.
// A solver would be needed to optimise teacher time too, or to generate schedules from the app.

export type SeedDay = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY';
export const DAYS: SeedDay[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
export const BLOCK_MINUTES = 90;
/** 07:00 to 19:00 every 90 minutes, as minutes since midnight. The last block ends at 20:30. */
export const BLOCK_STARTS = Array.from({ length: 9 }, (_, index) => 7 * 60 + index * BLOCK_MINUTES);
// Monday, Wednesday, Friday first, so three-block subjects repeat on alternate days.
const DAY_PREFERENCE: SeedDay[] = ['MONDAY', 'WEDNESDAY', 'FRIDAY', 'TUESDAY', 'THURSDAY'];

export type Meeting = {
  day: SeedDay;
  start: number;
  end: number;
  teacher: string;
  room: string;
};

export class Occupancy {
  private readonly booked = new Map<string, [number, number][]>();

  isFree(resource: string, day: SeedDay, start: number, end: number): boolean {
    return !(this.booked.get(`${resource}:${day}`) ?? []).some(
      ([from, to]) => start < to && end > from
    );
  }

  book(resource: string, day: SeedDay, start: number, end: number): void {
    const key = `${resource}:${day}`;
    this.booked.set(key, [...(this.booked.get(key) ?? []), [start, end]]);
  }

  /** Booked minutes in the week; used to share the work between teachers. */
  load(resource: string): number {
    return DAYS.flatMap((day) => this.booked.get(`${resource}:${day}`) ?? []).reduce(
      (sum, [from, to]) => sum + to - from,
      0
    );
  }
}

type Request = {
  group: string;
  teachers: string[];
  /** Rooms that fit the subject. `shared` rooms (online) are never busy. */
  rooms: string[];
  shared?: boolean;
};

const resources = (group: string, meeting: Meeting, shared?: boolean) => [
  `group:${group}`,
  `teacher:${meeting.teacher}`,
  ...(shared ? [] : [`room:${meeting.room}`])
];

function bookAll(occupancy: Occupancy, request: Request, meetings: Meeting[]): Meeting[] {
  for (const meeting of meetings)
    for (const resource of resources(request.group, meeting, request.shared))
      occupancy.book(resource, meeting.day, meeting.start, meeting.end);
  return meetings;
}

const byLoad = (occupancy: Occupancy, teachers: string[]) =>
  [...teachers].sort((a, b) => occupancy.load(`teacher:${a}`) - occupancy.load(`teacher:${b}`));

function freeRoom(
  occupancy: Occupancy,
  request: Request,
  day: SeedDay,
  start: number,
  end: number
) {
  return request.rooms.find(
    (room) => request.shared || occupancy.isFree(`room:${room}`, day, start, end)
  );
}

/** Books a class whose days and hours are already known. */
export function placeFixed(
  occupancy: Occupancy,
  request: Request,
  slots: { day: SeedDay; start: number; end: number }[]
): Meeting[] {
  for (const teacher of byLoad(occupancy, request.teachers)) {
    const meetings: Meeting[] = [];
    for (const { day, start, end } of slots) {
      const room = freeRoom(occupancy, request, day, start, end);
      if (
        !room ||
        !occupancy.isFree(`group:${request.group}`, day, start, end) ||
        !occupancy.isFree(`teacher:${teacher}`, day, start, end)
      )
        break;
      meetings.push({ day, start, end, teacher, room });
    }
    if (meetings.length === slots.length) return bookAll(occupancy, request, meetings);
  }
  throw new Error(`No teacher or room for the fixed timetable of ${request.group}.`);
}

/** Books `blocks` classes on different days, from `firstStart` on, leaving the fewest holes. */
export function placeBlocks(
  occupancy: Occupancy,
  request: Request,
  blocks: number,
  firstStart: number
): Meeting[] {
  const starts = BLOCK_STARTS.filter((start) => start >= firstStart);
  let best: { holes: number; meetings: Meeting[] } | undefined;
  for (const teacher of byLoad(occupancy, request.teachers)) {
    // Earliest possible class of each day, with the number of free group blocks it jumps over.
    const options = DAY_PREFERENCE.flatMap((day, preference) => {
      let holes = 0;
      for (const [position, start] of starts.entries()) {
        const end = start + BLOCK_MINUTES;
        if (!occupancy.isFree(`group:${request.group}`, day, start, end)) continue;
        const room = freeRoom(occupancy, request, day, start, end);
        if (room && occupancy.isFree(`teacher:${teacher}`, day, start, end))
          return [{ holes, position, preference, meeting: { day, start, end, teacher, room } }];
        holes += 1;
      }
      return [];
    });
    if (options.length < blocks) continue;
    const chosen = options
      .sort((a, b) => a.holes - b.holes || a.position - b.position || a.preference - b.preference)
      .slice(0, blocks);
    const holes = chosen.reduce((sum, option) => sum + option.holes, 0);
    if (!best || holes < best.holes)
      best = { holes, meetings: chosen.map((option) => option.meeting) };
    if (holes === 0) break;
  }
  if (!best) throw new Error(`No free blocks for ${request.group}.`);
  best.meetings.sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day));
  return bookAll(occupancy, request, best.meetings);
}

const DAY_LETTERS: Record<string, SeedDay> = {
  L: 'MONDAY',
  M: 'TUESDAY',
  X: 'WEDNESDAY',
  J: 'THURSDAY',
  V: 'FRIDAY'
};
const minutes = (value: string) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));

/** Reads "L 07:00, V 17:30-20:30". */
export function parseSlots(at: string): { day: SeedDay; start: number; end: number }[] {
  return at.split(',').map((part) => {
    const [letter = '', range = ''] = part.trim().split(' ');
    const [from = '', to] = range.split('-');
    const day = DAY_LETTERS[letter];
    if (!day) throw new Error(`Unknown day in timetable slot "${part}".`);
    const start = minutes(from);
    return { day, start, end: to ? minutes(to) : start + BLOCK_MINUTES };
  });
}
