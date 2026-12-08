import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { COLORS, SHADOWS } from '../../theme/bemviTheme';

export default function ApoioMenuScreen({ onVoltarInicio, onSelecionarModalidade }) {
  const { cadastrouMaeAtipica } = useAuth();

  return (
    <ScrollView
      style={styles.scrollApoio}
      contentContainerStyle={styles.contentApoio}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <TouchableOpacity
          onPress={() =>
            onVoltarInicio(cadastrouMaeAtipica ? 'bem_vindo_mae' : 'inicio')
          }
          style={styles.backBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.tituloSecao}>Rede de Apoio</Text>
          <Text style={styles.subtituloSecao}>
            Como você gostaria de receber acolhimento agora?
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.cartaoApoio, SHADOWS.card]}
        onPress={() => onSelecionarModalidade('individual')}
        activeOpacity={0.85}
      >
        <View style={[styles.iconeQuadradoApoio, { backgroundColor: COLORS.primaryTint }]}>
          <Ionicons name="chatbubble-ellipses-outline" size={28} color={COLORS.primary} />
        </View>
        <View style={styles.textosCartaoApoio}>
          <Text style={styles.tituloCartaoApoio}>Conversa Individual</Text>
          <Text style={styles.descricaoCartaoApoio}>
            Converse reservadamente 1-a-1 com uma mãe online.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.cartaoApoio, SHADOWS.card]}
        onPress={() => onSelecionarModalidade('grupo')}
        activeOpacity={0.85}
      >
        <View style={[styles.iconeQuadradoApoio, { backgroundColor: COLORS.secondaryTint }]}>
          <Ionicons name="people-outline" size={28} color={COLORS.secondary} />
        </View>
        <View style={styles.textosCartaoApoio}>
          <Text style={styles.tituloCartaoApoio}>Grupo de Apoio</Text>
          <Text style={styles.descricaoCartaoApoio}>
            Participe de uma roda acolhedora com outras mães.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.cartaoApoio, SHADOWS.card]}
        onPress={() => onSelecionarModalidade('anonima')}
        activeOpacity={0.85}
      >
        <View style={[styles.iconeQuadradoApoio, { backgroundColor: COLORS.warningTint }]}>
          <Ionicons name="shield-checkmark-outline" size={28} color={COLORS.warning} />
        </View>
        <View style={styles.textosCartaoApoio}>
          <Text style={styles.tituloCartaoApoio}>Conversa Anônima</Text>
          <Text style={styles.descricaoCartaoApoio}>
            Desabafe com sua identidade totalmente protegida.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
      </TouchableOpacity>

      <View style={styles.rodapeCard}>
        <Ionicons name="heart" size={16} color={COLORS.primary} />
        <Text style={styles.rodapeApoio}>
          Você não precisa passar por isso sozinha. Aqui ninguém julga e todas entendem.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollApoio: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },
  contentApoio: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 28,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tituloSecao: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtituloSecao: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  cartaoApoio: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
  },
  iconeQuadradoApoio: {
    width: 54,
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textosCartaoApoio: {
    flex: 1,
  },
  tituloCartaoApoio: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 3,
  },
  descricaoCartaoApoio: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  rodapeCard: {
    marginTop: 8,
    backgroundColor: COLORS.primaryTint,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rodapeApoio: {
    flex: 1,
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    lineHeight: 18,
  },
});