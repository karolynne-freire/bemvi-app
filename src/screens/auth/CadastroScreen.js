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
          <Text style={styles.loginTitle}>CADASTRO</Text>
          <Text style={styles.loginSubtitle}>
            Crie sua conta para fazer parte da comunidade das mães atípicas.
          </Text>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Nome</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite seu nome completo"
              placeholderTextColor="#888"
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
              placeholderTextColor="#888"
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
                placeholderTextColor="#888"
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
                  size={22}
                  color="#3E5C5B"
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
          >
            <Text style={styles.btnLoginText}>
              {enviandoAuth ? 'CADASTRANDO...' : 'CADASTRAR E ADICIONAR FILHOS'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.textoPergunta}>JÁ TEM CADASTRO?</Text>

          <TouchableOpacity
            style={styles.btnVerdeDestaque}
            onPress={() => {
              setMostrarSenha(false);
              setErroCadastro('');
              onIrParaLogin();
            }}
          >
            <Text style={styles.btnVerdeDestaqueText}>REALIZE LOGIN AQUI!</Text>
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
    backgroundColor: '#F5F5DC',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  scrollCadastro: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loginContent: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  loginTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#3E5C5B',
    marginBottom: 8,
  },
  loginSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 14,
    width: '100%',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3E5C5B',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#D8D2C6',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#333',
  },
  inputSenhaWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#D8D2C6',
    borderRadius: 12,
  },
  inputSenha: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#333',
  },
  btnOlho: {
    paddingHorizontal: 14,
  },
  caixaAvisoNaoCadastrado: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    gap: 6,
  },
  textoAvisoNaoCadastrado: {
    fontSize: 13,
    fontWeight: '600',
    color: '#991B1B',
  },
  linkCriarContaAviso: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2E7D32',
  },
  btnLogin: {
    backgroundColor: '#3E5C5B',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 6,
  },
  btnDesabilitado: {
    opacity: 0.65,
  },
  btnLoginText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 15,
    letterSpacing: 0.8,
  },
  textoPergunta: {
    textAlign: 'center',
    color: '#3E5C5B',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 22,
    marginBottom: 8,
  },
  btnVerdeDestaque: {
    backgroundColor: '#2E7D32',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnVerdeDestaqueText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 0.5,
  },
});