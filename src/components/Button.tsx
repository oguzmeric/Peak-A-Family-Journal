import { Pressable, Text, ActivityIndicator, View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  style?: ViewStyle;
};

export function Button({ title, onPress, variant = 'primary', size = 'lg', loading, disabled, icon, style }: Props) {
  const { colors, radius, spacing, shadow } = useTheme();
  const isDisabled = disabled || loading;

  const base: ViewStyle = {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingVertical: size === 'lg' ? 16 : 12,
    paddingHorizontal: 20,
    opacity: isDisabled ? 0.6 : 1,
  };

  const styles: Record<string, { container: ViewStyle; textColor: string }> = {
    primary: {
      container: { backgroundColor: colors.primary, ...shadow.sm },
      textColor: colors.textOnPrimary,
    },
    secondary: {
      container: {
        backgroundColor: colors.surface,
        borderWidth: 1.5,
        borderColor: colors.primary,
      },
      textColor: colors.primary,
    },
    ghost: {
      container: { backgroundColor: 'transparent' },
      textColor: colors.primary,
    },
    danger: {
      container: { backgroundColor: colors.danger, ...shadow.sm },
      textColor: '#fff',
    },
  };

  const v = styles[variant];

  return (
    <Pressable
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [base, v.container, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }, style]}
    >
      {loading ? (
        <ActivityIndicator color={v.textColor} />
      ) : (
        <>
          {icon && <Text style={{ fontSize: 16 }}>{icon}</Text>}
          <Text style={{ color: v.textColor, fontWeight: '700', fontSize: 15, letterSpacing: 0.2 }}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}
