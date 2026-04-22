import { View, Text, TextInput, TextInputProps, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

type Props = TextInputProps & {
  label?: string;
  hint?: string;
};

export function Input({ label, hint, style, ...rest }: Props) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={{ marginBottom: spacing.md }}>
      {label && (
        <Text style={{ color: colors.textMuted, fontSize: 13, fontWeight: '600', marginBottom: 6, letterSpacing: 0.3 }}>
          {label.toUpperCase()}
        </Text>
      )}
      <TextInput
        placeholderTextColor={colors.textSubtle}
        {...rest}
        style={[
          {
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.md,
            paddingHorizontal: 16,
            paddingVertical: 14,
            fontSize: 16,
            color: colors.text,
          },
          style,
        ]}
      />
      {hint && <Text style={{ color: colors.textSubtle, fontSize: 12, marginTop: 6 }}>{hint}</Text>}
    </View>
  );
}
