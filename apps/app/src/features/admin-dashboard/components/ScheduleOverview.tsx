import type { AcademicClass, AcademicData, AcademicDay } from '@school-controller/shared';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { dayLabels, roomName, timeBlocks } from '@/features/academic/presentation';
import { dashboardColors as colors } from '@/features/admin-dashboard/tokens';
import { SelectField } from '@/features/classrooms/components/SelectField';

export type OverviewRows = 'group' | 'room';

type ScheduleOverviewProps = {
  classes: AcademicClass[];
  data: AcademicData;
  /** Opens the full week of the group or room of a row. */
  onSelect: (rows: OverviewRows, id: string) => void;
};

const weekDays: AcademicDay[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
const ALL = 'all';

function Chip({
  label,
  onPress,
  selected
}: {
  label: string;
  onPress: () => void;
  selected: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      focusable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

/** One day of the whole school: a row per group or room and a column per 90 minute block. */
export function ScheduleOverview({ classes, data, onSelect }: ScheduleOverviewProps) {
  const [day, setDay] = useState<AcademicDay>('MONDAY');
  const [rows, setRows] = useState<OverviewRows>('group');
  const [departmentId, setDepartmentId] = useState(ALL);
  const groupIds = new Set(
    data.groups
      .filter((group) => departmentId === ALL || group.departmentId === departmentId)
      .map((group) => group.id)
  );
  const today = classes.filter((item) => item.dayOfWeek === day && groupIds.has(item.groupId));
  const entries =
    rows === 'group'
      ? data.groups
          .filter((group) => groupIds.has(group.id))
          .map((group) => ({
            id: group.id,
            title: group.code,
            detail: `${group.semester}.º semestre`,
            classes: today.filter((item) => item.groupId === group.id)
          }))
      : data.classrooms
          .map((room) => ({
            id: room.id,
            title: room.code,
            detail: room.type === 'virtual' ? 'En línea' : room.building,
            classes: today.filter((item) => item.classroomId === room.id)
          }))
          .filter((entry) => entry.classes.length > 0);
  const blocks = timeBlocks.filter((block) =>
    today.some((item) => item.startTime < block.end && item.endTime > block.start)
  );

  return (
    <View style={styles.page}>
      <View style={styles.filters}>
        <SelectField
          label="Carrera"
          onChange={setDepartmentId}
          options={[
            ...data.departments.map((item) => ({ label: item.name, value: item.id })),
            { label: 'Todas las carreras', value: ALL }
          ]}
          style={styles.career}
          value={departmentId}
        />
        <View style={styles.chips}>
          <Chip label="Por grupo" onPress={() => setRows('group')} selected={rows === 'group'} />
          <Chip label="Por salón" onPress={() => setRows('room')} selected={rows === 'room'} />
        </View>
      </View>
      <View style={styles.chips}>
        {weekDays.map((value) => (
          <Chip
            key={value}
            label={dayLabels[value]}
            onPress={() => setDay(value)}
            selected={day === value}
          />
        ))}
      </View>
      {blocks.length === 0 ? (
        <Text style={styles.detail}>No hay clases este día.</Text>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator>
          <View style={styles.table}>
            <View style={styles.row}>
              <Text style={[styles.rowTitle, styles.header]}>
                {rows === 'group' ? 'GRUPO' : 'SALÓN'}
              </Text>
              {blocks.map((block) => (
                <Text key={block.start} style={[styles.cell, styles.header]}>
                  {block.start} – {block.end}
                </Text>
              ))}
            </View>
            {entries.map((entry) => (
              <View key={entry.id} style={styles.row}>
                <Pressable
                  accessibilityLabel={`Ver semana de ${entry.title}`}
                  accessibilityRole="button"
                  focusable
                  onPress={() => onSelect(rows, entry.id)}
                  style={styles.rowTitle}
                >
                  <Text style={styles.link}>{entry.title}</Text>
                  <Text style={styles.detail}>{entry.detail}</Text>
                </Pressable>
                {blocks.map((block) => (
                  <View key={block.start} style={styles.cell}>
                    {entry.classes
                      .filter((item) => item.startTime < block.end && item.endTime > block.start)
                      .map((item) => (
                        <View
                          key={item.id}
                          style={[styles.class, item.online && styles.onlineClass]}
                        >
                          <Text numberOfLines={3} style={styles.className}>
                            {item.name}
                          </Text>
                          <Text style={styles.detail}>
                            {rows === 'group' ? roomName(item) : item.group}
                            {item.startTime === block.start
                              ? ''
                              : ` · ${item.startTime}–${item.endTime}`}
                          </Text>
                        </View>
                      ))}
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  career: { flexGrow: 1, maxWidth: 360, minWidth: 240 },
  cell: { borderLeftColor: colors.border, borderLeftWidth: 1, gap: 4, padding: 6, width: 140 },
  chip: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  chipTextSelected: { color: colors.card },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  class: { backgroundColor: colors.primarySubtle, borderRadius: 6, padding: 6 },
  className: { color: colors.textPrimary, fontSize: 12, fontWeight: '600' },
  detail: { color: colors.textSecondary, fontSize: 11, lineHeight: 16 },
  filters: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    zIndex: 2
  },
  header: { color: colors.textSecondary, fontSize: 12, fontWeight: '800' },
  link: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  onlineClass: { backgroundColor: '#fff2c7' },
  page: { gap: 16, marginTop: 24 },
  row: { borderBottomColor: colors.border, borderBottomWidth: 1, flexDirection: 'row' },
  rowTitle: { padding: 10, width: 110 },
  table: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden'
  }
});
