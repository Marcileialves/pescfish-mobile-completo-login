import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function Screen({ title, subtitle, children, onLogout }) {
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.brand}>PESCFISH</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        {onLogout ? <Text onPress={onLogout} style={{ color: "#70E1D7", fontWeight: "800", marginTop: 8 }}>Sair da conta</Text> : null}
      </View>
      {children}
      <Text style={styles.footer}>Atividade prática • Consumo de API REST</Text>
    </ScrollView>
  );
}

export const colors = {
  primary: '#00AFA3', dark: '#17323A', text: '#263238', muted: '#718087',
  background: '#F3F7F7', white: '#FFFFFF', border: '#DCE6E6', danger: '#D94848',
};

export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { padding: 18, paddingBottom: 38, gap: 16 },
  header: { backgroundColor: colors.dark, borderRadius: 18, padding: 20, gap: 5 },
  brand: { color: '#70E1D7', fontSize: 11, fontWeight: '900', letterSpacing: 2 },
  title: { color: colors.white, fontSize: 25, fontWeight: '800' },
  subtitle: { color: '#D0E2E3', fontSize: 13, lineHeight: 19 },
  section: { backgroundColor: colors.white, padding: 16, borderRadius: 15, borderWidth: 1, borderColor: colors.border, gap: 11 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: colors.dark },
  label: { color: colors.text, fontSize: 12, fontWeight: '700', marginBottom: 5 },
  input: { borderWidth: 1, borderColor: colors.border, backgroundColor: '#FBFDFD', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, color: colors.text, fontSize: 14 },
  button: { backgroundColor: colors.primary, borderRadius: 10, paddingVertical: 13, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.white, fontWeight: '800', fontSize: 14 },
  buttonSecondary: { backgroundColor: '#E8F5F4', borderRadius: 10, paddingVertical: 11, paddingHorizontal: 13, alignItems: 'center' },
  buttonSecondaryText: { color: colors.dark, fontWeight: '800', fontSize: 13 },
  buttonDanger: { backgroundColor: '#FFF0F0', borderRadius: 9, paddingVertical: 10, paddingHorizontal: 12, alignItems: 'center' },
  buttonDangerText: { color: colors.danger, fontWeight: '800', fontSize: 12 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 13, padding: 14, gap: 8 },
  cardTitle: { color: colors.dark, fontSize: 16, fontWeight: '800' },
  small: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  grow: { flex: 1 },
  badge: { alignSelf: 'flex-start', backgroundColor: '#E8F5F4', color: '#087E75', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 20, fontSize: 11, fontWeight: '800' },
  notice: { color: colors.muted, backgroundColor: '#F4F8F8', padding: 11, borderRadius: 9, fontSize: 12, lineHeight: 18 },
});
