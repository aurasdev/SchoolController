import { StyleSheet, Text, View } from 'react-native';

import { academicDays, dayLabels } from '@/features/academic/presentation';
import { dashboardColors } from '@/features/admin-dashboard/tokens';
import type { WeeklyScheduleClass } from '@/features/admin-dashboard/types';

const rowHeight = 92;
const timeColumnWidth = 96;

type ClassBlockProps = {
  classItem: WeeklyScheduleClass;
  gridStartHour: number;
  lane: number;
  lanes: number;
};

/** Side by side positions for classes that share a time (several online classes, for instance). */
function withLanes(classes: WeeklyScheduleClass[]) {
  const ends: number[] = [];
  const placed = [...classes]
    .sort((a, b) => a.startHour - b.startHour)
    .map((classItem) => {
      const free = ends.findIndex((end) => end <= classItem.startHour);
      const lane = free === -1 ? ends.length : free;
      ends[lane] = classItem.endHour;
      return { classItem, lane };
    });
  return placed.map((entry) => ({
    ...entry,
    lanes:
      1 +
      Math.max(
        ...placed
          .filter(
            ({ classItem }) =>
              classItem.startHour < entry.classItem.endHour &&
              classItem.endHour > entry.classItem.startHour
          )
          .map(({ lane }) => lane)
      )
  }));
}

function ClassBlock({ classItem, gridStartHour, lane, lanes }: ClassBlockProps) {
  const top = (classItem.startHour - gridStartHour) * rowHeight;
  const height = (classItem.endHour - classItem.startHour) * rowHeight - 4;

  return (
    <View
      style={[
        styles.classBlock,
        {
          backgroundColor: classItem.backgroundColor,
          height,
          left: `${(lane * 100) / lanes}%`,
          top,
          width: `${100 / lanes}%`
        }
      ]}
    >
      <View style={[styles.classAccent, { backgroundColor: classItem.accentColor }]} />
      <View style={styles.classCopy}>
        <Text numberOfLines={2} style={[styles.classTitle, { color: classItem.accentColor }]}>
          {classItem.subject}
        </Text>
        <Text style={[styles.classMeta, { color: classItem.accentColor }]}>{classItem.time}</Text>
        <Text numberOfLines={2} style={[styles.classMeta, { color: classItem.accentColor }]}>
          {classItem.location}
        </Text>
      </View>
    </View>
  );
}

export function WeeklyScheduleGrid({ classes }: { classes: WeeklyScheduleClass[] }) {
  // Fit the grid to the classes shown; empty schedules keep the usual 08:00-17:00 window.
  const gridStartHour = classes.length
    ? Math.min(...classes.map((item) => Math.floor(item.startHour)))
    : 8;
  const endHour = classes.length ? Math.max(...classes.map((item) => Math.ceil(item.endHour))) : 17;
  const scheduleHours = Array.from(
    { length: endHour - gridStartHour },
    (_, index) => `${String(index + gridStartHour).padStart(2, '0')}:00`
  );
  const scheduleDays = academicDays
    .filter((day, index) => index < 5 || classes.some((item) => item.day === dayLabels[day]))
    .map((day) => dayLabels[day]);
  return (
    <View style={styles.gridCard}>
      <View style={styles.headerRow}>
        <Text style={styles.timeHeader}>HORA</Text>
        {scheduleDays.map((day) => (
          <Text key={day} style={styles.dayHeader}>
            {day}
          </Text>
        ))}
      </View>

      <View style={[styles.body, { minHeight: rowHeight * scheduleHours.length }]}>
        <View style={styles.timeColumn}>
          {scheduleHours.map((hour) => (
            <View key={hour} style={styles.timeSlot}>
              <Text style={styles.timeText}>{hour}</Text>
            </View>
          ))}
        </View>

        {scheduleDays.map((day) => {
          const dayClasses = classes.filter((classItem) => classItem.day === day);

          return (
            <View key={day} style={styles.dayColumn}>
              {scheduleHours.map((hour) => (
                <View key={`${day}-${hour}`} style={styles.gridLine} />
              ))}
              {withLanes(dayClasses).map(({ classItem, lane, lanes }) => (
                <ClassBlock
                  classItem={classItem}
                  gridStartHour={gridStartHour}
                  key={classItem.id}
                  lane={lane}
                  lanes={lanes}
                />
              ))}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    flexDirection: 'row',
    minHeight: rowHeight * 9
  },
  classAccent: {
    alignSelf: 'stretch',
    borderBottomLeftRadius: 6,
    borderTopLeftRadius: 6,
    width: 4
  },
  classBlock: {
    borderRadius: 6,
    flexDirection: 'row',
    overflow: 'hidden',
    position: 'absolute'
  },
  classCopy: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 8
  },
  classMeta: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0,
    marginTop: 3
  },
  classTitle: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0
  },
  dayColumn: {
    flex: 1,
    minWidth: 150,
    position: 'relative'
  },
  dayHeader: {
    color: dashboardColors.textPrimary,
    flex: 1,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0,
    minWidth: 150
  },
  gridCard: {
    backgroundColor: dashboardColors.card,
    borderColor: dashboardColors.border,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 28,
    minWidth: 860,
    overflow: 'hidden'
  },
  gridLine: {
    borderTopColor: dashboardColors.border,
    borderTopWidth: 1,
    height: rowHeight
  },
  headerRow: {
    alignItems: 'center',
    borderBottomColor: dashboardColors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    height: 46
  },
  timeColumn: {
    width: timeColumnWidth
  },
  timeHeader: {
    color: dashboardColors.textSecondary,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0,
    paddingLeft: 18,
    width: timeColumnWidth
  },
  timeSlot: {
    height: rowHeight,
    paddingLeft: 18,
    paddingTop: 16
  },
  timeText: {
    color: dashboardColors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0
  }
});
