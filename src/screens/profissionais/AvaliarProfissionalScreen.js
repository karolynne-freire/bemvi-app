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
import { COR_CORACAO_VERMELHO, DESTAQUES_AVALIACAO } from '../../constants/bemviData';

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
    nome: 'DRA ANA PAULA',
    especialidade: 'PSICÓLOGA',
    cidade: 'RECIFE-PE',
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
        contentContainerStyle={styles.contentAvaliarProfissional}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerVoltarProfissional}>
          <TouchableOpacity
            onPress={onVoltarFormulario}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="arrow-back" size={26} color="#111" />
          </TouchableOpacity>
          <Text style={styles.tituloAvaliarProfissional}>AVALIAR PROFISSIONAL</Text>
        </View>

        <View style={styles.cartaoResumoAvaliacao}>
          <View style={styles.iconeProfissionalEsquerda}>
            <Ionicons name="person" size={54} color="#000" />
            <View style={styles.badgeFolhaProfissional} />
          </View>
          <View style={styles.infoResumoAvaliacao}>
            <Text style={styles.textoResumoAvaliacao}>
              {(alvo.nome || '').toUpperCase()}
            </Text>
            <Text style={styles.textoResumoAvaliacao}>
              {(alvo.especialidade || '').toUpperCase()} ·{' '}
              {(alvo.cidade || '').toUpperCase()}
            </Text>
            {neurosAlvo.length > 0 && (
              <Text style={styles.textoResumoAvaliacao}>
                {neurosAlvo.join(', ').toUpperCase()}
              </Text>
            )}
            <Text style={styles.textoResumoAvaliacao}>
              {(
                (Array.isArray(alvo.relatos) && alvo.relatos[0]) ||
                'ACOLHEDORA'
              ).toUpperCase()}
            </Text>
          </View>
        </View>

        <Text style={styles.tituloExperienciaAvaliacao}>COMO FOI SUA EXPERIÊNCIA?</Text>
        <Text style={styles.subtituloCoracoesAvaliacao}>
          TOQUE NOS CORAÇÕES PARA AVALIAR
        </Text>

        <View style={styles.linhaCoracoesAvaliacao}>
          {[1, 2, 3, 4, 5].map((nivel) => {
            const ativo = nivel <= coracoesAvaliacao;
            return (
              <TouchableOpacity
                key={nivel}
                onPress={() => setCoracoesAvaliacao(nivel)}
                hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                accessibilityLabel={`Avaliar com ${nivel} ${
                  nivel === 1 ? 'coração' : 'corações'
                }`}
              >
                <Ionicons
                  name={ativo ? 'heart' : 'heart-outline'}
                  size={40}
                  color={ativo ? COR_CORACAO_VERMELHO : '#9CA3AF'}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.tituloDestaqueAvaliacao}>O QUE MAIS SE DESTACOU?</Text>
        <View style={styles.gradeDestaquesAvaliacao}>
          {DESTAQUES_AVALIACAO.map((tag) => {
            const selecionado = destaquesAvaliacao.includes(tag);
            return (
              <TouchableOpacity
                key={tag}
                style={[
                  styles.pilulaDestaqueAvaliacao,
                  selecionado
                    ? styles.pilulaDestaqueAtiva
                    : styles.pilulaDestaqueInativa,
                ]}
                onPress={() => alternarDestaque(tag)}
                activeOpacity={0.85}
              >
                <Text style={styles.textoPilulaDestaque}>{tag}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.labelRelatoAvaliacao}>SEU RELATO</Text>
        <View style={styles.caixaRelatoAvaliacao}>
          <TextInput
            style={styles.inputRelatoAvaliacao}
            placeholder="Conte como foi o atendimento e o que outras mães deveriam saber."
            placeholderTextColor="#222"
            value={relatoAvaliacao}
            onChangeText={(texto) => setRelatoAvaliacao(texto.slice(0, 200))}
            multiline
            maxLength={200}
            textAlignVertical="top"
          />
          <Text style={styles.contadorRelatoAvaliacao}>
            {relatoAvaliacao.length}/200
          </Text>
        </View>
        <Text style={styles.ajudaRelatoAvaliacao}>
          Seu relato ajuda outras mães a encontrarem acolhimento.
        </Text>

        <TouchableOpacity
          style={styles.btnConcluirIndicacao}
          onPress={handleConcluirIndicacao}
          activeOpacity={0.85}
        >
          <Text style={styles.btnConcluirIndicacaoTexto}>CONCLUIR INDICAÇÃO</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollProfissionais: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  contentAvaliarProfissional: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 24,
  },
  headerVoltarProfissional: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  tituloAvaliarProfissional: {
    fontSize: 18,
    fontWeight: '400',
    color: '#111',
    letterSpacing: 0.4,
  },
  cartaoResumoAvaliacao: {
    backgroundColor: '#D9D9D9',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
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
  infoResumoAvaliacao: {
    flex: 1,
  },
  textoResumoAvaliacao: {
    fontSize: 11,
    fontWeight: '500',
    color: '#111',
    lineHeight: 15,
    letterSpacing: 0.3,
  },
  tituloExperienciaAvaliacao: {
    fontSize: 12,
    fontWeight: '500',
    color: '#111',
    letterSpacing: 0.4,
  },
  subtituloCoracoesAvaliacao: {
    fontSize: 10,
    fontWeight: '400',
    color: '#4B5563',
    letterSpacing: 0.3,
    marginTop: 2,
    marginBottom: 10,
  },
  linhaCoracoesAvaliacao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    marginBottom: 16,
  },
  tituloDestaqueAvaliacao: {
    fontSize: 12,
    fontWeight: '500',
    color: '#111',
    letterSpacing: 0.4,
    marginBottom: 10,
  },
  gradeDestaquesAvaliacao: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  pilulaDestaqueAvaliacao: {
    borderRadius: 14,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  pilulaDestaqueAtiva: {
    backgroundColor: '#7A9FB2',
  },
  pilulaDestaqueInativa: {
    backgroundColor: '#D9D9D9',
  },
  textoPilulaDestaque: {
    fontSize: 11,
    fontWeight: '500',
    color: '#111',
    letterSpacing: 0.4,
  },
  labelRelatoAvaliacao: {
    fontSize: 12,
    fontWeight: '500',
    color: '#111',
    letterSpacing: 0.4,
    marginBottom: 8,
  },
  caixaRelatoAvaliacao: {
    backgroundColor: '#D9D9D9',
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 112,
    justifyContent: 'space-between',
  },
  inputRelatoAvaliacao: {
    fontSize: 12,
    color: '#111',
    minHeight: 74,
  },
  contadorRelatoAvaliacao: {
    alignSelf: 'flex-end',
    fontSize: 10,
    color: '#111',
    marginTop: 4,
  },
  ajudaRelatoAvaliacao: {
    fontSize: 10,
    color: '#4B5563',
    marginTop: 6,
    marginBottom: 16,
  },
  btnConcluirIndicacao: {
    backgroundColor: '#19D424',
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnConcluirIndicacaoTexto: {
    fontSize: 15,
    fontWeight: '500',
    color: '#111',
    letterSpacing: 0.5,
  },
});