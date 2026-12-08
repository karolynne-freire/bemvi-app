import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/bemviTheme';

export default function HeaderHome({
  abaHome,
  podeVoltar,
  onVoltarOuMenu,
  cadastrouMaeAtipica,
  onLogout,
  desabilitado,
}) {
  return (
    <View style={styles.headerHome}>
      <View style={styles.leftGroup}>
        <TouchableOpacity
          onPress={onVoltarOuMenu}
          style={styles.iconButton}
          activeOpacity={0.7}
        >
          <Ionicons
            name={podeVoltar ? 'arrow-back' : 'menu-outline'}
            size={24}
            color={COLORS.textPrimary}
          />
        </TouchableOpacity>

        <View style={styles.brandRow}>
          <View style={styles.logoHeartBadge}>
            <Ionicons name="heart" size={14} color={COLORS.primary} />
          </View>
          <Text style={styles.logoText}>
            Bem<Text style={styles.logoTextAccent}>Vi</Text>
          </Text>
        </View>
      </View>

      <View style={styles.headerRightGroup}>
        <View style={styles.safeBadge}>
          <Text style={styles.safeBadgeText}>Espaço Protegido</Text>
        </View>

        {!cadastrouMaeAtipica && (
          <TouchableOpacity
            onPress={onLogout}
            style={styles.iconButton}
            disabled={desabilitado}
          >
            <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.iconButton}
          onPress={() =>
            Alert.alert('Notificações', 'Nenhuma nova notificação no momento.')
          }
        >
          <Ionicons name="notifications-outline" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerHome: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'android' ? 42 : 12,
    paddingBottom: 12,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logoHeartBadge: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: COLORS.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  logoTextAccent: {
    color: COLORS.primary,
  },
  headerRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  safeBadge: {
    backgroundColor: COLORS.primaryTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  safeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
  iconButton: {
    padding: 6,
    borderRadius: 10,
  },
});