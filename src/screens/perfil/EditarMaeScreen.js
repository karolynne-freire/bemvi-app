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
  SafeAreaView,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { updateProfile, updateEmail } from 'firebase/auth';
import { auth } from '../../../firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import { mensagemErroAuth } from '../../utils/firebaseErrors';

export default function EditarMaeScreen({ onVoltarPerfil }) {
  const {
    nome,
    setNome,
    email,
    setEmail,
    filhos,
    modoAnonimo,
    cadastrouMaeAtipica,
    persistirDadosPerfil,
  } = useAuth();

  const [nomeEdit, setNomeEdit] = useState('');
  const [emailEdit, setEmailEdit] = useState('');
  const [salvandoMae, setSalvandoMae] = useState(false);

  useEffect(() => {
    const nomeAtual =
      nome.trim() ||
      auth.currentUser?.displayName?.trim() ||
      (auth.currentUser?.email ? auth.currentUser.email.split('@')[0] : '') ||
      '';
    const emailAtual = email.trim() || auth.currentUser?.email || '';

    setNomeEdit(nomeAtual);
    setEmailEdit(emailAtual);
  }, [nome, email]);

  const handleSalvarCorrecaoMae = async () => {
    if (salvandoMae) return;

    const nomeLimpo = nomeEdit.trim();
    const emailLimpo = emailEdit.trim();

    if (!nomeLimpo) {
      Alert.alert('Atenção', 'Por favor, informe o seu nome.');
      return;
    }

    if (!emailLimpo || !emailLimpo.includes('@')) {
      Alert.alert('Atenção', 'Por favor, informe um e-mail válido.');
      return;
    }

    setSalvandoMae(true);
    let avisoEmail = '';

    try {
      const currentUser = auth.currentUser;

      if (currentUser) {
        try {
          await updateProfile(currentUser, { displayName: nomeLimpo });
        } catch (profileErr) {
          console.log('Aviso ao atualizar displayName:', profileErr);
        }

        if (
          currentUser.email &&
          emailLimpo.toLowerCase() !== currentUser.email.toLowerCase()
        ) {
          try {
            await updateEmail(currentUser, emailLimpo);
          } catch (emailErr) {
            console.log('Aviso ao atualizar e-mail no Auth:', emailErr.code, emailErr.message);
            avisoEmail = `\n\nNota: ${mensagemErroAuth(emailErr.code)}`;
          }
        }
      }

      setNome(nomeLimpo);
      setEmail(emailLimpo);

      await persistirDadosPerfil(filhos, nomeLimpo, modoAnonimo, cadastrouMaeAtipica);

      Alert.alert('Cadastro atualizado!', `Seus dados foram salvos com sucesso.${avisoEmail}`);
      onVoltarPerfil();
    } catch (err) {
      console.log('Erro ao salvar correção da mãe:', err);
      Alert.alert('Erro', 'Não foi possível salvar as alterações do cadastro.');
    } finally {
      setSalvandoMae(false);
    }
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
            <Text style={styles.loginTitle}>CORRIGIR CADASTRO</Text>
            <Text style={styles.loginSubtitle}>
              Atualize seus dados pessoais para manter seu perfil correto.
            </Text>

            <View style={styles.cardFilho}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Nome completo</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Digite seu nome completo"
                  placeholderTextColor="#888"
                  value={nomeEdit}
                  onChangeText={setNomeEdit}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>E-mail</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Digite seu e-mail"
                  placeholderTextColor="#888"
                  value={emailEdit}
                  onChangeText={setEmailEdit}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.btnLogin, salvandoMae && styles.btnDesabilitado]}
              onPress={handleSalvarCorrecaoMae}
              disabled={salvandoMae}
            >
              <Text style={styles.btnLoginText}>
                {salvandoMae ? 'SALVANDO...' : 'SALVAR ALTERAÇÕES'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.btnVoltar} onPress={onVoltarPerfil}>
              <Text style={styles.btnVoltarText}>← Voltar ao perfil</Text>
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
    backgroundColor: '#F5F5DC',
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
  cardFilho: {
    backgroundColor: '#EFECE2',
    borderWidth: 1,
    borderColor: '#D8D2C6',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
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