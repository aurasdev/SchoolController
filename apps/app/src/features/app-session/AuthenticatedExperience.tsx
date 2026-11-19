import { UnderDevelopmentScreen } from '@/features/app-session/UnderDevelopmentScreen';
import type { AuthenticatedUser } from '@/features/login/types';
import { PortalScreen } from '@/features/portal/PortalScreen';

type AuthenticatedExperienceProps = {
  onSignOut: () => void;
  user: AuthenticatedUser;
};

// The administrator dashboard is web-only; students and teachers get their portal on every platform.
export function AuthenticatedExperience({ onSignOut, user }: AuthenticatedExperienceProps) {
  if (user.role === 'STUDENT' || user.role === 'TEACHER') {
    return <PortalScreen onSignOut={onSignOut} user={user} />;
  }

  return <UnderDevelopmentScreen onSignOut={onSignOut} />;
}
