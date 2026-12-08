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
import { COLORS, SHADOWS } from '../../theme/bemviTheme';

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
            <Text style={styles.loginTitle}>Editar Cadastro</Text>
            <Text style={styles.loginSubtitle}>
              Atualize seus dados pessoais para manter seu perfil correto.
            </Text>

            <View style={[styles.cardFilho, SHADOWS.card]}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Nome completo</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Digite seu nome completo"
                  placeholderTextColor={COLORS.textMuted}
                  value={nomeEdit}
                  onChangeText={setNomeEdit}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>E-mail</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Digite seu e-mail"
                  placeholderTextColor={COLORS.textMuted}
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
              activeOpacity={0.85}
            >
              <Text style={styles.btnLoginText}>
                {salvandoMae ? 'Salvando...' : 'Salvar alterações'}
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
  btnLogin: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 6,
  },
  btnDesabilitado: {
    opacity: 0.65,
  },
  btnLoginText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 15,
  },
  btnVoltar: {
    marginTop: 18,
    alignItems: 'center',
    paddingVertical: 8,
  },
  btnVoltarText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
});