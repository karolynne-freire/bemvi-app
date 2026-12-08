import React, { useState, useEffect } from 'react';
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
import { addDoc, collection, doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../../../firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import { OPCOES_DIFICULDADE, OPCOES_ESPECIALIDADE } from '../../constants/bemviData';

export default function FormProfissionalScreen({
  profissionalParaEditar,
  onVoltar,
  onSalvoEdicao,
  onCriadoParaAvaliar,
}) {
  const { nome, modoAnonimo } = useAuth();
  const editandoExistente = Boolean(profissionalParaEditar?.id);

  const [nomeProfissional, setNomeProfissional] = useState('');
  const [especialidadeProfissional, setEspecialidadeProfissional] = useState('');
  const [outraEspecialidadeProfissional, setOutraEspecialidadeProfissional] = useState('');
  const [mostrarOpcoesEspecialidade, setMostrarOpcoesEspecialidade] = useState(false);
  const [cidadeProfissional, setCidadeProfissional] = useState('RECIFE-PE');
  const [sobreProfissional, setSobreProfissional] = useState('');
  const [neurodivergenciasProfissional, setNeurodivergenciasProfissional] = useState([]);
  const [outraNeuroProfissional, setOutraNeuroProfissional] = useState('');
  const [erroCadastroProfissional, setErroCadastroProfissional] = useState('');
  const [salvandoProfissional, setSalvandoProfissional] = useState(false);

  useEffect(() => {
    if (!profissionalParaEditar) {
      setNomeProfissional('');
      setEspecialidadeProfissional('');
      setOutraEspecialidadeProfissional('');
      setMostrarOpcoesEspecialidade(false);
      setCidadeProfissional('RECIFE-PE');
      setSobreProfissional('');
      setNeurodivergenciasProfissional([]);
      setOutraNeuroProfissional('');
      setErroCadastroProfissional('');
      return;
    }

    const espAtual = (profissionalParaEditar.especialidade || '').trim();
    const espEncontrada = OPCOES_ESPECIALIDADE.find(
      (item) => item.toLowerCase() === espAtual.toLowerCase() && item !== 'Outros'
    );

    const neurosAtuais = Array.isArray(profissionalParaEditar.neurodivergencias)
      ? profissionalParaEditar.neurodivergencias
      : Array.isArray(profissionalParaEditar.tags)
      ? profissionalParaEditar.tags
      : [];

    const conhecidas = neurosAtuais.filter((tag) =>
      OPCOES_DIFICULDADE.includes(tag.toUpperCase())
    );
    const extras = neurosAtuais.filter(
      (tag) => !OPCOES_DIFICULDADE.includes(tag.toUpperCase())
    );

    setNomeProfissional(profissionalParaEditar.nome || '');
    if (espEncontrada) {
      setEspecialidadeProfissional(espEncontrada);
      setOutraEspecialidadeProfissional('');
    } else if (espAtual) {
      setEspecialidadeProfissional('Outros');
      setOutraEspecialidadeProfissional(espAtual);
    } else {
      setEspecialidadeProfissional('');
      setOutraEspecialidadeProfissional('');
    }

    setMostrarOpcoesEspecialidade(false);
    setCidadeProfissional(profissionalParaEditar.cidade || 'RECIFE-PE');
    setSobreProfissional((profissionalParaEditar.sobre || '').slice(0, 200));
    setNeurodivergenciasProfissional(conhecidas);
    setOutraNeuroProfissional(extras.join(', '));
    setErroCadastroProfissional('');
  }, [profissionalParaEditar]);

  const alternarNeurodivergencia = (item) => {
    setNeurodivergenciasProfissional((prev) =>
      prev.includes(item) ? prev.filter((tag) => tag !== item) : [...prev, item]
    );
    if (erroCadastroProfissional) setErroCadastroProfissional('');
  };

  const handleProximoProfissional = async () => {
    if (salvandoProfissional) return;

    if (!auth.currentUser) {
      setErroCadastroProfissional('Faça login para cadastrar ou editar indicações.');
      return;
    }

    const nomeLimpo = nomeProfissional.trim();
    const especialidadeLimpa =
      especialidadeProfissional === 'Outros'
        ? outraEspecialidadeProfissional.trim()
        : especialidadeProfissional.trim();
    const cidadeLimpa = cidadeProfissional.trim();
    const sobreLimpo = sobreProfissional.trim();
    const outraNeuroLimpa = outraNeuroProfissional.trim().toUpperCase();
    const neurosEspecialista = Array.from(
      new Set([
        ...neurodivergenciasProfissional,
        ...(outraNeuroLimpa
          ? outraNeuroLimpa
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : []),
      ])
    );

    if (!nomeLimpo) {
      setErroCadastroProfissional('Informe o nome do profissional.');
      return;
    }

    if (!especialidadeLimpa) {
      setErroCadastroProfissional(
        especialidadeProfissional === 'Outros'
          ? 'Digite a especialidade do profissional.'
          : 'Selecione uma especialidade.'
      );
      return;
    }

    if (!cidadeLimpa) {
      setErroCadastroProfissional('Informe a cidade do atendimento.');
      return;
    }

    if (neurosEspecialista.length === 0) {
      setErroCadastroProfissional(
        'Selecione ou informe pelo menos uma neurodivergência/especialidade atendida.'
      );
      return;
    }

    if (!sobreLimpo) {
      setErroCadastroProfissional('Preencha o campo sobre o profissional.');
      return;
    }

    setSalvandoProfissional(true);
    setErroCadastroProfissional('');

    try {
      if (editandoExistente && profissionalParaEditar) {
        await updateDoc(doc(db, 'profissionais', profissionalParaEditar.id), {
          nome: nomeLimpo,
          especialidade: especialidadeLimpa,
          cidade: cidadeLimpa.toUpperCase(),
          tags: neurosEspecialista,
          neurodivergencias: neurosEspecialista,
          sobre: sobreLimpo,
          criadoEm: profissionalParaEditar.criadoEm || new Date().toISOString(),
          atualizadoEm: new Date().toISOString(),
        });

        const atualizado = {
          ...profissionalParaEditar,
          nome: nomeLimpo,
          especialidade: especialidadeLimpa,
          cidade: cidadeLimpa.toUpperCase(),
          tags: neurosEspecialista,
          neurodivergencias: neurosEspecialista,
          sobre: sobreLimpo,
        };

        Alert.alert(
          'Informações corrigidas!',
          'Os dados do profissional foram atualizados para todas as mães.'
        );
        onSalvoEdicao(atualizado);
      } else {
        const agoraIso = new Date().toISOString();
        const novoDoc = await addDoc(collection(db, 'profissionais'), {
          uid: auth.currentUser.uid,
          nome: nomeLimpo,
          especialidade: especialidadeLimpa,
          cidade: cidadeLimpa.toUpperCase(),
          tags: neurosEspecialista,
          neurodivergencias: neurosEspecialista,
          sobre: sobreLimpo,
          coracoes: 5,
          relatos: ['ACOLHEDORA', 'PACIENTE', 'HUMANIZADA'],
          indicadoPor: modoAnonimo
            ? 'Mãe atípica (Anônima)'
            : nome.trim() || auth.currentUser.displayName || 'Mãe atípica',
          criadoEm: agoraIso,
          atualizadoEm: agoraIso,
        });

        const registroCriado = {
          id: novoDoc.id,
          uid: auth.currentUser.uid,
          nome: nomeLimpo,
          especialidade: especialidadeLimpa,
          cidade: cidadeLimpa.toUpperCase(),
          tags: neurosEspecialista,
          neurodivergencias: neurosEspecialista,
          sobre: sobreLimpo,
          coracoes: 5,
          relatos: ['ACOLHEDORA', 'PACIENTE', 'HUMANIZADA'],
        };

        onCriadoParaAvaliar(registroCriado);
      }
    } catch (err) {
      console.log('Erro ao salvar/atualizar profissional no Firestore:', err);
      setErroCadastroProfissional('Não foi possível salvar os dados do profissional.');
    } finally {
      setSalvandoProfissional(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView
        style={styles.scrollProfissionais}
        contentContainerStyle={styles.contentProfissionais}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerVoltarProfissional}>
          <TouchableOpacity
            onPress={onVoltar}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="arrow-back" size={26} color="#111" />
          </TouchableOpacity>
          <Text style={styles.tituloAdicionarProfissionais}>
            {editandoExistente ? 'CORRIGIR PROFISSIONAL' : 'ADICIONAR PROFISSIONAIS'}
          </Text>
        </View>

        <View style={styles.campoProfissionalBox}>
          <Text style={styles.labelProfissional}>NOME DO PROFISSIONAL</Text>
          <TextInput
            style={styles.inputProfissionalCinza}
            placeholder="Ex. Dra Ana Paula"
            placeholderTextColor="#555"
            value={nomeProfissional}
            onChangeText={(texto) => {
              setNomeProfissional(texto);
              if (erroCadastroProfissional) setErroCadastroProfissional('');
            }}
          />
        </View>

        <View style={styles.campoProfissionalBox}>
          <Text style={styles.labelProfissional}>ESPECIALIDADE</Text>
          <TouchableOpacity
            style={styles.seletorEspecialidadeCinza}
            onPress={() => setMostrarOpcoesEspecialidade((prev) => !prev)}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.textoSeletorEspecialidade,
                especialidadeProfissional && styles.textoSeletorSelecionado,
              ]}
            >
              {especialidadeProfissional
                ? especialidadeProfissional.toUpperCase()
                : 'SELECIONE'}
            </Text>
            <Ionicons
              name={mostrarOpcoesEspecialidade ? 'chevron-up' : 'chevron-down'}
              size={20}
              color="#222"
            />
          </TouchableOpacity>

          {mostrarOpcoesEspecialidade && (
            <View style={styles.opcoesEspecialidadeLista}>
              {OPCOES_ESPECIALIDADE.map((item) => {
                const ativa = especialidadeProfissional === item;
                return (
                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.opcaoEspecialidadeItem,
                      ativa && styles.opcaoEspecialidadeAtiva,
                    ]}
                    onPress={() => {
                      setEspecialidadeProfissional(item);
                      if (item !== 'Outros') {
                        setOutraEspecialidadeProfissional('');
                      }
                      setMostrarOpcoesEspecialidade(false);
                      if (erroCadastroProfissional) setErroCadastroProfissional('');
                    }}
                  >
                    <Text
                      style={[
                        styles.opcaoEspecialidadeTexto,
                        ativa && styles.opcaoEspecialidadeTextoAtivo,
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {especialidadeProfissional === 'Outros' && (
            <TextInput
              style={[styles.inputProfissionalCinza, styles.inputOutraEspecialidade]}
              placeholder="Digite a especialidade"
              placeholderTextColor="#555"
              value={outraEspecialidadeProfissional}
              onChangeText={(texto) => {
                setOutraEspecialidadeProfissional(texto);
                if (erroCadastroProfissional) setErroCadastroProfissional('');
              }}
            />
          )}
        </View>

        <View style={styles.campoProfissionalBox}>
          <Text style={styles.labelProfissional}>CIDADE</Text>
          <TextInput
            style={styles.inputProfissionalCinza}
            placeholder="RECIFE-PE"
            placeholderTextColor="#555"
            value={cidadeProfissional}
            onChangeText={(texto) => {
              setCidadeProfissional(texto);
              if (erroCadastroProfissional) setErroCadastroProfissional('');
            }}
            autoCapitalize="characters"
          />
        </View>

        <View style={styles.campoProfissionalBox}>
          <Text style={styles.labelProfissional}>SOBRE O PROFISSIONAL</Text>
          <View style={styles.areaSobreCinza}>
            <TextInput
              style={styles.inputSobreMultiline}
              placeholder="FALE SOBRE SUA EXPERIÊNCIA"
              placeholderTextColor="#444"
              value={sobreProfissional}
              onChangeText={(texto) => {
                setSobreProfissional(texto.slice(0, 200));
                if (erroCadastroProfissional) setErroCadastroProfissional('');
              }}
              multiline
              maxLength={200}
              textAlignVertical="top"
            />
            <Text style={styles.contadorCaracteres}>
              {sobreProfissional.length}/200
            </Text>
          </View>
        </View>

        <View style={styles.tiposContainer}>
          <Text style={styles.labelProfissional}>
            NEURODIVERGÊNCIAS / ESPECIALIDADES ATENDIDAS
          </Text>
          <View style={styles.chipsWrapper}>
            {OPCOES_DIFICULDADE.map((opcao) => {
              const selecionado = neurodivergenciasProfissional.includes(opcao);
              return (
                <TouchableOpacity
                  key={opcao}
                  style={[styles.chip, selecionado && styles.chipAtivo]}
                  onPress={() => alternarNeurodivergencia(opcao)}
                >
                  <Text style={[styles.chipTexto, selecionado && styles.chipTextoAtivo]}>
                    {opcao}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.campoProfissionalBox}>
          <Text style={styles.labelProfissional}>
            OUTRA NEURODIVERGÊNCIA / ÁREA (OPCIONAL)
          </Text>
          <TextInput
            style={styles.inputProfissionalCinza}
            placeholder="Ex.: Altas habilidades, dispraxia, linguagem..."
            placeholderTextColor="#555"
            value={outraNeuroProfissional}
            onChangeText={(texto) => {
              setOutraNeuroProfissional(texto);
              if (erroCadastroProfissional) setErroCadastroProfissional('');
            }}
          />
        </View>

        {erroCadastroProfissional ? (
          <Text style={styles.erroProfissionalTexto}>{erroCadastroProfissional}</Text>
        ) : null}

        <TouchableOpacity
          style={[
            styles.btnProximoProfissional,
            salvandoProfissional && styles.btnDesabilitado,
          ]}
          onPress={handleProximoProfissional}
          disabled={salvandoProfissional}
        >
          <Text style={styles.btnProximoProfissionalTexto}>
            {salvandoProfissional
              ? 'SALVANDO...'
              : editandoExistente
              ? 'SALVAR CORREÇÕES'
              : 'PRÓXIMO'}
          </Text>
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
  contentProfissionais: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
  headerVoltarProfissional: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  tituloAdicionarProfissionais: {
    fontSize: 16,
    fontWeight: '400',
    color: '#111',
    letterSpacing: 0.4,
  },
  campoProfissionalBox: {
    marginBottom: 12,
  },
  labelProfissional: {
    fontSize: 11,
    fontWeight: '400',
    color: '#111',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  inputProfissionalCinza: {
    backgroundColor: '#D9D9D9',
    paddingHorizontal: 10,
    paddingVertical: 9,
    fontSize: 13,
    color: '#111',
  },
  inputOutraEspecialidade: {
    marginTop: 6,
  },
  seletorEspecialidadeCinza: {
    backgroundColor: '#D9D9D9',
    paddingHorizontal: 10,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textoSeletorEspecialidade: {
    fontSize: 12,
    color: '#222',
    letterSpacing: 0.4,
  },
  textoSeletorSelecionado: {
    color: '#111',
    fontWeight: '600',
  },
  opcoesEspecialidadeLista: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    marginTop: 4,
  },
  opcaoEspecialidadeItem: {
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  opcaoEspecialidadeAtiva: {
    backgroundColor: '#DCFCE7',
  },
  opcaoEspecialidadeTexto: {
    fontSize: 12,
    color: '#111',
  },
  opcaoEspecialidadeTextoAtivo: {
    fontWeight: '700',
    color: '#166534',
  },
  areaSobreCinza: {
    backgroundColor: '#D9D9D9',
    minHeight: 160,
    padding: 10,
    justifyContent: 'space-between',
  },
  inputSobreMultiline: {
    fontSize: 12,
    color: '#111',
    minHeight: 120,
  },
  contadorCaracteres: {
    alignSelf: 'flex-end',
    fontSize: 11,
    color: '#111',
    marginTop: 4,
  },
  tiposContainer: {
    marginBottom: 14,
    width: '100%',
  },
  chipsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3E5C5B',
    backgroundColor: '#FFF',
  },
  chipAtivo: {
    backgroundColor: '#2E7D32',
    borderColor: '#2E7D32',
  },
  chipTexto: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3E5C5B',
  },
  chipTextoAtivo: {
    color: '#FFF',
  },
  erroProfissionalTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: '#B91C1C',
    marginBottom: 8,
  },
  btnProximoProfissional: {
    backgroundColor: '#199E1F',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 10,
  },
  btnDesabilitado: {
    opacity: 0.65,
  },
  btnProximoProfissionalTexto: {
    fontSize: 15,
    fontWeight: '500',
    color: '#111',
    letterSpacing: 0.5,
  },
});