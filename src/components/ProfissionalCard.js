import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../theme/bemviTheme';

export default function ProfissionalCard({
  prof,
  uidLogado,
  modoSalvos = false,
  onAvaliar,
  onAbrirDetalhe,
  onEditar,
  onExcluir,
}) {
  const notaCoracoes = typeof prof.coracoes === 'number' ? prof.coracoes : 5;
  const neurosProf = Array.isArray(prof.neurodivergencias)
    ? prof.neurodivergencias
    : Array.isArray(prof.tags)
    ? prof.tags
    : [];
  const relatosLista = Array.isArray(prof.relatos) ? prof.relatos : [];
  const podeGerenciar = !prof.uid || prof.uid === uidLogado;

  const iniciais = (prof.nome || 'PR')
    .replace(/^(dra?\.?\s+)/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <View style={[styles.card, SHADOWS.card]}>
      {/* Faixa superior estilo Bemvi Web */}
      <View style={styles.topAccentBar} />

      {/* Linha de selo + ações rápidas */}
      <View style={styles.cardHeaderRow}>
        <View style={styles.badgeIndicacao}>
          <Ionicons name="checkmark-circle" size={13} color={COLORS.success} />
          <Text style={styles.badgeIndicacaoTexto}>
            {modoSalvos ? 'Salvo na rede' : 'Indicado por mãe'}
          </Text>
        </View>

        {podeGerenciar && (
          <View style={styles.iconActionsRow}>
            <TouchableOpacity
              onPress={() => onEditar(prof)}
              style={styles.smallIconBtn}
              hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
            >
              <Ionicons name="create-outline" size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onExcluir(prof)}
              style={styles.smallIconBtn}
              hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
            >
              <Ionicons name="trash-outline" size={18} color={COLORS.error} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Avatar com iniciais + Nome + Especialidade + Corações */}
      <View style={styles.profileRow}>
        <View style={styles.avatarIniciais}>
          <Text style={styles.avatarIniciaisTexto}>{iniciais || 'PR'}</Text>
        </View>

        <View style={styles.profileInfo}>
          <Text style={styles.nomeProfissional} numberOfLines={1}>
            {prof.nome}
          </Text>
          <Text style={styles.especialidadeProfissional} numberOfLines={1}>
            {prof.especialidade}
          </Text>

          <View style={styles.ratingRow}>
            {[1, 2, 3, 4, 5].map((nivel) => (
              <TouchableOpacity
                key={nivel}
                onPress={() => onAvaliar(prof.id, nivel)}
                hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
              >
                <Ionicons
                  name={nivel <= notaCoracoes ? 'heart' : 'heart-outline'}
                  size={16}
                  color={nivel <= notaCoracoes ? COLORS.heart : COLORS.border}
                />
              </TouchableOpacity>
            ))}
            <Text style={styles.ratingLabel}>{notaCoracoes}.0</Text>
          </View>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Detalhes com ícones suaves */}
      <View style={styles.detalhesLista}>
        {prof.cidade ? (
          <View style={styles.detalheItem}>
            <Ionicons name="location-outline" size={15} color={COLORS.primary} />
            <Text style={styles.detalheTexto}>{prof.cidade}</Text>
          </View>
        ) : null}

        {neurosProf.length > 0 ? (
          <View style={styles.detalheItem}>
            <Ionicons name="heart-half-outline" size={15} color={COLORS.primary} />
            <Text style={styles.detalheTexto}>{neurosProf.join(' • ')}</Text>
          </View>
        ) : null}

        {prof.sobre ? (
          <Text style={styles.sobrePreview} numberOfLines={2}>
            {prof.sobre}
          </Text>
        ) : null}
      </View>

      {/* Pílulas de destaque (Acolhedora, Paciente...) */}
      {relatosLista.length > 0 && (
        <View style={styles.tagsRow}>
          {relatosLista.slice(0, 3).map((tag) => (
            <View key={tag} style={styles.tagPill}>
              <Text style={styles.tagPillTexto}>{tag}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Botão principal estilo Bemvi Web */}
      <TouchableOpacity
        style={styles.btnVerPerfil}
        onPress={() => onAbrirDetalhe(prof)}
        activeOpacity={0.85}
      >
        <Text style={styles.btnVerPerfilTexto}>Ver perfil e relatos</Text>
        <Ionicons name="arrow-forward" size={16} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 14,
  },
  topAccentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: COLORS.primary,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  badgeIndicacao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.secondaryTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeIndicacaoTexto: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.success,
  },
  iconActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  smallIconBtn: {
    padding: 4,
    borderRadius: 8,
    backgroundColor: COLORS.bgSoft,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarIniciais: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarIniciaisTexto: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  profileInfo: {
    flex: 1,
  },
  nomeProfissional: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  especialidadeProfissional: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 5,
  },
  ratingLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },
  detalhesLista: {
    gap: 6,
  },
  detalheItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detalheTexto: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  sobrePreview: {
    fontSize: 13,
    color: COLORS.textPrimary,
    lineHeight: 18,
    marginTop: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  tagPill: {
    backgroundColor: COLORS.bgSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagPillTexto: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'capitalize',
  },
  btnVerPerfil: {
    marginTop: 14,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnVerPerfilTexto: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.white,
  },
});