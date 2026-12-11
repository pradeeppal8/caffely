import React from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { useAppTheme } from '../../context/ThemeContext';
import useKeyboardPadding from '../../hooks/useKeyboardPadding';

type Props = {
  title: string;
  /** Plain text, or nested <Text> for highlighted parts. */
  subtitle: React.ReactNode;
  onBack: () => void;
  /** Sticky bottom action (the big green button), drawn above a divider. */
  footer?: React.ReactNode;
  /**
   * Render `footer` edge-to-edge with no divider/padding and let it own the bottom
   * safe-area inset (used by the OTP keypad).
   */
  footerBare?: boolean;
  children: React.ReactNode;
};

/** Shared scaffold for the sign-in, sign-up and password-reset screens. */
export default function AuthFormLayout({
  title,
  subtitle,
  onBack,
  footer,
  footerBare,
  children,
}: Props) {
  const { colors, isDark } = useAppTheme();
  const { padding: keyboardPadding, onLayout: onKeyboardLayout } = useKeyboardPadding();
  return (
    <SafeAreaView
      edges={footerBare ? ['top', 'left', 'right'] : undefined}
      style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      {/* Keeps the sticky footer above the keyboard (see useKeyboardPadding). */}
      <View style={[styles.flex, { paddingBottom: keyboardPadding }]} onLayout={onKeyboardLayout}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <Pressable
            onPress={onBack}
            hitSlop={12}
            style={styles.back}
            accessibilityRole="button"
            accessibilityLabel="Back">
            <ArrowLeft size={26} color={colors.text} />
          </Pressable>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>
          {children}
        </ScrollView>

        {footer == null ? null : footerBare ? (
          footer
        ) : (
          <View style={[styles.footer, { borderTopColor: colors.divider }]}>{footer}</View>
        )}
      </View>
    </SafeAreaView>
  );
}

export function AuthDivider() {
  const { colors } = useAppTheme();
  return <View style={[styles.divider, { backgroundColor: colors.divider }]} />;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 24 },
  back: { marginTop: 16, marginBottom: 28, alignSelf: 'flex-start' },
  title: { fontSize: 26, fontWeight: '800' },
  subtitle: { fontSize: 15, marginTop: 12, marginBottom: 8, lineHeight: 22 },
  footer: { borderTopWidth: 1, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 16 },
  divider: { height: 1, marginTop: 24, marginBottom: 24 },
});
