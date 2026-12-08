import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../../firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import { getChavePerfilUsuario, mensagemErroAuth } from '../../utils/firebaseErrors';
import { COLORS, SHADOWS } from '../../theme/bemviTheme';

export default function LoginScreen({ onIrParaCadastro, onVoltarWelcome, onLoginSucesso }) {
  const {
    nome,
    setNome,
    email,
    setEmail,
    filhos,
    setFilhos,
    modoAnonimo,
    setCadastrouMaeAtipica,
    persistirDadosPerfil,
  } = useAuth();

  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [avisoNaoCadastrado, setAvisoNaoCadastrado] = useState('');
  const [enviandoAuth, setEnviandoAuth] = useState(false);

  const handleLogin = async () => {
    if (enviandoAuth) return;

    setAvisoNaoCadastrado('');
    const emailLimpo = email.trim();
    const senhaLimpa = senha.trim();

    if (!emailLimpo || !senhaLimpa) {
      setAvisoNaoCadastrado('Preencha o e-mail e a senha para acessar.');
      return;
    }

    setEnviandoAuth(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, emailLimpo, senhaLimpa);
      let nomePerfil =
        cred.user.displayName ||
        (cred.user.email ? cred.user.email.split('@')[0] : '') ||
        nome;
      let filhosPerfil = filhos;
      let anonimoPerfil = modoAnonimo;

      try {
        const salvo = await AsyncStorage.getItem(getChavePerfilUsuario(cred.user.uid));
        if (salvo) {
          const dados = JSON.parse(salvo);
          if (dados.nome) {
            nomePerfil = dados.nome;
            setNome(dados.nome);
          }
          if (Array.isArray(dados.filhos) && dados.filhos.length > 0) {
            filhosPerfil = dados.filhos;
            setFilhos(dados.filhos);
          }
        }

        const snapPerfil = await getDoc(doc(db, 'maes_perfis', cred.user.uid));
        if (snapPerfil.exists()) {
          const remoto = snapPerfil.data();
          if (remoto.nomeReal && !nomePerfil) {
            nomePerfil = remoto.nomeReal;
            setNome(remoto.nomeReal);
          }
          if (Array.isArray(remoto.filhos) && remoto.filhos.length > 0) {
            filhosPerfil = remoto.filhos;
            setFilhos(remoto.filhos);
          }
        }
      } catch (err) {
        console.log('Erro ao ler perfil no login:', err);
      }

      setCadastrouMaeAtipica(true);
      await persistirDadosPerfil(
        filhosPerfil,
        nomePerfil,
        anonimoPerfil,
        true,
        cred.user.uid
      );

      setAvisoNaoCadastrado('');
      onLoginSucesso();
    } catch (error) {
      console.log('Erro no Login:', error?.code, error?.message);
      setAvisoNaoCadastrado(mensagemErroAuth(error?.code));
    } finally {
      setEnviandoAuth(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.containerLogin}
    >
      <View style={styles.loginContent}>
        <View style={styles.brandHeader}>
          <View style={styles.logoHeartBadge}>
            <Ionicons name="heart" size={18} color={COLORS.primary} />
          </View>
          <Text style={styles.loginTitle}>
            Bem<Text style={{ color: COLORS.primary }}>Vi</Text>
          </Text>
          <Text style={styles.loginSubtitle}>
            Entre para acessar sua rede de apoio e indicações.
          </Text>
        </View>

        <View style={[styles.formCard, SHADOWS.card]}>
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>E-mail</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o seu e-mail"
              placeholderTextColor={COLORS.textMuted}
              value={email}
              onChangeText={(texto) => {
                setEmail(texto);
                if (avisoNaoCadastrado) setAvisoNaoCadastrado('');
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
                placeholder="Digite a sua senha"
                placeholderTextColor={COLORS.textMuted}
                value={senha}
                onChangeText={(texto) => {
                  setSenha(texto);
                  if (avisoNaoCadastrado) setAvisoNaoCadastrado('');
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

          {avisoNaoCadastrado ? (
            <View style={styles.caixaAvisoNaoCadastrado}>
              <Text style={styles.textoAvisoNaoCadastrado}>{avisoNaoCadastrado}</Text>
              <TouchableOpacity
                onPress={() => {
                  setMostrarSenha(false);
                  setAvisoNaoCadastrado('');
                  onIrParaCadastro();
                }}
              >
                <Text style={styles.linkCriarContaAviso}>
                  Não possui conta? Criar cadastro agora →
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.btnLogin, enviandoAuth && styles.btnDesabilitado]}
            onPress={handleLogin}
            disabled={enviandoAuth}
            activeOpacity={0.85}
          >
            <Text style={styles.btnLoginText}>
              {enviandoAuth ? 'Entrando...' : 'Acessar'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.textoPergunta}>Primeira vez por aqui?</Text>

        <TouchableOpacity
          style={styles.btnSecundarioDestaque}
          onPress={() => {
            setMostrarSenha(false);
            setAvisoNaoCadastrado('');
            onIrParaCadastro();
          }}
          activeOpacity={0.85}
        >
          <Text style={styles.btnSecundarioDestaqueText}>Crie sua conta aqui</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnVoltar}
          onPress={() => {
            setAvisoNaoCadastrado('');
            onVoltarWelcome();
          }}
        >
          <Text style={styles.btnVoltarText}>← Voltar</Text>
        </TouchableOpacity>
      </View>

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
  loginContent: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoHeartBadge: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: COLORS.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  loginTitle: {
    fontSize: 28,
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
    fontSize: 15,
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