import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../../../firebaseConfig';
import { DESTAQUES_AVALIACAO } from '../../constants/bemviData';
import { COLORS, SHADOWS } from '../../theme/bemviTheme';

export default function AvaliarProfissionalScreen({
  profissionalAvaliado,
  onVoltarFormulario,
  onConcluido,
}) {
  const [coracoesAvaliacao, setCoracoesAvaliacao] = useState(5);
  const [destaquesAvaliacao, setDestaquesAvaliacao] = useState([
    'ACOLHEDORA',
    'PACIENTE',
    'HUMANIZADA',
  ]);
  const [relatoAvaliacao, setRelatoAvaliacao] = useState('');

  const alvo = profissionalAvaliado || {
    id: 'avaliacao-preview',
    nome: 'Dra. Ana Paula',
    especialidade: 'Psicóloga',
    cidade: 'Recife - PE',
    neurodivergencias: ['TEA'],
    sobre: 'Atendimento acolhedor com experiência em TEA e Desenvolvimento Infantil',
    coracoes: 5,
    relatos: ['ACOLHEDORA'],
  };

  const neurosAlvo = Array.isArray(alvo.neurodivergencias)
    ? alvo.neurodivergencias
    : Array.isArray(alvo.tags)
    ? alvo.tags
    : [];

  const iniciais = (alvo.nome || 'PR')
    .replace(/^(dra?\.?\s+)/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const alternarDestaque = (tag) => {
    setDestaquesAvaliacao((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleConcluirIndicacao = async () => {
    if (!alvo?.id || alvo.id === 'avaliacao-preview' || !auth.currentUser) {
      onConcluido(alvo);
      return;
    }

    const relatoLimpo = relatoAvaliacao.trim();
    const destaquesFinais =
      destaquesAvaliacao.length > 0 ? destaquesAvaliacao : ['ACOLHEDORA'];
    const notaFinal = Math.max(1, Math.min(5, coracoesAvaliacao));

    try {
      await updateDoc(doc(db, 'profissionais', alvo.id), {
        coracoes: notaFinal,
        relatos: destaquesFinais,
        relatoMae: relatoLimpo,
        sobre: alvo.sobre || relatoLimpo,
        atualizadoEm: new Date().toISOString(),
      });

      const atualizado = {
        ...alvo,
        coracoes: notaFinal,
        relatos: destaquesFinais,
        relatoMae: relatoLimpo,
        sobre: alvo.sobre || relatoLimpo,
      };

      Alert.alert(
        'Indicação concluída!',
        `Avaliação de ${notaFinal} ${
          notaFinal === 1 ? 'coração' : 'corações'
        } salva para outras mães verem.`
      );
      onConcluido(atualizado);
    } catch (err) {
      console.log('Erro ao concluir indicação no Firestore:', err);
      Alert.alert('Erro', 'Não foi possível concluir a indicação.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView
        style={styles.scrollProfissionais}
        contentContainerStyle={styles.contentAvaliar}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={onVoltarFormulario}
            style={styles.backBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.tituloSecao}>Avaliar Profissional</Text>
            <Text style={styles.subtituloSecao}>
              Sua experiência ajuda outras mães a encontrarem acolhimento.
            </Text>
          </View>
        </View>

        {/* Resumo do profissional */}
        <View style={[styles.cartaoResumo, SHADOWS.card]}>
          <View style={styles.avatarIniciais}>
            <Text style={styles.avatarIniciaisTexto}>{iniciais || 'PR'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.resumoNome}>{alvo.nome}</Text>
            <Text style={styles.resumoEspecialidade}>
              {alvo.especialidade} • {alvo.cidade}
            </Text>
            {neurosAlvo.length > 0 && (
              <Text style={styles.resumoTags}>{neurosAlvo.join(', ')}</Text>
            )}
          </View>
        </View>

        {/* Card de avaliação */}
        <View style={[styles.cardForm, SHADOWS.card]}>
          <Text style={styles.labelSecao}>Como foi sua experiência?</Text>
          <Text style={styles.ajudaTexto}>Toque nos corações para avaliar</Text>

          <View style={styles.linhaCoracoes}>
            {[1, 2, 3, 4, 5].map((nivel) => {
              const ativo = nivel <= coracoesAvaliacao;
              return (
                <TouchableOpacity
                  key={nivel}
                  onPress={() => setCoracoesAvaliacao(nivel)}
                  hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                >
                  <Ionicons
                    name={ativo ? 'heart' : 'heart-outline'}
                    size={38}
                    color={ativo ? COLORS.heart : COLORS.border}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.labelSecao}>O que mais se destacou?</Text>
          <View style={styles.gradeDestaques}>
            {DESTAQUES_AVALIACAO.map((tag) => {
              const selecionado = destaquesAvaliacao.includes(tag);
              return (
                <TouchableOpacity
                  key={tag}
                  style={[
                    styles.pilulaDestaque,
                    selecionado && styles.pilulaDestaqueAtiva,
                  ]}
                  onPress={() => alternarDestaque(tag)}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[
                      styles.textoPilulaDestaque,
                      selecionado && styles.textoPilulaDestaqueAtivo,
                    ]}
                  >
                    {tag}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.labelSecao}>Seu relato complementar</Text>
          <View style={styles.caixaRelato}>
            <TextInput
              style={styles.inputRelato}
              placeholder="Conte como foi o atendimento e o que outras mães deveriam saber..."
              placeholderTextColor={COLORS.textMuted}
              value={relatoAvaliacao}
              onChangeText={(texto) => setRelatoAvaliacao(texto.slice(0, 200))}
              multiline
              maxLength={200}
              textAlignVertical="top"
            />
            <Text style={styles.contadorRelato}>{relatoAvaliacao.length}/200</Text>
          </View>

          <TouchableOpacity
            style={styles.btnConcluir}
            onPress={handleConcluirIndicacao}
            activeOpacity={0.85}
          >
            <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.white} />
            <Text style={styles.btnConcluirTexto}>Concluir Indicação</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollProfissionais: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },
  contentAvaliar: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 30,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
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
  cartaoResumo: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  avatarIniciais: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarIniciaisTexto: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  resumoNome: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  resumoEspecialidade: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 2,
  },
  resumoTags: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  cardForm: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
  labelSecao: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  ajudaTexto: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  linhaCoracoes: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: COLORS.bgSoft,
    borderRadius: 14,
    paddingVertical: 12,
    marginBottom: 18,
  },
  gradeDestaques: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
    marginBottom: 18,
  },
  pilulaDestaque: {
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 14,
    backgroundColor: COLORS.bgSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pilulaDestaqueAtiva: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  textoPilulaDestaque: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  textoPilulaDestaqueAtivo: {
    color: COLORS.white,
  },
  caixaRelato: {
    backgroundColor: COLORS.bgApp,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    minHeight: 110,
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 16,
  },
  inputRelato: {
    fontSize: 14,
    color: COLORS.textPrimary,
    minHeight: 74,
  },
  contadorRelato: {
    alignSelf: 'flex-end',
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  btnConcluir: {
    backgroundColor: COLORS.secondary,
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnConcluirTexto: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
});