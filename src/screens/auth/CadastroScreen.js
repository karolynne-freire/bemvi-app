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
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../../../firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import { criarFilhoVazio } from '../../utils/dateUtils';
import { mensagemErroAuth } from '../../utils/firebaseErrors';
import { COLORS, SHADOWS } from '../../theme/bemviTheme';

export default function CadastroScreen({ onIrParaLogin, onCadastroSucesso }) {
  const {
    nome,
    setNome,
    email,
    setEmail,
    setFilhos,
    modoAnonimo,
    setCadastrouMaeAtipica,
    persistirDadosPerfil,
  } = useAuth();

  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erroCadastro, setErroCadastro] = useState('');
  const [enviandoAuth, setEnviandoAuth] = useState(false);

  const handleRegister = async () => {
    if (enviandoAuth) return;

    setErroCadastro('');
    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim();
    const senhaLimpa = senha.trim();

    if (!nomeLimpo || !emailLimpo || !senhaLimpa) {
      setErroCadastro('Por favor, preencha nome, e-mail e senha para se cadastrar.');
      return;
    }

    if (senhaLimpa.length < 6) {
      setErroCadastro('A senha deve ter no mínimo 6 caracteres.');
      return;
    }

    setEnviandoAuth(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        emailLimpo,
        senhaLimpa
      );

      try {
        await updateProfile(userCredential.user, { displayName: nomeLimpo });
      } catch (profileError) {
        console.log('Aviso ao atualizar perfil:', profileError.code, profileError.message);
      }

      const filhosIniciais = [criarFilhoVazio()];
      setCadastrouMaeAtipica(true);
      setFilhos(filhosIniciais);
      setErroCadastro('');

      await persistirDadosPerfil(
        filhosIniciais,
        nomeLimpo,
        modoAnonimo,
        true,
        userCredential.user.uid
      );

      Alert.alert(
        'Conta criada!',
        'Agora adicione as informações dos seus filhos para personalizar seu acolhimento.'
      );
      onCadastroSucesso();
    } catch (error) {
      console.log('Erro ao criar conta:', error.code, error.message);

      if (error.code === 'auth/email-already-in-use') {
        setErroCadastro(
          'Este e-mail e credenciais já estão cadastrados. Faça login com a sua conta.'
        );
      } else {
        setErroCadastro(mensagemErroAuth(error.code));
      }
    } finally {
      setEnviandoAuth(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.containerLogin}
    >
      <ScrollView
        contentContainerStyle={styles.scrollCadastro}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.loginContent}>
          <View style={styles.brandHeader}>
            <Text style={styles.loginTitle}>Criar Conta</Text>
            <Text style={styles.loginSubtitle}>
              Faça parte da comunidade colaborativa de mães atípicas.
            </Text>
          </View>

          <View style={[styles.formCard, SHADOWS.card]}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Nome completo</Text>
              <TextInput
                style={styles.input}
                placeholder="Digite seu nome completo"
                placeholderTextColor={COLORS.textMuted}
                value={nome}
                onChangeText={(texto) => {
                  setNome(texto);
                  if (erroCadastro) setErroCadastro('');
                }}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>E-mail</Text>
              <TextInput
                style={styles.input}
                placeholder="Digite o seu e-mail"
                placeholderTextColor={COLORS.textMuted}
                value={email}
                onChangeText={(texto) => {
                  setEmail(texto);
                  if (erroCadastro) setErroCadastro('');
                }}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Senha</Text>
              <View style={styles.inputSenhaWrapper}>
                <TextInput
                  style={styles.inputSenha}
                  placeholder="Mínimo 6 caracteres"
                  placeholderTextColor={COLORS.textMuted}
                  value={senha}
                  onChangeText={(texto) => {
                    setSenha(texto);
                    if (erroCadastro) setErroCadastro('');
                  }}
                  secureTextEntry={!mostrarSenha}
                />
                <TouchableOpacity
                  style={styles.btnOlho}
                  onPress={() => setMostrarSenha(!mostrarSenha)}
                >
                  <Ionicons
                    name={mostrarSenha ? 'eye-outline' : 'eye-off-outline'}
                    size={21}
                    color={COLORS.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {erroCadastro ? (
              <View style={styles.caixaAvisoNaoCadastrado}>
                <Text style={styles.textoAvisoNaoCadastrado}>{erroCadastro}</Text>
                <TouchableOpacity
                  onPress={() => {
                    setMostrarSenha(false);
                    setErroCadastro('');
                    onIrParaLogin();
                  }}
                >
                  <Text style={styles.linkCriarContaAviso}>
                    Ir para login com este e-mail →
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}

            <TouchableOpacity
              style={[styles.btnLogin, enviandoAuth && styles.btnDesabilitado]}
              onPress={handleRegister}
              disabled={enviandoAuth}
              activeOpacity={0.85}
            >
              <Text style={styles.btnLoginText}>
                {enviandoAuth ? 'Cadastrando...' : 'Cadastrar e adicionar filhos'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.textoPergunta}>Já tem cadastro?</Text>

          <TouchableOpacity
            style={styles.btnSecundarioDestaque}
            onPress={() => {
              setMostrarSenha(false);
              setErroCadastro('');
              onIrParaLogin();
            }}
            activeOpacity={0.85}
          >
            <Text style={styles.btnSecundarioDestaqueText}>Realizar login aqui</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <StatusBar style="auto" />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  containerLogin: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  scrollCadastro: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 36,
  },
  loginContent: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  loginTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  loginSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  formCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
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
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  inputSenhaWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgApp,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
  },
  inputSenha: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  btnOlho: {
    paddingHorizontal: 14,
  },
  caixaAvisoNaoCadastrado: {
    backgroundColor: COLORS.errorTint,
    borderWidth: 1,
    borderColor: COLORS.error,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    gap: 6,
  },
  textoAvisoNaoCadastrado: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.error,
  },
  linkCriarContaAviso: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  btnLogin: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  btnDesabilitado: {
    opacity: 0.65,
  },
  btnLoginText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
  },
  textoPergunta: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 8,
  },
  btnSecundarioDestaque: {
    backgroundColor: COLORS.secondary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnSecundarioDestaqueText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
  },
});