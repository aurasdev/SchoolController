import { describe, expect, it } from 'vitest';

import { buildAcademicSeedData, ONLINE_ROOM } from './academic-data.js';

const data = buildAcademicSeedData();
const clock = (value: Date) => value.toISOString().slice(11, 16);

function timetable(groupCode: string, day: string) {
  return data.meetings
    .filter((meeting) => meeting.groupCode === groupCode && meeting.dayOfWeek === day)
    .sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
}

describe('academic seed timetable', () => {
  it('never books a group, teacher or physical room twice at once', () => {
    data.meetings.forEach((first, index) => {
      for (const second of data.meetings.slice(index + 1)) {
        if (
          first.dayOfWeek !== second.dayOfWeek ||
          first.startTime >= second.endTime ||
          first.endTime <= second.startTime
        )
          continue;
        expect(first.groupCode).not.toBe(second.groupCode);
        expect(first.employeeNumber).not.toBe(second.employeeNumber);
        if (first.classroomCode !== ONLINE_ROOM)
          expect(first.classroomCode).not.toBe(second.classroomCode);
      }
    });
  });

  it('keeps the real first semester of Sistemas', () => {
    expect(
      timetable('ISC-1A', 'MONDAY').map((value) => `${clock(value.startTime)} ${value.subjectCode}`)
    ).toEqual(['07:00 SIS-101', '08:30 MAT-101', '10:00 ADM-101', '13:00 SIS-103']);
    expect(timetable('ISC-1A', 'MONDAY').at(-1)?.classroomCode).toBe(ONLINE_ROOM);
  });

  it('gives every subject between 1 and 5 weekly blocks', () => {
    for (const subject of data.subjects) {
      expect(subject.weeklyBlocks).toBeGreaterThanOrEqual(1);
      expect(subject.weeklyBlocks).toBeLessThanOrEqual(5);
    }
  });

  it('leaves almost no free blocks in the generated timetables', () => {
    const generated = data.groups.filter(
      (group) => group.departmentCode !== 'ISC' || group.semester >= 8
    );
    let holes = 0;
    for (const group of generated)
      for (const day of ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY']) {
        const classes = timetable(group.code, day);
        classes.slice(1).forEach((value, index) => {
          holes += (value.startTime.getTime() - classes[index]!.endTime.getTime()) / 5_400_000;
        });
      }
    expect(holes).toBeLessThanOrEqual(10);
  });
});
