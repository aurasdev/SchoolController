import type { PortalData } from '@school-controller/shared';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View
} from 'react-native';

import { weeklyBlocks } from '@/features/academic/presentation';
import { DashboardLogo } from '@/features/admin-dashboard/components/DashboardLogo';
import { WeeklyScheduleGrid } from '@/features/admin-dashboard/components/WeeklyScheduleGrid';
import { dashboardBreakpoints, dashboardColors } from '@/features/admin-dashboard/tokens';
import type { AuthenticatedUser } from '@/features/login/types';
import { ScheduleList } from '@/features/portal/components/ScheduleList';
import { TeacherClasses } from '@/features/portal/components/TeacherClasses';
import { usePortal } from '@/features/portal/usePortal';

type PortalScreenProps = {
  onSignOut: () => void;
  user: AuthenticatedUser;
};

type Tab = 'classes' | 'schedule';
type ScheduleView = 'week' | 'list';

function Toggle<T extends string>({
  onChange,
  options,
  value
}: {
  onChange: (value: T) => void;
  options: { label: string; value: T }[];
  value: T;
}) {
  return (
    <View accessibilityRole="tablist" style={styles.toggle}>
      {options.map((option) => (
        <Pressable
          key={option.value}
          accessibilityRole="tab"
          accessibilityState={{ selected: option.value === value }}
          focusable
          onPress={() => onChange(option.value)}
          style={[styles.toggleItem, option.value === value && styles.toggleSelected]}
        >
          <Text style={[styles.toggleText, option.value === value && styles.toggleTextSelected]}>
            {option.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function Schedule({ compact, portal }: { compact: boolean; portal: PortalData }) {
  const [view, setView] = useState<ScheduleView>(compact ? 'list' : 'week');
  const isTeacher = portal.kind === 'teacher';
  // A teacher already knows their own name: show the group where the student view shows the teacher.
  const classes = isTeacher
    ? portal.classes.map((item) => ({ ...item, teacher: item.group }))
    : portal.classes;
  return (
    <View style={styles.section}>
      <Toggle
        onChange={setView}
        options={[
          { label: 'Semana', value: 'week' },
          { label: 'Lista', value: 'list' }
        ]}
        value={view}
      />
      {view === 'week' ? (
        <ScrollView
          contentContainerStyle={styles.gridScroll}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          <View style={styles.gridFill}>
            <WeeklyScheduleGrid classes={weeklyBlocks(classes)} />
          </View>
        </ScrollView>
      ) : (
        <ScheduleList
          classes={portal.classes}
          detail={(item) => (isTeacher ? `Grupo ${item.group}` : item.teacher)}
        />
      )}
    </View>
  );
}

export function PortalScreen({ onSignOut, user }: PortalScreenProps) {
  const { width } = useWindowDimensions();
  const compact = width < dashboardBreakpoints.compact;
  const { data, error, loading, reload } = usePortal();
  const [tab, setTab] = useState<Tab>('classes');
  const isTeacher = data?.kind === 'teacher';

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.brand}>
          <DashboardLogo />
          {compact ? null : <Text style={styles.brandTitle}>School Controller</Text>}
        </View>
        <View style={styles.user}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.initials}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            focusable
            onPress={onSignOut}
            style={styles.signOut}
          >
            <Text style={styles.signOutText}>Salir</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {error ? (
          <View style={styles.errorBox}>
            <Text accessibilityRole="alert" style={styles.errorText}>
              {error}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                void reload();
              }}
              style={styles.retry}
            >
              <Text style={styles.retryText}>Actualizar</Text>
            </Pressable>
          </View>
        ) : null}
        {!data && loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={dashboardColors.primary} />
            <Text style={styles.help}>Cargando tu información…</Text>
          </View>
        ) : null}

        {data ? (
          <>
            <View style={styles.profile}>
              <View style={styles.bigAvatar}>
                <Text style={styles.bigAvatarText}>{user.initials}</Text>
              </View>
              <View style={styles.profileCopy}>
                <Text accessibilityRole="header" style={styles.name}>
                  {data.name}
                </Text>
                {data.details.map((line) => (
                  <Text key={line} style={styles.help}>
                    {line}
                  </Text>
                ))}
              </View>
              <Text style={styles.roleBadge}>{isTeacher ? 'Maestro' : 'Alumno'}</Text>
            </View>

            {isTeacher ? (
              <Toggle
                onChange={setTab}
                options={[
                  { label: 'Mis clases', value: 'classes' },
                  { label: 'Horario', value: 'schedule' }
                ]}
                value={tab}
              />
            ) : (
              <Text accessibilityRole="header" style={styles.title}>
                Mi horario
              </Text>
            )}

            {data.classes.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>Todavía no tienes clases asignadas</Text>
                <Text style={styles.help}>Cuando se publique el horario aparecerá aquí.</Text>
              </View>
            ) : isTeacher && tab === 'classes' ? (
              <TeacherClasses classes={data.classes} />
            ) : (
              <Schedule compact={compact} portal={data} />
            )}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    backgroundColor: dashboardColors.primarySubtle,
    borderRadius: 15,
    height: 30,
    justifyContent: 'center',
    width: 30
  },
  avatarText: { color: dashboardColors.primary, fontSize: 12, fontWeight: '800' },
  bigAvatar: {
    alignItems: 'center',
    backgroundColor: dashboardColors.primarySubtle,
    borderRadius: 32,
    height: 64,
    justifyContent: 'center',
    width: 64
  },
  bigAvatarText: { color: dashboardColors.primary, fontSize: 22, fontWeight: '800' },
  brand: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  brandTitle: { color: dashboardColors.textPrimary, fontSize: 16, fontWeight: '700' },
  content: {
    alignSelf: 'center',
    gap: 20,
    maxWidth: 1100,
    padding: 20,
    paddingBottom: 40,
    width: '100%'
  },
  empty: {
    alignItems: 'center',
    backgroundColor: dashboardColors.card,
    borderColor: dashboardColors.border,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
    padding: 40
  },
  emptyTitle: { color: dashboardColors.textPrimary, fontSize: 17, fontWeight: '700' },
  errorBox: { backgroundColor: '#fff2c7', borderRadius: 8, gap: 12, padding: 16 },
  errorText: { color: '#925000', fontSize: 14 },
  header: {
    alignItems: 'center',
    backgroundColor: dashboardColors.card,
    borderBottomColor: dashboardColors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingHorizontal: 20
  },
  gridFill: { flex: 1, minWidth: 860 },
  gridScroll: { flexGrow: 1 },
  help: { color: dashboardColors.textSecondary, fontSize: 14, lineHeight: 20 },
  loading: { alignItems: 'center', gap: 12, padding: 48 },
  name: { color: dashboardColors.textPrimary, fontSize: 22, fontWeight: '700', lineHeight: 28 },
  profile: {
    alignItems: 'center',
    backgroundColor: dashboardColors.card,
    borderColor: dashboardColors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    padding: 20
  },
  profileCopy: { flex: 1, gap: 2, minWidth: 200 },
  retry: {
    alignSelf: 'flex-start',
    backgroundColor: dashboardColors.card,
    borderColor: dashboardColors.border,
    borderRadius: 6,
    borderWidth: 1,
    padding: 10
  },
  retryText: { color: dashboardColors.primary, fontSize: 14, fontWeight: '600' },
  roleBadge: {
    backgroundColor: dashboardColors.primarySubtle,
    borderRadius: 6,
    color: dashboardColors.primary,
    fontSize: 12,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 5
  },
  screen: { backgroundColor: dashboardColors.surface, flex: 1 },
  section: { gap: 16 },
  signOut: {
    borderColor: dashboardColors.border,
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  signOutText: { color: dashboardColors.textPrimary, fontSize: 13, fontWeight: '700' },
  title: { color: dashboardColors.textPrimary, fontSize: 24, fontWeight: '700', lineHeight: 32 },
  toggle: {
    alignSelf: 'flex-start',
    backgroundColor: dashboardColors.card,
    borderColor: dashboardColors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 3
  },
  toggleItem: { borderRadius: 6, paddingHorizontal: 16, paddingVertical: 8 },
  toggleSelected: { backgroundColor: dashboardColors.primary },
  toggleText: { color: dashboardColors.textSecondary, fontSize: 14, fontWeight: '600' },
  toggleTextSelected: { color: dashboardColors.card },
  user: { alignItems: 'center', flexDirection: 'row', gap: 10 }
});
