import React from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../theme/bemviTheme';

export default function WelcomeScreen({ onAvancar }) {
  return (
    <View style={styles.containerWelcome}>
      <View style={styles.topBadge}>
        <Ionicons name="heart" size={14} color={COLORS.primary} />
        <Text style={styles.topBadgeText}>Espaço Protegido</Text>
      </View>

      <View style={styles.imageContainer}>
        <Image source={require('../../../BEMVI_01.png')} style={styles.logo} />
      </View>

      <View style={[styles.cardAcolhimento, SHADOWS.card]}>
        <View style={styles.topAccentBar} />
        <Text style={styles.tituloBrand}>
          Bem<Text style={{ color: COLORS.primary }}>Vi</Text>
        </Text>
        <Text style={styles.textoAcolhimento}>
          Plataforma de acolhimento, conexão e indicação para mães atípicas,
          criada para fortalecer redes de apoio, facilitar o acesso a profissionais e
          promover inclusão no dia a dia.
        </Text>

        <TouchableOpacity
          style={styles.btnComecar}
          onPress={onAvancar}
          activeOpacity={0.85}
        >
          <Text style={styles.btnComecarTexto}>Entrar na comunidade</Text>
          <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  containerWelcome: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 54,
    paddingBottom: 34,
    paddingHorizontal: 22,
  },
  topBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryTint,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  topBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  imageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 240,
    height: 240,
    resizeMode: 'contain',
  },
  cardAcolhimento: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: COLORS.bgCard,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 22,
    alignItems: 'center',
    overflow: 'hidden',
  },
  topAccentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: COLORS.primary,
  },
  tituloBrand: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  textoAcolhimento: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  btnComecar: {
    width: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnComecarTexto: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
});