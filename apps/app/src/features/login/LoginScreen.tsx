import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View
} from 'react-native';

import { BrandPanel } from '@/features/login/components/BrandPanel';
import { loginCopy } from '@/features/login/content';
import { LoginCard } from '@/features/login/components/LoginCard';
import { MobileLoginForm } from '@/features/login/components/MobileLoginForm';
import { loginBreakpoints, loginColors } from '@/features/login/tokens';
import type { AuthenticatedUser } from '@/features/login/types';
import { useLoginForm } from '@/features/login/useLoginForm';

type LoginScreenProps = {
  onAuthenticated: (user: AuthenticatedUser) => void;
};

export function LoginScreen({ onAuthenticated }: LoginScreenProps) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= loginBreakpoints.desktop;
  const loginForm = useLoginForm({ onAuthenticated });

  // The page is public and carries a university name: say plainly that it is a school project.
  const notice = <Text style={styles.notice}>{loginCopy.demoNotice}</Text>;

  if (isDesktop) {
    return (
      <SafeAreaView style={styles.screen}>
        {notice}
        <View style={styles.desktopShell}>
          <BrandPanel />
          <View style={styles.desktopFormSide}>
            <LoginCard
              feedbackText={loginForm.feedbackText}
              handlers={loginForm.handlers}
              state={loginForm.state}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      {notice}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.mobileKeyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.mobileContent}
          keyboardShouldPersistTaps="handled"
        >
          <MobileLoginForm
            feedbackText={loginForm.feedbackText}
            handlers={loginForm.handlers}
            state={loginForm.state}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  notice: {
    backgroundColor: '#fff2c7',
    color: '#6b3b00',
    fontSize: 13,
    fontWeight: '700',
    paddingHorizontal: 16,
    paddingVertical: 8,
    textAlign: 'center'
  },
  desktopFormSide: {
    alignItems: 'center',
    flex: 0.92,
    justifyContent: 'center',
    padding: 40
  },
  desktopShell: {
    flex: 1,
    flexDirection: 'row',
    width: '100%'
  },
  mobileContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingBottom: 14,
    paddingHorizontal: 28,
    paddingTop: 64
  },
  mobileKeyboardView: {
    flex: 1
  },
  screen: {
    backgroundColor: loginColors.surfaceBg,
    flex: 1,
    ...(Platform.OS === 'web'
      ? ({
          height: '100vh',
          overflow: 'hidden'
        } as Record<string, unknown>)
      : {})
  }
});
