import { AdminDashboardScreen } from '@/features/admin-dashboard';
import { UnderDevelopmentScreen } from '@/features/app-session/UnderDevelopmentScreen';
import type { AuthenticatedUser } from '@/features/login/types';
import { PortalScreen } from '@/features/portal/PortalScreen';

type AuthenticatedExperienceProps = {
  onSignOut: () => void;
  user: AuthenticatedUser;
};

export function AuthenticatedExperience({ onSignOut, user }: AuthenticatedExperienceProps) {
  if (user.role === 'ADMIN') {
    return <AdminDashboardScreen onSignOut={onSignOut} user={user} />;
  }

  if (user.role === 'STUDENT' || user.role === 'TEACHER') {
    return <PortalScreen onSignOut={onSignOut} user={user} />;
  }

  return <UnderDevelopmentScreen onSignOut={onSignOut} />;
}
