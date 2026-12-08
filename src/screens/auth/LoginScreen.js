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
        <Text style={styles.loginTitle}>Bemvi</Text>
        <Text style={styles.loginSubtitle}>
          LOGIN — Entre para aceder à sua rede de apoio.
        </Text>

        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>E-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="Digite o seu e-mail"
            placeholderTextColor="#888"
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
              placeholderTextColor="#888"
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
                size={22}
                color="#3E5C5B"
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
        >
          <Text style={styles.btnLoginText}>
            {enviandoAuth ? 'ENTRANDO...' : 'ACESSAR'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.textoPergunta}>PRIMEIRA VEZ?</Text>

        <TouchableOpacity
          style={styles.btnVerdeDestaque}
          onPress={() => {
            setMostrarSenha(false);
            setAvisoNaoCadastrado('');
            onIrParaCadastro();
          }}
        >
          <Text style={styles.btnVerdeDestaqueText}>CRIE SUA CONTA AQUI!</Text>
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
    backgroundColor: '#F5F5DC',
    justifyContent: 'center',
    paddingHorizontal: 24,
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
  btnVoltar: {
    marginTop: 18,
    alignItems: 'center',
    paddingVertical: 8,
  },
  btnVoltarText: {
    color: '#3E5C5B',
    fontSize: 15,
    fontWeight: '600',
  },
});