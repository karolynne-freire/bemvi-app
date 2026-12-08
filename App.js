import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from './firebaseConfig';
import { COLORS } from './src/theme/bemviTheme';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import HeaderHome from './src/components/HeaderHome';
import TabBar from './src/components/TabBar';

import WelcomeScreen from './src/screens/auth/WelcomeScreen';
import LoginScreen from './src/screens/auth/LoginScreen';
import CadastroScreen from './src/screens/auth/CadastroScreen';

import HomeScreen from './src/screens/home/HomeScreen';
import ApoioMenuScreen from './src/screens/apoio/ApoioMenuScreen';
import SalaApoioScreen from './src/screens/apoio/SalaApoioScreen';

import ListaProfissionaisScreen from './src/screens/profissionais/ListaProfissionaisScreen';
import FormProfissionalScreen from './src/screens/profissionais/FormProfissionalScreen';
import AvaliarProfissionalScreen from './src/screens/profissionais/AvaliarProfissionalScreen';
import DetalheProfissionalScreen from './src/screens/profissionais/DetalheProfissionalScreen';

import PerfilScreen from './src/screens/perfil/PerfilScreen';
import EditarMaeScreen from './src/screens/perfil/EditarMaeScreen';
import CadastroFilhosScreen from './src/screens/perfil/CadastroFilhosScreen';

function AppNavigator() {
  const {
    initializing,
    user,
    uidLogado,
    modoAnonimo,
    cadastrouMaeAtipica,
    confirmacaoExclusao,
    setConfirmacaoExclusao,
    logout,
  } = useAuth();

  const [telaAtual, setTelaAtual] = useState('welcome');
  const [abaHome, setAbaHome] = useState('inicio');
  const [editandoFilhosPeloPerfil, setEditandoFilhosPeloPerfil] = useState(false);
  const [modalidadeApoioAtiva, setModalidadeApoioAtiva] = useState('individual');

  // Estados compartilhados do fluxo de profissionais
  const [profissionais, setProfissionais] = useState([]);
  const [profissionalParaEditar, setProfissionalParaEditar] = useState(null);
  const [profissionalEmAvaliacao, setProfissionalEmAvaliacao] = useState(null);
  const [profissionalEmDetalhe, setProfissionalEmDetalhe] = useState(null);
  const [abaAnteriorProfissional, setAbaAnteriorProfissional] = useState('lista_profissionais');
  const [retornoEdicaoProfissional, setRetornoEdicaoProfissional] = useState('lista_profissionais');

  // Redireciona automaticamente conforme estado de autenticação
  useEffect(() => {
    if (user) {
      setAbaHome((prev) => (prev === 'inicio' ? 'bem_vindo_mae' : prev));
      setTelaAtual((prev) =>
        prev === 'cadastro_filhos' || prev === 'editar_mae' || prev === 'perfil_excluido'
          ? prev
          : 'home'
      );
    } else {
      setTelaAtual((prev) =>
        prev === 'home' || prev === 'cadastro_filhos' || prev === 'editar_mae'
          ? 'welcome'
          : prev
      );
    }
  }, [user]);

  // Ouve coleção de profissionais no Firestore
  useEffect(() => {
    if (!uidLogado) {
      setProfissionais([]);
      return;
    }

    const qProfissionais = query(
      collection(db, 'profissionais'),
      orderBy('criadoEm', 'desc')
    );

    const unsubProfissionais = onSnapshot(
      qProfissionais,
      (snapshot) => {
        const lista = snapshot.docs.map((item) => {
          const data = item.data();
          const neuros = Array.isArray(data.neurodivergencias)
            ? data.neurodivergencias
            : Array.isArray(data.tags)
            ? data.tags
            : [];
          return {
            id: item.id,
            ...data,
            tags: neuros,
            neurodivergencias: neuros,
            coracoes: typeof data.coracoes === 'number' ? data.coracoes : 5,
            relatos:
              Array.isArray(data.relatos) && data.relatos.length > 0
                ? data.relatos
                : ['ACOLHEDORA'],
          };
        });
        setProfissionais(lista);
        setProfissionalEmDetalhe((prev) => {
          if (!prev) return null;
          return lista.find((p) => p.id === prev.id) || prev;
        });
      },
      (err) => console.log('Erro ao ouvir profissionais no Firestore:', err)
    );

    return () => unsubProfissionais();
  }, [uidLogado]);

  if (initializing) {
    return (
      <SafeAreaView style={styles.containerLoading}>
        <ActivityIndicator size="large" color="#3E5C5B" />
        <StatusBar style="auto" />
      </SafeAreaView>
    );
  }

  if (telaAtual === 'perfil_excluido' && confirmacaoExclusao) {
    const tudoExcluido =
      confirmacaoExclusao.localRemovido && confirmacaoExclusao.contaAuthRemovida;

    return (
      <SafeAreaView style={styles.containerComprovante}>
        <View style={styles.comprovanteContent}>
          <Text style={styles.comprovanteTitle}>
            {tudoExcluido ? 'PERFIL EXCLUÍDO' : 'EXCLUSÃO REGISTRADA'}
          </Text>
          <Text style={styles.comprovanteSubtitle}>
            {tudoExcluido
              ? 'Confirmamos que o perfil e os dados associados foram removidos.'
              : 'Confira abaixo o status de cada etapa da exclusão:'}
          </Text>

          <View style={styles.cardComprovante}>
            <Text style={styles.comprovanteCardTitle}>Comprovante de ação</Text>
            <Text style={styles.comprovanteLinha}>
              Data/Hora: {confirmacaoExclusao.dataHora}
            </Text>
            <Text style={styles.comprovanteLinha}>
              Identificador: {confirmacaoExclusao.uidRemovido}
            </Text>
            <Text style={styles.comprovanteLinha}>
              Dados locais (AsyncStorage):{' '}
              {confirmacaoExclusao.localRemovido
                ? 'Excluídos e verificados'
                : 'Falha na remoção'}
            </Text>
            <Text style={styles.comprovanteLinha}>
              Conta de autenticação:{' '}
              {confirmacaoExclusao.contaAuthRemovida
                ? 'Excluída'
                : 'Pendente (exige login recente)'}
            </Text>
            {confirmacaoExclusao.erroAuthDetalhe ? (
              <Text style={styles.comprovanteErro}>
                {confirmacaoExclusao.erroAuthDetalhe}
              </Text>
            ) : null}
          </View>

          <TouchableOpacity
            style={styles.btnVoltarInicio}
            onPress={() => {
              setConfirmacaoExclusao(null);
              setTelaAtual('welcome');
            }}
          >
            <Text style={styles.btnVoltarInicioText}>VOLTAR AO INÍCIO</Text>
          </TouchableOpacity>
        </View>
        <StatusBar style="auto" />
      </SafeAreaView>
    );
  }

  if (telaAtual === 'welcome') {
    return <WelcomeScreen onAvancar={() => setTelaAtual('login')} />;
  }

  if (telaAtual === 'login') {
    return (
      <LoginScreen
        onIrParaCadastro={() => setTelaAtual('cadastro')}
        onVoltarWelcome={() => setTelaAtual('welcome')}
        onLoginSucesso={() => {
          setAbaHome('bem_vindo_mae');
          setTelaAtual('home');
        }}
      />
    );
  }

  if (telaAtual === 'cadastro') {
    return (
      <CadastroScreen
        onIrParaLogin={() => setTelaAtual('login')}
        onCadastroSucesso={() => {
          setEditandoFilhosPeloPerfil(false);
          setTelaAtual('cadastro_filhos');
        }}
      />
    );
  }

  if (telaAtual === 'editar_mae') {
    return (
      <EditarMaeScreen
        onVoltarPerfil={() => {
          setAbaHome('perfil');
          setTelaAtual('home');
        }}
      />
    );
  }

  if (telaAtual === 'cadastro_filhos') {
    return (
      <CadastroFilhosScreen
        editandoFilhosPeloPerfil={editandoFilhosPeloPerfil}
        onConcluir={(destinoAba) => {
          setEditandoFilhosPeloPerfil(false);
          setAbaHome(destinoAba);
          setTelaAtual('home');
        }}
      />
    );
  }

  const naSecaoApoio = abaHome === 'apoio' || abaHome === 'sala_apoio';
  const naSecaoProfissional =
    abaHome === 'lista_profissionais' ||
    abaHome === 'profissionais' ||
    abaHome === 'adicionar_profissional' ||
    abaHome === 'avaliar_profissional' ||
    abaHome === 'detalhe_profissional';

  const podeVoltarNoHeader =
    abaHome === 'sala_apoio' ||
    abaHome === 'detalhe_profissional' ||
    abaHome === 'avaliar_profissional' ||
    abaHome === 'adicionar_profissional';

  const handleVoltarOuMenuHeader = () => {
    if (abaHome === 'sala_apoio') {
      setAbaHome('apoio');
    } else if (abaHome === 'detalhe_profissional') {
      setAbaHome(abaAnteriorProfissional || 'lista_profissionais');
    } else if (abaHome === 'avaliar_profissional') {
      setAbaHome('adicionar_profissional');
    } else if (abaHome === 'adicionar_profissional') {
      const destino = profissionalParaEditar
        ? retornoEdicaoProfissional || 'lista_profissionais'
        : 'lista_profissionais';
      setProfissionalParaEditar(null);
      setAbaHome(destino);
    } else {
      Alert.alert(
        'Menu Bemvi',
        `Você está em: ${abaHome.toUpperCase()}${
          modoAnonimo ? ' (Modo Anônimo ativo)' : ''
        }`
      );
    }
  };

  return (
    <SafeAreaView style={styles.containerHome}>
      <HeaderHome
        abaHome={abaHome}
        podeVoltar={podeVoltarNoHeader}
        onVoltarOuMenu={handleVoltarOuMenuHeader}
        cadastrouMaeAtipica={cadastrouMaeAtipica}
        onLogout={async () => {
          const ok = await logout();
          if (ok) {
            setAbaHome('inicio');
            setTelaAtual('welcome');
          }
        }}
      />

      {abaHome === 'apoio' ? (
        <ApoioMenuScreen
          onVoltarInicio={(destino) => setAbaHome(destino)}
          onSelecionarModalidade={(tipo) => {
            setModalidadeApoioAtiva(tipo);
            setAbaHome('sala_apoio');
          }}
        />
      ) : abaHome === 'sala_apoio' ? (
        <SalaApoioScreen modalidadeApoioAtiva={modalidadeApoioAtiva} />
      ) : abaHome === 'avaliar_profissional' ? (
        <AvaliarProfissionalScreen
          profissionalAvaliado={profissionalEmAvaliacao}
          onVoltarFormulario={() => setAbaHome('adicionar_profissional')}
          onConcluido={(atualizado) => {
            setProfissionalEmDetalhe(atualizado);
            setAbaAnteriorProfissional('lista_profissionais');
            setAbaHome('detalhe_profissional');
          }}
        />
      ) : abaHome === 'detalhe_profissional' ? (
        <DetalheProfissionalScreen
          profissional={profissionalEmDetalhe}
          onCorrigirDados={(prof) => {
            setProfissionalParaEditar(prof);
            setRetornoEdicaoProfissional(abaAnteriorProfissional || 'lista_profissionais');
            setAbaHome('adicionar_profissional');
          }}
          onSalvoVoltarLista={() => setAbaHome('lista_profissionais')}
        />
      ) : abaHome === 'adicionar_profissional' ? (
        <FormProfissionalScreen
          profissionalParaEditar={profissionalParaEditar}
          onVoltar={() => {
            const destino = profissionalParaEditar
              ? retornoEdicaoProfissional || 'lista_profissionais'
              : 'lista_profissionais';
            setProfissionalParaEditar(null);
            setAbaHome(destino);
          }}
          onSalvoEdicao={(atualizado) => {
            setProfissionalEmDetalhe(atualizado);
            setProfissionalParaEditar(null);
            setAbaHome(retornoEdicaoProfissional || 'lista_profissionais');
          }}
          onCriadoParaAvaliar={(criado) => {
            setProfissionalEmDetalhe(criado);
            setProfissionalEmAvaliacao(criado);
            setProfissionalParaEditar(null);
            setAbaHome('avaliar_profissional');
          }}
        />
      ) : abaHome === 'lista_profissionais' || abaHome === 'profissionais' ? (
        <ListaProfissionaisScreen
          profissionais={profissionais}
          modoSalvos={abaHome === 'profissionais'}
          onVoltar={(destino) =>
            setAbaHome(
              abaHome === 'profissionais'
                ? 'lista_profissionais'
                : destino || 'bem_vindo_mae'
            )
          }
          onAbrirSalvos={() => setAbaHome('profissionais')}
          onAbrirDetalhe={(prof, origem) => {
            setAbaAnteriorProfissional(origem);
            setProfissionalEmDetalhe(prof);
            setAbaHome('detalhe_profissional');
          }}
          onAbrirFormulario={(origem) => {
            setProfissionalParaEditar(null);
            setRetornoEdicaoProfissional(origem);
            setAbaHome('adicionar_profissional');
          }}
          onEditarProfissional={(prof, origem) => {
            setProfissionalParaEditar(prof);
            setRetornoEdicaoProfissional(origem);
            setAbaHome('adicionar_profissional');
          }}
          onExcluidoComSucesso={(idExcluido) => {
            if (profissionalParaEditar?.id === idExcluido) {
              setProfissionalParaEditar(null);
            }
          }}
        />
      ) : abaHome === 'perfil' ? (
        <PerfilScreen
          onAbrirEditarMae={() => setTelaAtual('editar_mae')}
          onAbrirEditarFilhos={() => {
            setEditandoFilhosPeloPerfil(true);
            setTelaAtual('cadastro_filhos');
          }}
          onLogoutSucesso={() => {
            setAbaHome('inicio');
            setTelaAtual('welcome');
          }}
          onPerfilExcluido={() => {
            setAbaHome('inicio');
            setTelaAtual('perfil_excluido');
          }}
        />
      ) : abaHome === 'mapa' ? (
        <View style={styles.telaMapaEmBranco} />
      ) : (
        <HomeScreen abaHome={abaHome} onNavegar={(destino) => setAbaHome(destino)} />
      )}

      <TabBar
        abaHome={abaHome}
        setAbaHome={setAbaHome}
        cadastrouMaeAtipica={cadastrouMaeAtipica}
        naSecaoApoio={naSecaoApoio}
        naSecaoProfissional={naSecaoProfissional}
      />

      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  containerLoading: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
    alignItems: 'center',
    justifyContent: 'center',
  },
  containerHome: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },
  telaMapaEmBranco: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },
  containerComprovante: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  comprovanteContent: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  comprovanteTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  comprovanteSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 18,
    lineHeight: 20,
  },
  cardComprovante: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    gap: 5,
  },
  comprovanteCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  comprovanteLinha: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  comprovanteErro: {
    fontSize: 12,
    color: COLORS.error,
    fontWeight: '600',
    marginTop: 6,
  },
  btnVoltarInicio: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 6,
  },
  btnVoltarInicioText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 15,
  },
});