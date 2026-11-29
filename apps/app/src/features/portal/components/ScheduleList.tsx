import type { AcademicClass } from '@school-controller/shared';
import { StyleSheet, Text, View } from 'react-native';

import { academicDays, dayLabels, roomName } from '@/features/academic/presentation';
import { dashboardColors } from '@/features/admin-dashboard/tokens';

type ScheduleListProps = {
  classes: AcademicClass[];
  /** Second line of each class: the teacher for a student, the group for a teacher. */
  detail: (item: AcademicClass) => string;
};

/** Classes grouped by weekday, one card per day; readable on a phone. */
export function ScheduleList({ classes, detail }: ScheduleListProps) {
  const days = academicDays.filter((day) => classes.some((item) => item.dayOfWeek === day));
  return (
    <View style={styles.list}>
      {days.map((day) => (
        <View key={day} style={styles.day}>
          <Text accessibilityRole="header" style={styles.dayTitle}>
            {dayLabels[day]}
          </Text>
          {classes
            .filter((item) => item.dayOfWeek === day)
            .sort((a, b) => a.startTime.localeCompare(b.startTime))
            .map((item) => (
              <View key={item.id} style={styles.row}>
                <Text style={styles.time}>
                  {item.startTime} – {item.endTime}
                </Text>
                <View style={styles.copy}>
                  <Text style={styles.subject}>{item.name}</Text>
                  <Text style={styles.detail}>
                    Aula {roomName(item)} · {detail(item)}
                  </Text>
                </View>
              </View>
            ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  copy: { flex: 1 },
  day: {
    backgroundColor: dashboardColors.card,
    borderColor: dashboardColors.border,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
    padding: 16
  },
  dayTitle: {
    color: dashboardColors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6
  },
  detail: { color: dashboardColors.textSecondary, fontSize: 13, lineHeight: 18 },
  list: { gap: 12 },
  row: {
    borderTopColor: dashboardColors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 10
  },
  subject: { color: dashboardColors.textPrimary, fontSize: 15, fontWeight: '600' },
  time: {
    color: dashboardColors.primary,
    fontSize: 13,
    fontWeight: '700',
    minWidth: 104
  }
});
