import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../theme/ThemeProvider';

type Props = {
  title: string;
  subtitle?: string;
  rightLabel?: string;
  onRight?: () => void;
  back?: boolean;
};

export function Header({ title, subtitle, rightLabel, onRight, back }: Props) {
  const { colors, spacing, typography } = useTheme();
  const router = useRouter();
  return (
    <View style={[styles.row, { paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderBottomColor: colors.borderSoft, borderBottomWidth: StyleSheet.hairlineWidth, backgroundColor: colors.background }]}>
      {back && (
        <Pressable onPress={() => router.back()} style={{ marginRight: spacing.md, padding: 4 }}>
          <Text style={{ color: colors.primary, fontSize: 20, fontWeight: '600' }}>‹</Text>
        </Pressable>
      )}
      <View style={{ flex: 1 }}>
        <Text style={[typography.h2, { color: colors.text }]}>{title}</Text>
        {subtitle && <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 2 }}>{subtitle}</Text>}
      </View>
      {rightLabel && (
        <Pressable onPress={onRight} style={{ padding: 4 }}>
          <Text style={{ color: colors.primary, fontWeight: '600', fontSize: 15 }}>{rightLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
