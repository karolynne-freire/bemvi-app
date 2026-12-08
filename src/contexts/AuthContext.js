import React, { createContext, useState, useEffect, useContext } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  onAuthStateChanged,
  signOut,
  deleteUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import { auth, db } from '../../firebaseConfig';
import { criarFilhoVazio, validarDataNascimentoBR } from '../utils/dateUtils';
import { getChavePerfilUsuario, mensagemErroAuth } from '../utils/firebaseErrors';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState(null);

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [filhos, setFilhos] = useState([criarFilhoVazio()]);
  const [modoAnonimo, setModoAnonimo] = useState(false);
  const [cadastrouMaeAtipica, setCadastrouMaeAtipica] = useState(false);

  const [maesOnline, setMaesOnline] = useState(0);
  const [listaMaesOnline, setListaMaesOnline] = useState([]);
  const [perfisComunidade, setPerfisComunidade] = useState([]);
  const [confirmacaoExclusao, setConfirmacaoExclusao] = useState(null);

  const uidLogado = user?.uid || '';

  const atualizarPresencaOffline = async (uid) => {
    if (!uid) return;
    try {
      await setDoc(
        doc(db, 'maes_online', uid),
        {
          uid,
          online: false,
          atualizadoEm: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (err) {
      console.log('Erro ao marcar presença offline:', err);
    }
  };

  const persistirDadosPerfil = async (
    listaFilhos = filhos,
    nomeMae = nome,
    anonimo = modoAnonimo,
    cadastroMae = cadastrouMaeAtipica,
    uidOverride = null
  ) => {
    try {
      const uid = uidOverride || auth.currentUser?.uid || 'convidado';
      const filhosLimpos = (Array.isArray(listaFilhos) ? listaFilhos : [])
        .filter((f) => (f.nome || '').trim().length > 0)
        .map((f) => ({
          id: f.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          nome: (f.nome || '').trim(),
          dataNascimento: (f.dataNascimento || '').trim(),
          idade: (f.idade || '').trim(),
          dificuldades: Array.isArray(f.dificuldades) ? f.dificuldades : [],
          outraDificuldade: (f.outraDificuldade || '').trim(),
        }));

      const payload = {
        uid,
        nome: (nomeMae || '').trim(),
        filhos: listaFilhos,
        filhosCompartilhados: filhosLimpos,
        modoAnonimo: Boolean(anonimo),
        cadastrouMaeAtipica: Boolean(cadastroMae),
        atualizadoEm: new Date().toISOString(),
      };

      await AsyncStorage.setItem(getChavePerfilUsuario(uid), JSON.stringify(payload));

      if (uid && uid !== 'convidado') {
        await setDoc(
          doc(db, 'maes_perfis', uid),
          {
            uid,
            nomeExibicao: Boolean(anonimo)
              ? 'Anônima'
              : (nomeMae || '').trim() || 'Mãe atípica',
            nomeReal: (nomeMae || '').trim(),
            modoAnonimo: Boolean(anonimo),
            filhos: filhosLimpos,
            atualizadoEm: new Date().toISOString(),
          },
          { merge: true }
        );
      }
    } catch (err) {
      console.log('Erro ao salvar dados do perfil:', err);
    }
  };

  const limparEstadoSessao = () => {
    setUser(null);
    setNome('');
    setEmail('');
    setModoAnonimo(false);
    setListaMaesOnline([]);
    setPerfisComunidade([]);
    setCadastrouMaeAtipica(false);
    setMaesOnline(0);
    setFilhos([criarFilhoVazio()]);
  };

  // Monitora sessão do Firebase Auth e carrega perfil local/remoto
  useEffect(() => {
    const subscriber = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        let nomeCarregado = '';
        let filhosCarregados = null;
        let anonimoCarregado = false;

        try {
          const salvo = await AsyncStorage.getItem(getChavePerfilUsuario(currentUser.uid));
          if (salvo) {
            const dados = JSON.parse(salvo);
            if (dados.nome) {
              nomeCarregado = dados.nome;
              setNome(dados.nome);
            }
            if (typeof dados.modoAnonimo === 'boolean') {
              anonimoCarregado = dados.modoAnonimo;
              setModoAnonimo(dados.modoAnonimo);
            }
            if (Array.isArray(dados.filhos) && dados.filhos.length > 0) {
              filhosCarregados = dados.filhos.map((f) => ({
                ...f,
                erroDataNascimento: f.dataNascimento
                  ? validarDataNascimentoBR(f.dataNascimento).erro
                  : '',
              }));
              setFilhos(filhosCarregados);
            }
          }

          const snapPerfil = await getDoc(doc(db, 'maes_perfis', currentUser.uid));
          if (snapPerfil.exists()) {
            const remoto = snapPerfil.data();
            if (!nomeCarregado && remoto.nomeReal) {
              nomeCarregado = remoto.nomeReal;
              setNome(remoto.nomeReal);
            }
            if (typeof remoto.modoAnonimo === 'boolean' && !salvo) {
              anonimoCarregado = remoto.modoAnonimo;
              setModoAnonimo(remoto.modoAnonimo);
            }
            if (
              (!filhosCarregados || filhosCarregados.length === 0) &&
              Array.isArray(remoto.filhos) &&
              remoto.filhos.length > 0
            ) {
              filhosCarregados = remoto.filhos.map((f) => ({
                ...f,
                erroDataNascimento: f.dataNascimento
                  ? validarDataNascimentoBR(f.dataNascimento).erro
                  : '',
              }));
              setFilhos(filhosCarregados);
            }
          }

          if (currentUser.email) setEmail(currentUser.email);
          const nomeFinal =
            nomeCarregado ||
            currentUser.displayName ||
            (currentUser.email ? currentUser.email.split('@')[0] : '');
          if (nomeFinal && !nomeCarregado) setNome(nomeFinal);

          setCadastrouMaeAtipica(true);

          await persistirDadosPerfil(
            filhosCarregados || filhos,
            nomeFinal,
            anonimoCarregado,
            true,
            currentUser.uid
          );
        } catch (err) {
          console.log('Erro ao carregar dados do perfil:', err);
        }
      } else {
        setMaesOnline(0);
      }

      if (initializing) setInitializing(false);
    });

    return subscriber;
  }, [initializing]);

  // Ouve perfis da comunidade e presença online
  useEffect(() => {
    if (!uidLogado) {
      setPerfisComunidade([]);
      setListaMaesOnline([]);
      return;
    }

    const nomeMaeAtual = modoAnonimo
      ? 'Anônima'
      : (nome || auth.currentUser?.displayName || 'Mãe atípica').trim();

    setDoc(
      doc(db, 'maes_online', uidLogado),
      {
        uid: uidLogado,
        nome: nomeMaeAtual,
        online: true,
        atualizadoEm: new Date().toISOString(),
      },
      { merge: true }
    ).catch((err) => console.log('Erro ao atualizar presença no Firestore:', err));

    const unsubOnline = onSnapshot(
      collection(db, 'maes_online'),
      (snapshot) => {
        const ativas = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((item) => item.online !== false && item.uid);

        setMaesOnline(Math.max(ativas.length, 1));

        const outrasMaes = ativas
          .filter((item) => item.uid !== uidLogado)
          .map((item) => ({
            uid: item.uid,
            nome: (item.nome || 'Mãe atípica').trim(),
          }));

        setListaMaesOnline(outrasMaes);
      },
      (err) => console.log('Erro ao ouvir mães online:', err)
    );

    const unsubPerfis = onSnapshot(
      collection(db, 'maes_perfis'),
      (snapshot) => {
        const perfis = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setPerfisComunidade(perfis);
      },
      (err) => console.log('Erro ao ouvir perfis da comunidade:', err)
    );

    return () => {
      unsubOnline();
      unsubPerfis();
    };
  }, [uidLogado, nome, modoAnonimo]);

  const alternarModoAnonimo = async (valor) => {
    setModoAnonimo(valor);
    await persistirDadosPerfil(filhos, nome, valor, cadastrouMaeAtipica);
  };

  const logout = async () => {
    try {
      const uidAtual = auth.currentUser?.uid;
      if (uidAtual) {
        await atualizarPresencaOffline(uidAtual);
      }
      await signOut(auth);
      limparEstadoSessao();
      return true;
    } catch (error) {
      console.log('Erro ao sair:', error.code, error.message);
      Alert.alert('Erro ao sair', mensagemErroAuth(error.code));
      return false;
    }
  };

  const excluirPerfilCompleto = async () => {
    const currentUser = auth.currentUser;
    const uidAtual = currentUser?.uid || 'convidado';
    const chavePrincipal = getChavePerfilUsuario(uidAtual);

    let localRemovido = false;
    let contaAuthRemovida = false;
    let exigiuReautenticacao = false;
    let erroAuthDetalhe = '';

    try {
      if (currentUser?.uid) {
        await deleteDoc(doc(db, 'maes_online', currentUser.uid));
        await deleteDoc(doc(db, 'maes_perfis', currentUser.uid));
      }
    } catch (presencaErr) {
      console.log('Aviso ao remover presença/perfil remoto:', presencaErr);
    }

    try {
      await AsyncStorage.removeItem(chavePrincipal);
      if (uidAtual !== 'convidado') {
        await AsyncStorage.removeItem(getChavePerfilUsuario('convidado'));
      }
      const restante = await AsyncStorage.getItem(chavePrincipal);
      localRemovido = restante === null;
    } catch (storageErr) {
      console.log('Erro ao remover dados locais do perfil:', storageErr);
      localRemovido = false;
    }

    if (currentUser) {
      try {
        await deleteUser(currentUser);
        contaAuthRemovida = true;
      } catch (authErr) {
        console.log('Erro ao excluir usuário no Auth:', authErr?.code, authErr?.message);
        contaAuthRemovida = false;

        if (authErr?.code === 'auth/requires-recent-login') {
          exigiuReautenticacao = true;
          erroAuthDetalhe =
            'A conta no Firebase exige login recente para ser excluída permanentemente.';
          try {
            await signOut(auth);
          } catch (signOutErr) {
            console.log('Erro ao encerrar sessão após requires-recent-login:', signOutErr);
          }
        } else {
          erroAuthDetalhe = mensagemErroAuth(authErr?.code);
        }
      }
    } else {
      contaAuthRemovida = true;
    }

    const agora = new Date();
    const dataHoraFormatada = `${agora.toLocaleDateString('pt-BR')} às ${agora.toLocaleTimeString(
      'pt-BR',
      { hour: '2-digit', minute: '2-digit' }
    )}`;

    const resumoConfirmacao = {
      localRemovido,
      contaAuthRemovida,
      exigiuReautenticacao,
      erroAuthDetalhe,
      uidRemovido: uidAtual,
      dataHora: dataHoraFormatada,
    };

    limparEstadoSessao();
    setConfirmacaoExclusao(resumoConfirmacao);
    return resumoConfirmacao;
  };

  return (
    <AuthContext.Provider
      value={{
        initializing,
        user,
        uidLogado,
        nome,
        setNome,
        email,
        setEmail,
        filhos,
        setFilhos,
        modoAnonimo,
        alternarModoAnonimo,
        cadastrouMaeAtipica,
        setCadastrouMaeAtipica,
        maesOnline,
        listaMaesOnline,
        perfisComunidade,
        confirmacaoExclusao,
        setConfirmacaoExclusao,
        persistirDadosPerfil,
        logout,
        excluirPerfilCompleto,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);