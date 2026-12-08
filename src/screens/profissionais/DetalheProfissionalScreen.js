import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../../../firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import { RELATOS_PADRAO } from '../../constants/bemviData';
import { COLORS, SHADOWS } from '../../theme/bemviTheme';

export default function DetalheProfissionalScreen({
  profissional,
  onCorrigirDados,
  onSalvoVoltarLista,
}) {
  const { uidLogado } = useAuth();
  const [detalheAtual, setDetalheAtual] = useState(profissional);
  const [relatoExtraInput, setRelatoExtraInput] = useState('');
  const [mostrarInputRelatoExtra, setMostrarInputRelatoExtra] = useState(false);

  useEffect(() => {
    if (profissional) {
      setDetalheAtual({
        ...profissional,
        coracoes: typeof profissional.coracoes === 'number' ? profissional.coracoes : 5,
        relatos:
          Array.isArray(profissional.relatos) && profissional.relatos.length > 0
            ? profissional.relatos
            : ['ACOLHEDORA'],
      });
    }
  }, [profissional]);

  const alvo = detalheAtual || {
    id: 'preview',
    nome: 'Dra. Ana Paula',
    especialidade: 'Psicóloga',
    cidade: 'Recife - PE',
    neurodivergencias: ['TEA'],
    sobre: 'Atendimento acolhedor com experiência em TEA e Desenvolvimento Infantil',
    coracoes: 5,
    relatos: ['ACOLHEDORA', 'PACIENTE', 'HUMANIZADA'],
  };

  const neurodivergenciasDetalhe = Array.isArray(alvo.neurodivergencias)
    ? alvo.neurodivergencias
    : Array.isArray(alvo.tags)
    ? alvo.tags
    : [];

  const relatosSelecionadosDetalhe = Array.isArray(alvo.relatos)
    ? alvo.relatos
    : ['ACOLHEDORA'];

  const listaRelatosExibida = Array.from(
    new Set([...RELATOS_PADRAO, ...relatosSelecionadosDetalhe])
  );

  const notaCoracoesDetalhe = typeof alvo.coracoes === 'number' ? alvo.coracoes : 5;

  const iniciais = (alvo.nome || 'PR')
    .replace(/^(dra?\.?\s+)/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const handleAvaliarCoracoes = async (nivel) => {
    const notaLimitada = Math.max(1, Math.min(5, nivel));
    setDetalheAtual((prev) => (prev ? { ...prev, coracoes: notaLimitada } : prev));

    if (!auth.currentUser || !alvo.id || alvo.id === 'preview') return;

    try {
      await updateDoc(doc(db, 'profissionais', alvo.id), {
        coracoes: notaLimitada,
        atualizadoEm: new Date().toISOString(),
      });
    } catch (err) {
      console.log('Erro ao atualizar corações:', err);
    }
  };

  const alternarRelatoDetalhe = (relatoTag) => {
    setDetalheAtual((prev) => {
      if (!prev) return prev;
      const atuais = Array.isArray(prev.relatos) ? prev.relatos : [];
      const existe = atuais.includes(relatoTag);
      const proximos = existe
        ? atuais.filter((item) => item !== relatoTag)
        : [...atuais, relatoTag];
      return { ...prev, relatos: proximos };
    });
  };

  const adicionarRelatoExtraDetalhe = () => {
    const limpo = relatoExtraInput.trim().toUpperCase();
    if (!limpo) return;
    setDetalheAtual((prev) => {
      if (!prev) return prev;
      const atuais = Array.isArray(prev.relatos) ? prev.relatos : [];
      const proximos = atuais.includes(limpo) ? atuais : [...atuais, limpo];
      return { ...prev, relatos: proximos };
    });
    setRelatoExtraInput('');
    setMostrarInputRelatoExtra(false);
  };

  const handleSalvarDetalheProfissional = async () => {
    if (!alvo?.id || alvo.id === 'preview' || !auth.currentUser) {
      onSalvoVoltarLista();
      return;
    }

    const relatosFinais =
      relatosSelecionadosDetalhe.length > 0
        ? relatosSelecionadosDetalhe
        : ['ACOLHEDORA'];

    try {
      await updateDoc(doc(db, 'profissionais', alvo.id), {
        tags: neurodivergenciasDetalhe,
        neurodivergencias: neurodivergenciasDetalhe,
        coracoes: notaCoracoesDetalhe,
        relatos: relatosFinais,
        atualizadoEm: new Date().toISOString(),
      });

      Alert.alert('Profissional salvo!', 'A indicação foi atualizada para todas as mães.');
      onSalvoVoltarLista();
    } catch (err) {
      console.log('Erro ao salvar detalhes no Firestore:', err);
      Alert.alert('Erro', 'Não foi possível salvar os detalhes da indicação.');
    }
  };

  const handleCompartilharProfissional = async () => {
    const relatosTexto =
      relatosSelecionadosDetalhe.length > 0
        ? `\nRelatos: ${relatosSelecionadosDetalhe.join(', ')}`
        : '';
    const neurosTexto =
      neurodivergenciasDetalhe.length > 0
        ? `\nNeurodivergências: ${neurodivergenciasDetalhe.join(', ')}`
        : '';
    const coracoesTexto = '♥'.repeat(notaCoracoesDetalhe);

    const mensagem = `Indicação BemVi:\n${alvo.nome}\nEspecialidade: ${alvo.especialidade}\nCidade: ${alvo.cidade}${neurosTexto}\nAvaliação: ${coracoesTexto}${relatosTexto}\nSobre: ${
      alvo.sobre || ''
    }`;

    try {
      await Share.share({ message: mensagem });
    } catch (err) {
      console.log('Erro ao compartilhar profissional:', err);
    }
  };

  return (
    <ScrollView
      style={styles.scrollProfissionais}
      contentContainerStyle={styles.contentDetalhe}
      showsVerticalScrollIndicator={false}
    >
      {/* Card Principal do Especialista */}
      <View style={[styles.cardPerfil, SHADOWS.card]}>
        <View style={styles.topAccentBar} />

        <View style={styles.avatarGrande}>
          <Text style={styles.avatarGrandeTexto}>{iniciais || 'PR'}</Text>
        </View>

        <Text style={styles.nomeDetalhe}>{alvo.nome}</Text>
        <Text style={styles.especialidadeDetalhe}>{alvo.especialidade}</Text>

        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.metaTexto}>{alvo.cidade}</Text>
          {neurodivergenciasDetalhe.length > 0 && (
            <>
              <Text style={styles.metaDot}>•</Text>
              <Text style={styles.metaTexto}>{neurodivergenciasDetalhe.join(', ')}</Text>
            </>
          )}
        </View>

        <View style={styles.linhaCoracoes}>
          {[1, 2, 3, 4, 5].map((nivel) => (
            <TouchableOpacity
              key={nivel}
              onPress={() => handleAvaliarCoracoes(nivel)}
              hitSlop={{ top: 6, bottom: 6, left: 3, right: 3 }}
            >
              <Ionicons
                name={nivel <= notaCoracoesDetalhe ? 'heart' : 'heart-outline'}
                size={22}
                color={nivel <= notaCoracoesDetalhe ? COLORS.heart : COLORS.border}
              />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Card Sobre */}
      <View style={[styles.blocoCard, SHADOWS.card]}>
        <View style={styles.headerBloco}>
          <Text style={styles.tituloBloco}>Sobre o atendimento</Text>
          {(!alvo.uid || alvo.uid === uidLogado) && (
            <TouchableOpacity
              onPress={() => onCorrigirDados(alvo)}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Text style={styles.linkAcao}>Corrigir dados</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.textoSobre}>
          {alvo.sobre ||
            'Atendimento acolhedor com experiência em TEA e Desenvolvimento Infantil'}
        </Text>
        {alvo.relatoMae ? (
          <View style={styles.relatoMaeBox}>
            <Text style={styles.relatoMaeLabel}>Relato da mãe que indicou:</Text>
            <Text style={styles.relatoMaeTexto}>"{alvo.relatoMae}"</Text>
          </View>
        ) : null}
      </View>

      {/* Card Destaques / Relatos */}
      <View style={[styles.blocoCard, SHADOWS.card]}>
        <View style={styles.headerBloco}>
          <Text style={styles.tituloBloco}>Pontos destacados pelas mães</Text>
          <TouchableOpacity
            onPress={() => setMostrarInputRelatoExtra((prev) => !prev)}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Text style={styles.linkAcao}>+ Adicionar destaque</Text>
          </TouchableOpacity>
        </View>

        {mostrarInputRelatoExtra && (
          <View style={styles.linhaNovoRelato}>
            <TextInput
              style={styles.inputNovoRelato}
              placeholder="Ex.: Atenciosa, lúdica..."
              placeholderTextColor={COLORS.textMuted}
              value={relatoExtraInput}
              onChangeText={setRelatoExtraInput}
              autoCapitalize="characters"
            />
            <TouchableOpacity
              style={styles.btnConfirmarRelato}
              onPress={adicionarRelatoExtraDetalhe}
            >
              <Text style={styles.btnConfirmarRelatoTexto}>OK</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.pilulasWrap}>
          {listaRelatosExibida.map((relato) => {
            const selecionado = relatosSelecionadosDetalhe.includes(relato);
            return (
              <TouchableOpacity
                key={relato}
                style={[
                  styles.pilulaRelato,
                  selecionado && styles.pilulaRelatoAtiva,
                ]}
                onPress={() => alternarRelatoDetalhe(relato)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.textoPilulaRelato,
                    selecionado && styles.textoPilulaRelatoAtivo,
                  ]}
                >
                  {relato}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Botões de Ação */}
      <View style={styles.acoesRow}>
        <TouchableOpacity
          style={styles.btnSalvar}
          onPress={handleSalvarDetalheProfissional}
          activeOpacity={0.85}
        >
          <Ionicons name="checkmark" size={18} color={COLORS.white} />
          <Text style={styles.btnSalvarTexto}>Salvar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnCompartilhar}
          onPress={handleCompartilharProfissional}
          activeOpacity={0.85}
        >
          <Ionicons name="share-social-outline" size={18} color={COLORS.primary} />
          <Text style={styles.btnCompartilharTexto}>Compartilhar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollProfissionais: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },
  contentDetalhe: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 30,
  },
  cardPerfil: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    alignItems: 'center',
    marginBottom: 14,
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
  avatarGrande: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: COLORS.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarGrandeTexto: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.primary,
  },
  nomeDetalhe: {
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  especialidadeDetalhe: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 5,
    marginTop: 6,
  },
  metaTexto: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  metaDot: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  linhaCoracoes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  blocoCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 14,
  },
  headerBloco: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  tituloBloco: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  linkAcao: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  textoSobre: {
    fontSize: 13,
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  relatoMaeBox: {
    marginTop: 12,
    backgroundColor: COLORS.bgSoft,
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  relatoMaeLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 3,
  },
  relatoMaeTexto: {
    fontSize: 13,
    fontStyle: 'italic',
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
  linhaNovoRelato: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  inputNovoRelato: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  btnConfirmarRelato: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  btnConfirmarRelatoTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
  pilulasWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pilulaRelato: {
    backgroundColor: COLORS.bgSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  pilulaRelatoAtiva: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  textoPilulaRelato: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  textoPilulaRelatoAtivo: {
    color: COLORS.white,
  },
  acoesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  btnSalvar: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnSalvarTexto: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
  btnCompartilhar: {
    flex: 1.2,
    backgroundColor: COLORS.primaryTint,
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnCompartilharTexto: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
});