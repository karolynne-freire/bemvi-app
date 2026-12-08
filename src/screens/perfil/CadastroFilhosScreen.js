import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { OPCOES_DIFICULDADE } from '../../constants/bemviData';
import {
  criarFilhoVazio,
  formatarDataBR,
  validarDataNascimentoBR,
} from '../../utils/dateUtils';
import { COLORS, SHADOWS } from '../../theme/bemviTheme';

export default function CadastroFilhosScreen({
  editandoFilhosPeloPerfil,
  onConcluir,
}) {
  const {
    nome,
    filhos,
    setFilhos,
    modoAnonimo,
    cadastrouMaeAtipica,
    persistirDadosPerfil,
  } = useAuth();

  const adicionarFilho = () => {
    setFilhos((prev) => [...prev, criarFilhoVazio()]);
  };

  const removerFilho = (id) => {
    setFilhos((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((item) => item.id !== id);
    });
  };

  const atualizarCampoFilho = (id, campo, valor) => {
    setFilhos((prev) =>
      prev.map((filho) => {
        if (filho.id !== id) return filho;

        if (campo === 'dataNascimento') {
          const dataFormatada = formatarDataBR(valor);
          const validacao = validarDataNascimentoBR(dataFormatada);

          return {
            ...filho,
            dataNascimento: dataFormatada,
            erroDataNascimento: validacao.erro,
            idade: validacao.valida ? validacao.idade : '',
          };
        }

        return { ...filho, [campo]: valor };
      })
    );
  };

  const alternarDificuldadeFilho = (id, dificuldade) => {
    setFilhos((prev) =>
      prev.map((filho) => {
        if (filho.id !== id) return filho;
        const existe = filho.dificuldades.includes(dificuldade);
        const novasDificuldades = existe
          ? filho.dificuldades.filter((item) => item !== dificuldade)
          : [...filho.dificuldades, dificuldade];
        return { ...filho, dificuldades: novasDificuldades };
      })
    );
  };

  const handleSalvarFilhos = async () => {
    const filhosComDataInvalida = filhos.filter((f) => {
      const temConteudo =
        (f.nome || '').trim().length > 0 || (f.dataNascimento || '').trim().length > 0;
      if (!temConteudo || !(f.dataNascimento || '').trim()) return false;
      return !validarDataNascimentoBR(f.dataNascimento).valida;
    });

    if (filhosComDataInvalida.length > 0) {
      setFilhos((prev) =>
        prev.map((f) => {
          if (!(f.dataNascimento || '').trim()) return f;
          const res = validarDataNascimentoBR(f.dataNascimento);
          return { ...f, erroDataNascimento: res.erro };
        })
      );
      Alert.alert(
        'Data inválida',
        'Corrija a data de nascimento: ela não pode ser maior que a data atual.'
      );
      return;
    }

    const filhosValidos = filhos.filter((f) => f.nome.trim().length > 0);

    if (filhosValidos.length === 0) {
      Alert.alert(
        'Atenção',
        'Informe pelo menos o nome de um filho ou toque em "Pular por agora".'
      );
      return;
    }

    const dadosFormatados = filhosValidos.map((f) => {
      const validacao = validarDataNascimentoBR(f.dataNascimento);
      return {
        id: f.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        nome: f.nome.trim(),
        dataNascimento: f.dataNascimento.trim(),
        erroDataNascimento: '',
        idade: f.idade.trim() || validacao.idade,
        dificuldades: f.dificuldades,
        outraDificuldade: f.outraDificuldade.trim(),
      };
    });

    setFilhos(dadosFormatados);
    await persistirDadosPerfil(dadosFormatados, nome, modoAnonimo, cadastrouMaeAtipica);

    Alert.alert('Tudo certo!', `${dadosFormatados.length} filho(a)(s) registrado(s) com sucesso.`);
    onConcluir(
      editandoFilhosPeloPerfil
        ? 'perfil'
        : cadastrouMaeAtipica
        ? 'bem_vindo_mae'
        : 'inicio'
    );
  };

  return (
    <SafeAreaView style={styles.containerFilhos}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollFilhos}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.loginContent}>
            <Text style={styles.loginTitle}>Seus Filhos</Text>
            <Text style={styles.loginSubtitle}>
              {nome ? `${nome.trim()}, adicione` : 'Adicione'} quantos filhos precisar, com
              data de nascimento, idade e neurodivergências.
            </Text>

            {filhos.map((filho, index) => (
              <View key={filho.id} style={[styles.cardFilho, SHADOWS.card]}>
                <View style={styles.cardFilhoHeader}>
                  <Text style={styles.cardFilhoTitulo}>Filho(a) {index + 1}</Text>
                  {filhos.length > 1 && (
                    <TouchableOpacity
                      onPress={() => removerFilho(filho.id)}
                      style={styles.btnRemoverFilho}
                    >
                      <Ionicons name="trash-outline" size={16} color={COLORS.error} />
                      <Text style={styles.textoRemoverFilho}>Remover</Text>
                    </TouchableOpacity>
                  )}
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Nome do(a) filho(a)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ex.: Lucas"
                    placeholderTextColor={COLORS.textMuted}
                    value={filho.nome}
                    onChangeText={(texto) => atualizarCampoFilho(filho.id, 'nome', texto)}
                  />
                </View>

                <View style={styles.linhaDataIdade}>
                  <View style={styles.colunaData}>
                    <Text style={styles.inputLabel}>Data de nascimento</Text>
                    <TextInput
                      style={[
                        styles.input,
                        filho.erroDataNascimento ? styles.inputErroBorda : null,
                      ]}
                      placeholder="DD/MM/AAAA"
                      placeholderTextColor={COLORS.textMuted}
                      value={filho.dataNascimento}
                      onChangeText={(texto) =>
                        atualizarCampoFilho(filho.id, 'dataNascimento', texto)
                      }
                      keyboardType="number-pad"
                      maxLength={10}
                    />
                    {filho.erroDataNascimento ? (
                      <Text style={styles.textoErroCampo}>{filho.erroDataNascimento}</Text>
                    ) : null}
                  </View>

                  <View style={styles.colunaIdade}>
                    <Text style={styles.inputLabel}>Idade</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Ex.: 7 anos"
                      placeholderTextColor={COLORS.textMuted}
                      value={filho.idade}
                      onChangeText={(texto) => atualizarCampoFilho(filho.id, 'idade', texto)}
                    />
                  </View>
                </View>

                <View style={styles.tiposContainer}>
                  <Text style={styles.inputLabel}>Identificação / Neurodivergências</Text>
                  <View style={styles.chipsWrapper}>
                    {OPCOES_DIFICULDADE.map((opcao) => {
                      const selecionado = filho.dificuldades.includes(opcao);
                      return (
                        <TouchableOpacity
                          key={opcao}
                          style={[styles.chip, selecionado && styles.chipAtivo]}
                          onPress={() => alternarDificuldadeFilho(filho.id, opcao)}
                        >
                          <Text style={[styles.chipTexto, selecionado && styles.chipTextoAtivo]}>
                            {opcao}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Outra dificuldade / observação (opcional)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ex.: Dislexia, seletividade alimentar, fala..."
                    placeholderTextColor={COLORS.textMuted}
                    value={filho.outraDificuldade}
                    onChangeText={(texto) =>
                      atualizarCampoFilho(filho.id, 'outraDificuldade', texto)
                    }
                  />
                </View>
              </View>
            ))}

            <TouchableOpacity style={styles.btnAdicionarFilho} onPress={adicionarFilho}>
              <Ionicons name="add-circle-outline" size={20} color={COLORS.primary} />
              <Text style={styles.btnAdicionarFilhoTexto}>Adicionar outro filho</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.btnLogin} onPress={handleSalvarFilhos}>
              <Text style={styles.btnLoginText}>Salvar e continuar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.btnVoltar}
              onPress={() =>
                onConcluir(
                  editandoFilhosPeloPerfil
                    ? 'perfil'
                    : cadastrouMaeAtipica
                    ? 'bem_vindo_mae'
                    : 'inicio'
                )
              }
            >
              <Text style={styles.btnVoltarText}>
                {editandoFilhosPeloPerfil ? '← Voltar ao perfil' : 'Pular por agora'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  containerFilhos: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
    paddingHorizontal: 20,
  },
  scrollFilhos: {
    flexGrow: 1,
    paddingTop: Platform.OS === 'android' ? 40 : 20,
    paddingBottom: 36,
  },
  loginContent: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  loginTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  loginSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 20,
    lineHeight: 20,
  },
  cardFilho: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
  },
  cardFilhoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardFilhoTitulo: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
  },
  btnRemoverFilho: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  textoRemoverFilho: {
    fontSize: 12,
    color: COLORS.error,
    fontWeight: '600',
  },
  linhaDataIdade: {
    flexDirection: 'row',
    gap: 10,
  },
  colunaData: {
    flex: 1.4,
  },
  colunaIdade: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: 14,
    width: '100%',
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.bgApp,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  inputErroBorda: {
    borderColor: COLORS.error,
    backgroundColor: COLORS.errorTint,
  },
  textoErroCampo: {
    fontSize: 12,
    color: COLORS.error,
    fontWeight: '600',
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
    marginTop: 2,
  },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bgSoft,
  },
  chipAtivo: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chipTextoAtivo: {
    color: COLORS.white,
  },
  btnAdicionarFilho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 13,
    backgroundColor: COLORS.primaryTint,
    marginBottom: 12,
  },
  btnAdicionarFilhoTexto: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  btnLogin: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
  },
  btnLoginText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 15,
  },
  btnVoltar: {
    marginTop: 16,
    alignItems: 'center',
    paddingVertical: 8,
  },
  btnVoltarText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
});