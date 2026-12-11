import React, { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { Check, Eye, EyeOff, Lock } from 'lucide-react-native';
import { useAppTheme } from '../../context/ThemeContext';

type FieldProps = TextInputProps & {
  label: string;
  /** Leading element: an icon, or e.g. a country-code picker. Omit for a plain field. */
  icon?: React.ReactNode;
  right?: React.ReactNode;
  error?: string;
};

/** Label + filled rounded input with an optional leading icon. */
export const AuthField = forwardRef<TextInput, FieldProps>(function AuthField(
  { label, icon, right, error, style, onFocus, onBlur, ...rest },
  ref,
) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.fieldWrap}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <View
        style={[
          styles.inputBox,
          { backgroundColor: colors.surface, borderColor: colors.surface },
          focused && { borderColor: colors.primary, backgroundColor: colors.inputFocus },
          !!error && { borderColor: colors.danger },
        ]}>
        {icon ? <View style={styles.leading}>{icon}</View> : null}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.primary}
          style={[styles.input, { color: colors.text }, style]}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />
        {right}
      </View>
      {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
    </View>
  );
});

type PasswordFieldProps = Omit<FieldProps, 'icon' | 'right' | 'secureTextEntry'>;

/** AuthField preset: lock icon + show/hide eye toggle. */
export const PasswordField = forwardRef<TextInput, PasswordFieldProps>(function PasswordField(
  props,
  ref,
) {
  const { colors } = useAppTheme();
  const [visible, setVisible] = useState(false);
  const iconColor = colors.placeholder;
  return (
    <AuthField
      ref={ref}
      icon={<Lock size={18} color={iconColor} />}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      right={
        <Pressable
          onPress={() => setVisible(v => !v)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}>
          {visible ? <Eye size={18} color={iconColor} /> : <EyeOff size={18} color={iconColor} />}
        </Pressable>
      }
      {...props}
    />
  );
});

type CheckboxProps = {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: React.ReactNode;
};

export function Checkbox({ checked, onChange, label }: CheckboxProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      hitSlop={8}
      style={styles.checkRow}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}>
      <View
        style={[
          styles.box,
          { borderColor: colors.primary },
          checked && { backgroundColor: colors.primary },
        ]}>
        {checked ? <Check size={14} color="#FFFFFF" strokeWidth={3.5} /> : null}
      </View>
      {typeof label === 'string' ? (
        <Text style={[styles.checkLabel, { color: colors.text }]}>{label}</Text>
      ) : (
        label
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fieldWrap: { marginTop: 20 },
  label: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  inputBox: {
    height: 56,
    borderRadius: 14,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  leading: { marginRight: 12 },
  input: { flex: 1, fontSize: 15, fontWeight: '600', paddingVertical: 0 },
  error: { fontSize: 12, marginTop: 6 },
  checkRow: { flexDirection: 'row', alignItems: 'center', flexShrink: 1 },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkLabel: { fontSize: 15, fontWeight: '700' },
});
