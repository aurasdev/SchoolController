import type { AcademicClass } from '@school-controller/shared';
import { StyleSheet, Text, View } from 'react-native';

import { academicDays, dayLabels, roomName } from '@/features/academic/presentation';
import { dashboardColors } from '@/features/admin-dashboard/tokens';

type TeacherClassesProps = { classes: AcademicClass[] };

/** One card per subject and group the teacher gives, with its weekly sessions. */
export function TeacherClasses({ classes }: TeacherClassesProps) {
  const cards = new Map<string, AcademicClass[]>();
  for (const item of classes) {
    const key = `${item.subjectId}:${item.groupId}`;
    cards.set(key, [...(cards.get(key) ?? []), item]);
  }
  return (
    <View style={styles.grid}>
      {[...cards.entries()].map(([key, sessions]) => {
        const [first] = sessions;
        if (!first) return null;
        const ordered = [...sessions].sort(
          (a, b) =>
            academicDays.indexOf(a.dayOfWeek) - academicDays.indexOf(b.dayOfWeek) ||
            a.startTime.localeCompare(b.startTime)
        );
        return (
          <View key={key} style={styles.card}>
            <Text style={styles.subject}>{first.name}</Text>
            <Text style={styles.meta}>
              Grupo {first.group} · {first.students} alumnos
            </Text>
            <Text style={styles.meta}>{first.department}</Text>
            <View style={styles.sessions}>
              {ordered.map((item) => (
                <Text key={item.id} style={styles.session}>
                  {dayLabels[item.dayOfWeek]} {item.startTime} – {item.endTime} · Aula{' '}
                  {roomName(item)}
                </Text>
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: dashboardColors.card,
    borderColor: dashboardColors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexBasis: 300,
    flexGrow: 1,
    gap: 4,
    padding: 16
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  meta: { color: dashboardColors.textSecondary, fontSize: 13, lineHeight: 18 },
  session: { color: dashboardColors.textPrimary, fontSize: 13, fontWeight: '600', lineHeight: 20 },
  sessions: {
    borderTopColor: dashboardColors.border,
    borderTopWidth: 1,
    gap: 2,
    marginTop: 10,
    paddingTop: 10
  },
  subject: { color: dashboardColors.textPrimary, fontSize: 16, fontWeight: '700' }
});
