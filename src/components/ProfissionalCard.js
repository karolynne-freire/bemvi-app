import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COR_CORACAO_VERMELHO } from '../constants/bemviData';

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
  const destaqueCard =
    (Array.isArray(prof.relatos) && prof.relatos[0]) || prof.sobre || '';
  const podeGerenciar = !prof.uid || prof.uid === uidLogado;

  return (
    <View style={modoSalvos ? styles.blocoSalvo : styles.blocoCatalogo}>
      <View style={styles.linhaCard}>
        <View style={styles.iconeProfissionalEsquerda}>
          <Ionicons name="person" size={modoSalvos ? 54 : 56} color="#000" />
          <View style={styles.badgeFolhaProfissional} />
        </View>

        <View style={styles.balaoCinzaProfissional}>
          <Text style={styles.textoBalaoProfissional}>
            {(prof.nome || '').toUpperCase()}
          </Text>
          <Text style={styles.textoBalaoProfissional}>
            {(prof.especialidade || '').toUpperCase()}
          </Text>
          <Text style={styles.textoBalaoProfissional}>
            {(prof.cidade || '').toUpperCase()}
          </Text>
          {neurosProf.length > 0 && (
            <Text style={styles.textoBalaoProfissional}>
              {modoSalvos
                ? `ESPECIALIDADE: ${neurosProf.join(', ').toUpperCase()}`
                : neurosProf.join(', ').toUpperCase()}
            </Text>
          )}
          <Text style={styles.textoBalaoProfissional}>
            {(modoSalvos ? prof.sobre || '' : destaqueCard).toUpperCase()}
          </Text>

          <View style={styles.linhaCoracoesProfissional}>
            {[1, 2, 3, 4, 5].map((nivel) => (
              <TouchableOpacity
                key={nivel}
                onPress={() => onAvaliar(prof.id, nivel)}
                hitSlop={{ top: 6, bottom: 6, left: 3, right: 3 }}
              >
                <Ionicons
                  name={nivel <= notaCoracoes ? 'heart' : 'heart-outline'}
                  size={18}
                  color={
                    nivel <= notaCoracoes ? COR_CORACAO_VERMELHO : '#9CA3AF'
                  }
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={styles.btnSetaDetalheProfissional}
          onPress={() => onAbrirDetalhe(prof)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Ver detalhe do profissional"
        >
          <Ionicons name="arrow-forward" size={24} color="#111" />
        </TouchableOpacity>
      </View>

      {podeGerenciar && (
        <View style={styles.acoesCardProfissionalRow}>
          <TouchableOpacity
            style={styles.btnEditarProfissionalSalvo}
            onPress={() => onEditar(prof)}
            activeOpacity={0.8}
          >
            <Text style={styles.btnEditarProfissionalSalvoTexto}>EDITAR</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnExcluirProfissionalSalvo}
            onPress={() => onExcluir(prof)}
            activeOpacity={0.8}
          >
            <Text style={styles.btnExcluirProfissionalSalvoTexto}>EXCLUIR</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  blocoCatalogo: {
    marginBottom: 18,
  },
  blocoSalvo: {
    marginBottom: 22,
  },
  linhaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconeProfissionalEsquerda: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badgeFolhaProfissional: {
    position: 'absolute',
    right: 6,
    top: 26,
    width: 11,
    height: 7,
    borderRadius: 6,
    backgroundColor: '#000',
    transform: [{ rotate: '35deg' }],
  },
  balaoCinzaProfissional: {
    flex: 1,
    backgroundColor: '#D9D9D9',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  textoBalaoProfissional: {
    fontSize: 12,
    fontWeight: '500',
    color: '#111',
    lineHeight: 16,
    letterSpacing: 0.3,
  },
  linhaCoracoesProfissional: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  btnSetaDetalheProfissional: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  acoesCardProfissionalRow: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  btnEditarProfissionalSalvo: {
    backgroundColor: '#3E5C5B',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  btnEditarProfissionalSalvoTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  btnExcluirProfissionalSalvo: {
    backgroundColor: '#B91C1C',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 18,
  },
  btnExcluirProfissionalSalvoTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFF',
    letterSpacing: 0.5,
  },
});