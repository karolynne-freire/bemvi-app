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
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../../../firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import { MODALIDADES_APOIO } from '../../constants/bemviData';
import { obterChatIndividualId } from '../../utils/firebaseErrors';
import { COLORS, SHADOWS } from '../../theme/bemviTheme';

export default function SalaApoioScreen({ modalidadeApoioAtiva }) {
  const {
    uidLogado,
    nome,
    modoAnonimo,
    alternarModoAnonimo,
    maesOnline,
    listaMaesOnline,
  } = useAuth();

  const modalidadeAtual =
    MODALIDADES_APOIO[modalidadeApoioAtiva] || MODALIDADES_APOIO.individual;

  const corModalidade =
    modalidadeApoioAtiva === 'grupo'
      ? COLORS.secondary
      : modalidadeApoioAtiva === 'anonima'
      ? COLORS.warning
      : COLORS.primary;

  const [conversaAnonimaAtiva, setConversaAnonimaAtiva] = useState(
    modalidadeAtual.anonimaPorPadrao ? true : modoAnonimo
  );
  const [textoMensagemApoio, setTextoMensagemApoio] = useState('');
  const [maeSelecionadaIndividual, setMaeSelecionadaIndividual] = useState(null);
  const [mensagensGrupo, setMensagensGrupo] = useState([]);
  const [mensagensIndividuais, setMensagensIndividuais] = useState([]);
  const [mensagensAnonimas, setMensagensAnonimas] = useState([
    {
      id: 'init-ano',
      autor: 'Acolhimento Anônimo',
      texto: MODALIDADES_APOIO.anonima.mensagemInicial,
      deMim: false,
    },
  ]);

  const nomeExibicao =
    nome ||
    auth.currentUser?.displayName ||
    (auth.currentUser?.email ? auth.currentUser.email.split('@')[0] : '') ||
    'Mãe atípica';

  useEffect(() => {
    const config = MODALIDADES_APOIO[modalidadeApoioAtiva] || MODALIDADES_APOIO.individual;
    setConversaAnonimaAtiva(config.anonimaPorPadrao ? true : modoAnonimo);
    setTextoMensagemApoio('');
  }, [modalidadeApoioAtiva, modoAnonimo]);

  useEffect(() => {
    setMaeSelecionadaIndividual((prev) => {
      if (prev && listaMaesOnline.some((m) => m.uid === prev.uid)) {
        return listaMaesOnline.find((m) => m.uid === prev.uid) || prev;
      }
      return listaMaesOnline[0] || null;
    });
  }, [listaMaesOnline]);

  useEffect(() => {
    if (!uidLogado) {
      setMensagensGrupo([]);
      return;
    }

    const qMensagens = query(
      collection(db, 'mensagens_grupo'),
      orderBy('criadoEm', 'asc')
    );

    const unsubMensagens = onSnapshot(
      qMensagens,
      (snapshot) => {
        const lista = snapshot.docs.map((item) => {
          const data = item.data();
          return {
            id: item.id,
            uid: data.uid || '',
            autor: data.autor || 'Mãe atípica',
            texto: data.texto || '',
            deMim: data.uid === uidLogado,
          };
        });
        setMensagensGrupo(lista);
      },
      (err) => console.log('Erro ao ouvir mensagens do grupo:', err)
    );

    return () => unsubMensagens();
  }, [uidLogado]);

  useEffect(() => {
    const parceiraUid = maeSelecionadaIndividual?.uid;

    if (modalidadeApoioAtiva !== 'individual' || !uidLogado || !parceiraUid) {
      setMensagensIndividuais([]);
      return;
    }

    const chatId = obterChatIndividualId(uidLogado, parceiraUid);
    const qIndividual = query(
      collection(db, 'conversas_individuais', chatId, 'mensagens'),
      orderBy('criadoEm', 'asc')
    );

    const unsubIndividual = onSnapshot(
      qIndividual,
      (snapshot) => {
        const lista = snapshot.docs.map((item) => {
          const data = item.data();
          return {
            id: item.id,
            uid: data.uid || '',
            autor: data.autor || 'Mãe atípica',
            texto: data.texto || '',
            deMim: data.uid === uidLogado,
          };
        });
        setMensagensIndividuais(lista);
      },
      (err) => console.log('Erro ao ouvir conversa individual:', err)
    );

    return () => unsubIndividual();
  }, [modalidadeApoioAtiva, maeSelecionadaIndividual?.uid, uidLogado]);

  const handleAlternarAnonimoSala = async (valor) => {
    setConversaAnonimaAtiva(valor);
    await alternarModoAnonimo(valor);
  };

  const handleEnviarMensagemApoio = async () => {
    const limpo = textoMensagemApoio.trim();
    if (!limpo) return;

    const nomeRemetente =
      conversaAnonimaAtiva || modoAnonimo
        ? 'Anônima'
        : (nome || auth.currentUser?.displayName || 'Mãe atípica').trim();

    if (modalidadeApoioAtiva === 'grupo') {
      if (!auth.currentUser) {
        Alert.alert('Atenção', 'Faça login para enviar mensagens no grupo de apoio.');
        return;
      }

      try {
        setTextoMensagemApoio('');
        await addDoc(collection(db, 'mensagens_grupo'), {
          uid: auth.currentUser.uid,
          autor: nomeRemetente,
          texto: limpo,
          anonima: Boolean(conversaAnonimaAtiva || modoAnonimo),
          criadoEm: serverTimestamp(),
        });
      } catch (err) {
        console.log('Erro ao enviar mensagem no grupo:', err);
        Alert.alert('Erro', 'Não foi possível enviar sua mensagem para o grupo.');
      }
      return;
    }

    if (modalidadeApoioAtiva === 'individual') {
      if (!auth.currentUser) {
        Alert.alert('Atenção', 'Faça login para enviar mensagens individuais.');
        return;
      }

      if (!maeSelecionadaIndividual?.uid) {
        Alert.alert(
          'Escolha uma mãe online',
          'Selecione uma mãe que esteja online para iniciar a conversa individual.'
        );
        return;
      }

      const chatId = obterChatIndividualId(
        auth.currentUser.uid,
        maeSelecionadaIndividual.uid
      );

      try {
        setTextoMensagemApoio('');
        await addDoc(collection(db, 'conversas_individuais', chatId, 'mensagens'), {
          uid: auth.currentUser.uid,
          destinatarioUid: maeSelecionadaIndividual.uid,
          autor: nomeRemetente,
          texto: limpo,
          anonima: Boolean(conversaAnonimaAtiva || modoAnonimo),
          criadoEm: serverTimestamp(),
        });
      } catch (err) {
        console.log('Erro ao enviar mensagem individual:', err);
        Alert.alert('Erro', 'Não foi possível enviar sua mensagem individual.');
      }
      return;
    }

    const novaMensagem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      autor: nomeRemetente,
      texto: limpo,
      deMim: true,
    };

    setMensagensAnonimas((prev) => [...prev, novaMensagem]);
    setTextoMensagemApoio('');
  };

  const handleExcluirMensagemApoio = async (mensagemId) => {
    if (modalidadeApoioAtiva === 'grupo') {
      try {
        await deleteDoc(doc(db, 'mensagens_grupo', mensagemId));
      } catch (err) {
        console.log('Erro ao excluir mensagem do grupo:', err);
        Alert.alert('Erro', 'Não foi possível excluir a mensagem.');
      }
      return;
    }

    if (
      modalidadeApoioAtiva === 'individual' &&
      auth.currentUser?.uid &&
      maeSelecionadaIndividual?.uid
    ) {
      const chatId = obterChatIndividualId(
        auth.currentUser.uid,
        maeSelecionadaIndividual.uid
      );
      try {
        await deleteDoc(
          doc(db, 'conversas_individuais', chatId, 'mensagens', mensagemId)
        );
      } catch (err) {
        console.log('Erro ao excluir mensagem individual:', err);
        Alert.alert('Erro', 'Não foi possível excluir a mensagem.');
      }
      return;
    }

    setMensagensAnonimas((prev) =>
      prev.filter((msg) => !(msg.id === mensagemId && msg.deMim))
    );
  };

  const mensagensAtuais =
    modalidadeApoioAtiva === 'grupo'
      ? mensagensGrupo
      : modalidadeApoioAtiva === 'individual'
      ? mensagensIndividuais
      : mensagensAnonimas;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.salaApoioContainer}
    >
      <View style={[styles.salaApoioHeader, SHADOWS.card]}>
        <View style={[styles.badgeModalidadeSala, { backgroundColor: corModalidade }]}>
          <Ionicons name={modalidadeAtual.icone} size={22} color={COLORS.white} />
        </View>
        <View style={styles.salaApoioInfo}>
          <Text style={styles.salaApoioTitulo}>
            {modalidadeApoioAtiva === 'grupo'
              ? 'Grupo de Apoio'
              : modalidadeApoioAtiva === 'individual'
              ? 'Conversa Individual'
              : 'Conversa Anônima'}
          </Text>
          <Text style={styles.salaApoioSubtitulo}>
            {modalidadeApoioAtiva === 'grupo'
              ? `${maesOnline} ${maesOnline === 1 ? 'mãe online' : 'mães online'}`
              : modalidadeApoioAtiva === 'individual'
              ? maeSelecionadaIndividual
                ? `${maeSelecionadaIndividual.nome} • Online`
                : `${listaMaesOnline.length} mães online disponíveis`
              : modalidadeAtual.parceira}
          </Text>
        </View>
      </View>

      {modalidadeApoioAtiva === 'individual' && (
        <View style={styles.seletorMaesBox}>
          <Text style={styles.seletorMaesTitulo}>
            Escolha uma mãe online para conversar:
          </Text>
          {listaMaesOnline.length === 0 ? (
            <Text style={styles.seletorMaesVazio}>
              Nenhuma outra mãe online no momento.
            </Text>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.listaMaesChips}
            >
              {listaMaesOnline.map((mae) => {
                const selecionada = maeSelecionadaIndividual?.uid === mae.uid;
                return (
                  <TouchableOpacity
                    key={mae.uid}
                    style={[
                      styles.chipMaeOnline,
                      selecionada && styles.chipMaeOnlineAtiva,
                    ]}
                    onPress={() => setMaeSelecionadaIndividual(mae)}
                  >
                    <View style={styles.pontoOnlineVerde} />
                    <Text
                      style={[
                        styles.textoChipMaeOnline,
                        selecionada && styles.textoChipMaeOnlineAtiva,
                      ]}
                    >
                      {mae.nome}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </View>
      )}

      <View style={styles.barraAnonimatoSala}>
        <Text style={styles.textoAnonimatoSala}>
          {conversaAnonimaAtiva || modoAnonimo
            ? 'Enviando como: Anônima'
            : `Enviando como: ${nomeExibicao}`}
        </Text>
        <Switch
          value={conversaAnonimaAtiva || modoAnonimo}
          onValueChange={handleAlternarAnonimoSala}
          trackColor={{ false: COLORS.border, true: COLORS.primary }}
          thumbColor={COLORS.white}
        />
      </View>

      <ScrollView
        style={styles.listaMensagensSala}
        contentContainerStyle={styles.contentMensagensSala}
        showsVerticalScrollIndicator={false}
      >
        {modalidadeApoioAtiva === 'grupo' && mensagensAtuais.length === 0 ? (
          <View style={styles.bolhaMensagemOutra}>
            <Text style={styles.autorMensagem}>Roda BemVi</Text>
            <Text style={styles.textoMensagem}>
              {MODALIDADES_APOIO.grupo.mensagemInicial}
            </Text>
          </View>
        ) : null}

        {modalidadeApoioAtiva === 'individual' && mensagensAtuais.length === 0 ? (
          <View style={styles.bolhaMensagemOutra}>
            <Text style={styles.autorMensagem}>
              {maeSelecionadaIndividual
                ? maeSelecionadaIndividual.nome
                : 'Conversa individual'}
            </Text>
            <Text style={styles.textoMensagem}>
              {maeSelecionadaIndividual
                ? `Inicie uma conversa individual com ${maeSelecionadaIndividual.nome}.`
                : 'Selecione uma mãe online acima para começar.'}
            </Text>
          </View>
        ) : null}

        {mensagensAtuais.map((msg) => (
          <View
            key={msg.id}
            style={[
              styles.bolhaMensagem,
              msg.deMim ? styles.bolhaMensagemMinha : styles.bolhaMensagemOutra,
            ]}
          >
            <View style={styles.cabecalhoMensagemRow}>
              <Text style={styles.autorMensagem}>{msg.autor}</Text>
              {msg.deMim && (
                <TouchableOpacity
                  onPress={() => handleExcluirMensagemApoio(msg.id)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="trash-outline" size={14} color={COLORS.error} />
                </TouchableOpacity>
              )}
            </View>
            <Text style={styles.textoMensagem}>{msg.texto}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.linhaEnvioMensagem}>
        <TextInput
          style={styles.inputMensagemSala}
          placeholder={
            modalidadeApoioAtiva === 'individual' && !maeSelecionadaIndividual
              ? 'Escolha uma mãe online acima...'
              : 'Escreva o que você sente...'
          }
          placeholderTextColor={COLORS.textMuted}
          value={textoMensagemApoio}
          onChangeText={setTextoMensagemApoio}
        />
        <TouchableOpacity
          style={[styles.btnEnviarMensagemSala, { backgroundColor: corModalidade }]}
          onPress={handleEnviarMensagemApoio}
        >
          <Ionicons name="send" size={18} color={COLORS.white} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  salaApoioContainer: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
  },
  salaApoioHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  badgeModalidadeSala: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  salaApoioInfo: {
    flex: 1,
  },
  salaApoioTitulo: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  salaApoioSubtitulo: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  seletorMaesBox: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
  },
  seletorMaesTitulo: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  seletorMaesVazio: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  listaMaesChips: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  chipMaeOnline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: COLORS.bgSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipMaeOnlineAtiva: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  pontoOnlineVerde: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.success,
  },
  textoChipMaeOnline: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  textoChipMaeOnlineAtiva: {
    color: COLORS.white,
  },
  barraAnonimatoSala: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.bgSoft,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 10,
  },
  textoAnonimatoSala: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    flex: 1,
  },
  listaMensagensSala: {
    flex: 1,
  },
  contentMensagensSala: {
    gap: 10,
    paddingBottom: 12,
  },
  bolhaMensagem: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    maxWidth: '86%',
  },
  bolhaMensagemMinha: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.primaryTint,
    borderWidth: 1,
    borderColor: COLORS.accent,
    minWidth: 130,
  },
  bolhaMensagemOutra: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cabecalhoMensagemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 3,
  },
  autorMensagem: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  textoMensagem: {
    fontSize: 13,
    color: COLORS.textPrimary,
    lineHeight: 19,
  },
  linhaEnvioMensagem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  inputMensagemSala: {
    flex: 1,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  btnEnviarMensagemSala: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});