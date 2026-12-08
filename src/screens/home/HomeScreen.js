import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { auth } from '../../../firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import AcessoRapido from '../../components/AcessoRapido';
import { COLORS, SHADOWS } from '../../theme/bemviTheme';

export default function HomeScreen({ abaHome, onNavegar }) {
  const { user, nome, modoAnonimo, cadastrouMaeAtipica, maesOnline } = useAuth();

  const maeEstaOnline = Boolean(user) || cadastrouMaeAtipica;
  const mostrarContadorMaesOnline = maeEstaOnline && maesOnline > 0;
  const mostrarTelaBemVindoMae =
    mostrarContadorMaesOnline && (abaHome === 'bem_vindo_mae' || abaHome === 'inicio');

  const primeiroNome = modoAnonimo
    ? 'Mãe'
    : (
        nome ||
        auth.currentUser?.displayName ||
        (auth.currentUser?.email ? auth.currentUser.email.split('@')[0] : '') ||
        'Mãe'
      )
        .trim()
        .split(' ')[0];

  if (mostrarTelaBemVindoMae) {
    return (
      <ScrollView
        style={styles.scrollHome}
        contentContainerStyle={styles.contentHome}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner de boas-vindas estilo BemVi Web */}
        <View style={[styles.welcomeCard, SHADOWS.card]}>
          <View style={styles.topAccentBar} />
          <View style={styles.welcomeHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.tituloSejaBemVinda}>Olá, {primeiroNome} 🌿</Text>
              <Text style={styles.subtituloBemVinda}>
                Você não está sozinha. Nossa rede está aqui para acolher você.
              </Text>
            </View>
          </View>

          {mostrarContadorMaesOnline && (
            <View style={styles.maesOnlineBadge}>
              <View style={styles.bolinhaOnline} />
              <Text style={styles.maesOnlineTexto}>
                {maesOnline} {maesOnline === 1 ? 'mãe online agora' : 'mães online agora'}
              </Text>
            </View>
          )}
        </View>

        {/* Cartões de Ação Principal */}
        <TouchableOpacity
          style={[styles.btnAcaoCard, styles.btnAcaoPrimary, SHADOWS.card]}
          onPress={() => onNavegar('apoio')}
          activeOpacity={0.85}
        >
          <View style={styles.iconeAcaoClaro}>
            <Ionicons name="chatbubbles-outline" size={24} color={COLORS.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.btnAcaoTituloClaro}>Preciso conversar</Text>
            <Text style={styles.btnAcaoSubClaro}>
              Roda de apoio, conversa individual ou anônima
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.white} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btnAcaoCard, styles.btnAcaoSecondary, SHADOWS.card]}
          onPress={() => onNavegar('lista_profissionais')}
          activeOpacity={0.85}
        >
          <View style={styles.iconeAcaoClaro}>
            <Ionicons name="medkit-outline" size={24} color={COLORS.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.btnAcaoTituloClaro}>Encontrar especialista</Text>
            <Text style={styles.btnAcaoSubClaro}>
              Profissionais indicados e avaliados por outras mães
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.white} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btnAcaoCard, styles.btnAcaoCardBranco, SHADOWS.card]}
          onPress={() => onNavegar('mapa')}
          activeOpacity={0.85}
        >
          <View style={[styles.iconeAcaoClaro, { backgroundColor: COLORS.warningTint }]}>
            <Ionicons name="map-outline" size={24} color={COLORS.warning} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.btnAcaoTituloEscuro}>Mapa inclusivo</Text>
            <Text style={styles.btnAcaoSubEscuro}>
              Espaços acolhedores e acessíveis na sua região
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <AcessoRapido onAbrirMapa={() => onNavegar('mapa')} />
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.scrollHome}
      contentContainerStyle={styles.contentHome}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.welcomeCard, SHADOWS.card]}>
        <View style={styles.topAccentBar} />
        <Text style={styles.tituloSejaBemVinda}>Bem-vinda ao BemVi 🌿</Text>
        <Text style={styles.subtituloBemVinda}>Você não está sozinha.</Text>
      </View>

      <TouchableOpacity
        style={[styles.btnAcaoCard, styles.btnAcaoPrimary, SHADOWS.card]}
        onPress={() => onNavegar('apoio')}
        activeOpacity={0.85}
      >
        <View style={styles.iconeAcaoClaro}>
          <Ionicons name="chatbubbles-outline" size={24} color={COLORS.white} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.btnAcaoTituloClaro}>Preciso conversar</Text>
          <Text style={styles.btnAcaoSubClaro}>Converse com nossa rede de apoio</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.white} />
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.btnAcaoCard, styles.btnAcaoSecondary, SHADOWS.card]}
        onPress={() => onNavegar('lista_profissionais')}
        activeOpacity={0.85}
      >
        <View style={styles.iconeAcaoClaro}>
          <Ionicons name="medkit-outline" size={24} color={COLORS.white} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.btnAcaoTituloClaro}>Encontrar profissionais</Text>
          <Text style={styles.btnAcaoSubClaro}>Indicações de mães atípicas</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.white} />
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.btnAcaoCard, styles.btnAcaoCardBranco, SHADOWS.card]}
        onPress={() => onNavegar('mapa')}
        activeOpacity={0.85}
      >
        <View style={[styles.iconeAcaoClaro, { backgroundColor: COLORS.warningTint }]}>
          <Ionicons name="map-outline" size={24} color={COLORS.warning} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.btnAcaoTituloEscuro}>Mapa inclusivo</Text>
          <Text style={styles.btnAcaoSubEscuro}>Locais preparados para receber vocês</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
      </TouchableOpacity>

      <AcessoRapido onAbrirMapa={() => onNavegar('mapa')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollHome: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },
  contentHome: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 28,
  },
  welcomeCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    marginBottom: 18,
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
  welcomeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tituloSejaBemVinda: {
    fontSize: 21,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtituloBemVinda: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
    lineHeight: 19,
  },
  maesOnlineBadge: {
    marginTop: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: COLORS.secondaryTint,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  bolinhaOnline: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.success,
  },
  maesOnlineTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.success,
  },
  btnAcaoCard: {
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
  },
  btnAcaoPrimary: {
    backgroundColor: COLORS.primary,
  },
  btnAcaoSecondary: {
    backgroundColor: COLORS.secondary,
  },
  btnAcaoCardBranco: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconeAcaoClaro: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnAcaoTituloClaro: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
  btnAcaoSubClaro: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.88)',
    marginTop: 2,
  },
  btnAcaoTituloEscuro: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  btnAcaoSubEscuro: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});