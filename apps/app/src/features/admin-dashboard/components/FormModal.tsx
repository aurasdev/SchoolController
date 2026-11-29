import { type ReactNode, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { dashboardColors as colors } from '@/features/admin-dashboard/tokens';

type FormModalProps = {
  /** True while saving: the window cannot be closed. */
  busy: boolean;
  /** Receives the close request, for the form's own cancel button. */
  children: (requestClose: () => void) => ReactNode;
  /** True when the form holds something that closing would lose. */
  dirty: boolean;
  label: string;
  onClose: () => void;
};

/** Dialog for forms: clicking outside or pressing Escape closes it, asking first if there is data. */
export function FormModal({ busy, children, dirty, label, onClose }: FormModalProps) {
  const [confirming, setConfirming] = useState(false);
  const requestClose = () => {
    if (busy) return;
    if (dirty) setConfirming(true);
    else onClose();
  };
  return (
    <Modal
      transparent
      animationType="fade"
      onRequestClose={confirming ? () => setConfirming(false) : requestClose}
    >
      <View style={styles.backdrop}>
        {/* Behind the card, so only clicks outside the form reach it. */}
        <Pressable
          aria-hidden
          focusable={false}
          onPress={requestClose}
          style={StyleSheet.absoluteFill}
          testID="modal-outside"
        />
        <View
          accessibilityViewIsModal
          role="dialog"
          aria-modal
          accessibilityLabel={label}
          style={styles.card}
        >
          {children(requestClose)}
        </View>
        {confirming ? (
          <View style={[StyleSheet.absoluteFill, styles.backdrop]}>
            <View
              accessibilityViewIsModal
              role="alertdialog"
              aria-modal
              accessibilityLabel="¿Cerrar sin guardar?"
              style={styles.confirm}
            >
              <Text accessibilityRole="header" style={styles.title}>
                ¿Cerrar sin guardar?
              </Text>
              <Text style={styles.message}>
                Si cierras esto, los datos que escribiste se borrarán.
              </Text>
              <View style={styles.actions}>
                <Pressable
                  accessibilityRole="button"
                  focusable
                  onPress={() => setConfirming(false)}
                  style={styles.button}
                >
                  <Text style={styles.buttonText}>Seguir editando</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  focusable
                  onPress={onClose}
                  style={[styles.button, styles.danger]}
                >
                  <Text style={styles.dangerText}>Cerrar y borrar</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'flex-end',
    marginTop: 20
  },
  backdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(26, 26, 29, 0.4)',
    flex: 1,
    justifyContent: 'center',
    padding: 16
  },
  button: {
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 40,
    paddingHorizontal: 16
  },
  buttonText: { color: colors.textPrimary, fontSize: 13, fontWeight: '500' },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    maxHeight: '90%',
    maxWidth: 660,
    width: '100%'
  },
  confirm: {
    backgroundColor: colors.card,
    borderRadius: 12,
    maxWidth: 420,
    padding: 24,
    width: '100%'
  },
  danger: { backgroundColor: '#b42318', borderColor: '#b42318' },
  dangerText: { color: colors.card, fontSize: 13, fontWeight: '600' },
  message: { color: colors.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 8 },
  title: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' }
});
