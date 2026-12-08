import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MENSAGENS_RESPIRO, TOPICOS_GUIAS } from '../constants/bemviData';
import { COLORS, SHADOWS } from '../theme/bemviTheme';

export default function AcessoRapido({ onAbrirMapa }) {
  const [atalhoRapidoAtivo, setAtalhoRapidoAtivo] = useState(null);
  const [indiceMensagemRespiro, setIndiceMensagemRespiro] = useState(0);

  return (
    <View style={styles.acessoRapidoBox}>
      <Text style={styles.acessoRapidoTitulo}>Acesso rápido</Text>
      <View style={styles.acessoRapidoGrid}>
        <TouchableOpacity
          style={[
            styles.quadradoAcessoRapido,
            SHADOWS.card,
            atalhoRapidoAtivo === 'guias' && styles.quadradoAcessoRapidoAtivo,
          ]}
          onPress={() =>
            setAtalhoRapidoAtivo((prev) => (prev === 'guias' ? null : 'guias'))
          }
          activeOpacity={0.85}
        >
          <View style={styles.iconeBadge}>
            <Ionicons name="book-outline" size={22} color={COLORS.primary} />
          </View>
          <Text style={styles.textoAcessoRapido}>Guias</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.quadradoAcessoRapido,
            SHADOWS.card,
            atalhoRapidoAtivo === 'respiro' && styles.quadradoAcessoRapidoAtivo,
          ]}
          onPress={() => {
            setIndiceMensagemRespiro((prev) => (prev + 1) % MENSAGENS_RESPIRO.length);
            setAtalhoRapidoAtivo('respiro');
          }}
          activeOpacity={0.85}
        >
          <View style={[styles.iconeBadge, { backgroundColor: COLORS.secondaryTint }]}>
            <Ionicons name="leaf-outline" size={22} color={COLORS.secondary} />
          </View>
          <Text style={styles.textoAcessoRapido}>Respiro</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quadradoAcessoRapido, SHADOWS.card]}
          onPress={() => {
            setAtalhoRapidoAtivo(null);
            onAbrirMapa();
          }}
          activeOpacity={0.85}
        >
          <View style={[styles.iconeBadge, { backgroundColor: COLORS.warningTint }]}>
            <Ionicons name="location-outline" size={22} color={COLORS.warning} />
          </View>
          <Text style={styles.textoAcessoRapido}>Locais</Text>
        </TouchableOpacity>
      </View>

      {atalhoRapidoAtivo === 'guias' && (
        <View style={[styles.painelAtalhoRapido, SHADOWS.card]}>
          <View style={styles.cabecalhoPainelAtalho}>
            <Text style={styles.tituloPainelAtalho}>Direitos e guias rápidos</Text>
            <TouchableOpacity onPress={() => setAtalhoRapidoAtivo(null)}>
              <Ionicons name="close" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          {TOPICOS_GUIAS.map((item) => (
            <View key={item.id} style={styles.itemGuiaRapido}>
              <Text style={styles.tituloItemGuia}>{item.titulo}</Text>
              <Text style={styles.textoItemGuia}>{item.resumo}</Text>
            </View>
          ))}
        </View>
      )}

      {atalhoRapidoAtivo === 'respiro' && (
        <View style={[styles.painelAtalhoRapido, SHADOWS.card]}>
          <View style={styles.cabecalhoPainelAtalho}>
            <Text style={styles.tituloPainelAtalho}>Pausa e calma rápida</Text>
            <TouchableOpacity onPress={() => setAtalhoRapidoAtivo(null)}>
              <Ionicons name="close" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.textoMensagemRespiro}>
            {MENSAGENS_RESPIRO[indiceMensagemRespiro]}
          </Text>
          <TouchableOpacity
            style={styles.btnProximaMensagemRespiro}
            onPress={() =>
              setIndiceMensagemRespiro((prev) => (prev + 1) % MENSAGENS_RESPIRO.length)
            }
          >
            <Text style={styles.textoBtnRespiro}>Outra mensagem de apoio</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  acessoRapidoBox: {
    width: '100%',
  },
  acessoRapidoTitulo: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  acessoRapidoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  quadradoAcessoRapido: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 8,
  },
  quadradoAcessoRapidoAtivo: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.bgSoft,
  },
  iconeBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoAcessoRapido: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  painelAtalhoRapido: {
    marginTop: 14,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 16,
    gap: 10,
  },
  cabecalhoPainelAtalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tituloPainelAtalho: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  itemGuiaRapido: {
    backgroundColor: COLORS.bgSoft,
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  tituloItemGuia: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  textoItemGuia: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  textoMensagemRespiro: {
    fontSize: 13,
    color: COLORS.textPrimary,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  btnProximaMensagemRespiro: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.secondaryTint,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  textoBtnRespiro: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.secondary,
  },
});