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
import { COR_CORACAO_VERMELHO, RELATOS_PADRAO } from '../../constants/bemviData';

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
    nome: 'DRA ANA PAULA',
    especialidade: 'PSICOLOGA',
    cidade: 'RECIFE-PE',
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
  const destaqueRelatoCabecalho = relatosSelecionadosDetalhe[0] || 'ACOLHEDORA';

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

    const mensagem = `Indicação Bemvi:\n${(alvo.nome || '').toUpperCase()}\nEspecialidade: ${(
      alvo.especialidade || ''
    ).toUpperCase()}\nCidade: ${(alvo.cidade || '').toUpperCase()}${neurosTexto}\nAvaliação: ${coracoesTexto}${relatosTexto}\nSobre: ${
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
      contentContainerStyle={styles.contentDetalheProfissional}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topoDetalheProfissional}>
        <View style={styles.iconeProfissionalEsquerda}>
          <Ionicons name="person" size={62} color="#000" />
          <View style={styles.badgeFolhaDetalhe} />
        </View>

        <View style={styles.balaoDetalheProfissional}>
          <Text style={styles.textoBalaoDetalhe}>
            {(alvo.nome || '').toUpperCase()}
          </Text>
          <Text style={styles.textoBalaoDetalhe}>
            {(alvo.especialidade || '').toUpperCase()}
          </Text>
          <Text style={styles.textoBalaoDetalhe}>
            {(alvo.cidade || '').toUpperCase()}
          </Text>
          {neurodivergenciasDetalhe.length > 0 && (
            <Text style={styles.textoBalaoDetalhe}>
              {neurodivergenciasDetalhe.join(', ').toUpperCase()}
            </Text>
          )}
          <Text style={styles.textoBalaoDetalhe}>
            {destaqueRelatoCabecalho.toUpperCase()}
          </Text>

          <View style={styles.linhaCoracoesDetalhe}>
            {[1, 2, 3, 4, 5].map((nivel) => (
              <TouchableOpacity
                key={nivel}
                onPress={() => handleAvaliarCoracoes(nivel)}
                hitSlop={{ top: 6, bottom: 6, left: 3, right: 3 }}
              >
                <Ionicons
                  name={nivel <= notaCoracoesDetalhe ? 'heart' : 'heart-outline'}
                  size={19}
                  color={
                    nivel <= notaCoracoesDetalhe ? COR_CORACAO_VERMELHO : '#9CA3AF'
                  }
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.blocoSobreDetalhe}>
        <View style={styles.relatosHeaderRow}>
          <Text style={styles.tituloSobreDetalhe}>Sobre</Text>
          {(!alvo.uid || alvo.uid === uidLogado) && (
            <TouchableOpacity
              onPress={() => onCorrigirDados(alvo)}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Text style={styles.linkAdicionarRelato}>Corrigir dados</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.textoSobreDetalhe}>
          {alvo.sobre ||
            'Atendimento acolhedor com experiência em TEA e Desenvolvimento Infantil'}
        </Text>
      </View>

      <View style={styles.secaoRelatosDetalhe}>
        <View style={styles.relatosHeaderRow}>
          <Text style={styles.tituloRelatosDetalhe}>Relatos</Text>
          <TouchableOpacity
            onPress={() => setMostrarInputRelatoExtra((prev) => !prev)}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Text style={styles.linkAdicionarRelato}>+ relato</Text>
          </TouchableOpacity>
        </View>

        {mostrarInputRelatoExtra && (
          <View style={styles.linhaNovoRelato}>
            <TextInput
              style={styles.inputNovoRelato}
              placeholder="Ex.: ATENCIOSA"
              placeholderTextColor="#666"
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

        <View style={styles.pilulasRelatosColuna}>
          {listaRelatosExibida.map((relato) => {
            const selecionado = relatosSelecionadosDetalhe.includes(relato);
            return (
              <TouchableOpacity
                key={relato}
                style={[
                  styles.pilulaRelatoAzul,
                  !selecionado && styles.pilulaRelatoInativa,
                ]}
                onPress={() => alternarRelatoDetalhe(relato)}
                activeOpacity={0.8}
              >
                <Text style={styles.textoPilulaRelato}>{relato}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.acoesDetalheRow}>
        <TouchableOpacity
          style={styles.btnSalvarDetalhe}
          onPress={handleSalvarDetalheProfissional}
        >
          <Text style={styles.btnSalvarDetalheTexto}>SALVAR</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnCompartilharDetalhe}
          onPress={handleCompartilharProfissional}
        >
          <Text style={styles.btnCompartilharDetalheTexto}>COMPARTILHAR</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollProfissionais: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  contentDetalheProfissional: {
    paddingHorizontal: 22,
    paddingTop: 6,
    paddingBottom: 24,
  },
  topoDetalheProfissional: {
    alignItems: 'center',
    marginBottom: 18,
  },
  iconeProfissionalEsquerda: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badgeFolhaDetalhe: {
    position: 'absolute',
    right: 4,
    top: 28,
    width: 12,
    height: 8,
    borderRadius: 6,
    backgroundColor: '#000',
    transform: [{ rotate: '35deg' }],
  },
  balaoDetalheProfissional: {
    width: '54%',
    minWidth: 165,
    backgroundColor: '#D9D9D9',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 4,
  },
  textoBalaoDetalhe: {
    fontSize: 11,
    fontWeight: '500',
    color: '#111',
    lineHeight: 15,
    letterSpacing: 0.3,
  },
  linhaCoracoesDetalhe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  blocoSobreDetalhe: {
    backgroundColor: '#D9D9D9',
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 125,
    marginBottom: 16,
  },
  tituloSobreDetalhe: {
    fontSize: 12,
    fontWeight: '400',
    color: '#111',
    marginBottom: 14,
  },
  textoSobreDetalhe: {
    fontSize: 12,
    fontWeight: '400',
    color: '#111',
    lineHeight: 17,
    paddingHorizontal: 14,
  },
  secaoRelatosDetalhe: {
    marginBottom: 22,
  },
  relatosHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  tituloRelatosDetalhe: {
    fontSize: 14,
    fontWeight: '400',
    color: '#111',
  },
  linkAdicionarRelato: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3E5C5B',
  },
  linhaNovoRelato: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  inputNovoRelato: {
    flex: 1,
    backgroundColor: '#EFECE2',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    color: '#111',
  },
  btnConfirmarRelato: {
    backgroundColor: '#7A9FB2',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  btnConfirmarRelatoTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111',
  },
  pilulasRelatosColuna: {
    gap: 10,
  },
  pilulaRelatoAzul: {
    backgroundColor: '#7A9FB2',
    borderRadius: 14,
    paddingVertical: 9,
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
  },
  pilulaRelatoInativa: {
    opacity: 0.45,
  },
  textoPilulaRelato: {
    fontSize: 13,
    fontWeight: '400',
    color: '#111',
    letterSpacing: 0.5,
  },
  acoesDetalheRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  btnSalvarDetalhe: {
    flex: 1,
    backgroundColor: '#199E1F',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSalvarDetalheTexto: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111',
    letterSpacing: 0.5,
  },
  btnCompartilharDetalhe: {
    flex: 1.35,
    backgroundColor: '#C5A55A',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnCompartilharDetalheTexto: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111',
    letterSpacing: 0.5,
  },
});