import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { auth } from '../../../firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import { calcularIdadeDeDataBR } from '../../utils/dateUtils';

export default function PerfilScreen({
  onAbrirEditarMae,
  onAbrirEditarFilhos,
  onLogoutSucesso,
  onPerfilExcluido,
}) {
  const {
    uidLogado,
    nome,
    email,
    filhos,
    modoAnonimo,
    alternarModoAnonimo,
    perfisComunidade,
    logout,
    excluirPerfilCompleto,
  } = useAuth();

  const [enviandoAuth, setEnviandoAuth] = useState(false);
  const [excluindoPerfil, setExcluindoPerfil] = useState(false);
  const [pedirConfirmacaoExclusao, setPedirConfirmacaoExclusao] = useState(false);

  const nomeExibicao = (
    nome ||
    auth.currentUser?.displayName ||
    (auth.currentUser?.email ? auth.currentUser.email.split('@')[0] : '') ||
    'MARIA'
  ).toUpperCase();

  const filhosCadastrados = filhos.filter((f) => (f.nome || '').trim().length > 0);

  const resumoFilhos = (() => {
    const validos = filhos.filter(
      (f) =>
        (f.nome || '').trim() ||
        (f.dificuldades && f.dificuldades.length > 0) ||
        (f.outraDificuldade || '').trim()
    );
    if (validos.length === 0) return 'FILHO, TEA';

    return validos
      .map((f) => {
        const tags = [...(f.dificuldades || [])];
        if ((f.outraDificuldade || '').trim()) {
          tags.push(f.outraDificuldade.trim().toUpperCase());
        }
        const sufixo = tags.length > 0 ? tags.join(', ') : 'FILHO(A)';
        return (f.nome || '').trim() ? `${f.nome.trim().toUpperCase()} (${sufixo})` : sufixo;
      })
      .join(' • ');
  })();

  const abrirOpcaoPerfil = (titulo, mensagem) => {
    Alert.alert(titulo, mensagem);
  };

  const handleLogout = async () => {
    if (enviandoAuth || excluindoPerfil) return;
    setEnviandoAuth(true);
    const ok = await logout();
    setEnviandoAuth(false);
    if (ok) onLogoutSucesso();
  };

  const handleConfirmarExclusao = async () => {
    if (excluindoPerfil) return;
    setExcluindoPerfil(true);
    setPedirConfirmacaoExclusao(false);
    await excluirPerfilCompleto();
    setExcluindoPerfil(false);
    onPerfilExcluido();
  };

  return (
    <ScrollView
      style={styles.scrollPerfil}
      contentContainerStyle={styles.contentPerfil}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.perfilHeaderCard}>
        <View style={styles.avatarCirculo}>
          <Ionicons
            name={modoAnonimo ? 'eye-off' : 'person'}
            size={44}
            color="#111"
          />
        </View>
        <View style={styles.perfilSaudacaoBox}>
          <Text style={styles.perfilSaudacaoTexto}>
            OLÁ! {modoAnonimo ? 'ANÔNIMA' : nomeExibicao}
          </Text>
          {email ? <Text style={styles.perfilEmailTexto}>{email}</Text> : null}
          {modoAnonimo && (
            <Text style={styles.perfilSubAnonimo}>
              Identidade ocultada na comunidade
            </Text>
          )}
          <TouchableOpacity
            style={styles.btnCorrigirMae}
            onPress={onAbrirEditarMae}
          >
            <Ionicons name="create-outline" size={16} color="#3E5C5B" />
            <Text style={styles.btnCorrigirMaeTexto}>Corrigir meu cadastro</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.faixaFilhoEditar}>
        <Text style={styles.faixaFilhoTexto} numberOfLines={2}>
          {resumoFilhos}
        </Text>
        <TouchableOpacity
          onPress={onAbrirEditarFilhos}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.faixaEditarTexto}>EDITAR</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.blocoFilhosPerfil}>
        <Text style={styles.blocoFilhosTitulo}>FILHOS CADASTRADOS</Text>
        {filhosCadastrados.length === 0 ? (
          <Text style={styles.semFilhosTexto}>
            Nenhum filho salvo ainda. Toque em EDITAR para adicionar.
          </Text>
        ) : (
          filhosCadastrados.map((f) => {
            const tags = [...(f.dificuldades || [])];
            if ((f.outraDificuldade || '').trim()) tags.push(f.outraDificuldade.trim());
            const idadeTexto = f.idade || calcularIdadeDeDataBR(f.dataNascimento || '');
            const detalhe = [
              idadeTexto,
              f.dataNascimento ? `Nasc.: ${f.dataNascimento}` : '',
            ]
              .filter(Boolean)
              .join(' • ');

            return (
              <View key={f.id} style={styles.cartaoFilhoPerfil}>
                <Text style={styles.cartaoFilhoNome}>{f.nome}</Text>
                {detalhe ? (
                  <Text style={styles.cartaoFilhoDetalhe}>{detalhe}</Text>
                ) : null}
                {tags.length > 0 && (
                  <Text style={styles.cartaoFilhoTags}>{tags.join(', ')}</Text>
                )}
              </View>
            );
          })
        )}
      </View>

      {perfisComunidade.filter((p) => p.uid !== uidLogado).length > 0 && (
        <View style={styles.blocoFilhosPerfil}>
          <Text style={styles.blocoFilhosTitulo}>
            COMUNIDADE DE MÃES ({perfisComunidade.filter((p) => p.uid !== uidLogado).length})
          </Text>
          {perfisComunidade
            .filter((p) => p.uid !== uidLogado)
            .map((perfilMae) => {
              const filhosDaMae = Array.isArray(perfilMae.filhos)
                ? perfilMae.filhos
                : [];
              const resumoFilhosMae = filhosDaMae
                .map((fm) => {
                  const tagsMae = [...(fm.dificuldades || [])];
                  if (fm.outraDificuldade) tagsMae.push(fm.outraDificuldade);
                  return `${fm.nome}${
                    tagsMae.length > 0 ? ` (${tagsMae.join(', ')})` : ''
                  }`;
                })
                .join(' • ');

              return (
                <View key={perfilMae.id} style={styles.cartaoFilhoPerfil}>
                  <Text style={styles.cartaoFilhoNome}>
                    {perfilMae.nomeExibicao || 'Mãe atípica'}
                  </Text>
                  {resumoFilhosMae ? (
                    <Text style={styles.cartaoFilhoTags}>{resumoFilhosMae}</Text>
                  ) : null}
                </View>
              );
            })}
        </View>
      )}

      <View style={styles.listaPerfilContainer}>
        <TouchableOpacity
          style={styles.itemPerfil}
          onPress={() =>
            abrirOpcaoPerfil(
              'HISTÓRICO',
              'Visualize suas interações, consultas e atividades recentes na plataforma.'
            )
          }
        >
          <Text style={styles.itemPerfilTexto}>HISTÓRICO</Text>
          <Ionicons name="arrow-forward" size={26} color="#111" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemPerfil}
          onPress={() =>
            abrirOpcaoPerfil(
              'PREFERÊNCIA',
              'Personalize suas preferências de rede de apoio, temas e alertas.'
            )
          }
        >
          <Text style={styles.itemPerfilTexto}>PREFERÊNCIA</Text>
          <Ionicons name="arrow-forward" size={26} color="#111" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemPerfil}
          onPress={() =>
            abrirOpcaoPerfil(
              'ACESSIBILIDADE',
              'Ajuste recursos de acessibilidade para facilitar seu uso diário.'
            )
          }
        >
          <Text style={styles.itemPerfilTexto}>ACESSIBILIDADE</Text>
          <Ionicons name="arrow-forward" size={26} color="#111" />
        </TouchableOpacity>

        <View style={styles.itemPerfil}>
          <Text style={styles.itemPerfilTexto}>ANÔNIMO</Text>
          <Switch
            value={modoAnonimo}
            onValueChange={alternarModoAnonimo}
            trackColor={{ false: '#D1D5DB', true: '#111' }}
            thumbColor={modoAnonimo ? '#FFF' : '#111'}
          />
        </View>

        <TouchableOpacity
          style={styles.itemPerfil}
          onPress={() =>
            abrirOpcaoPerfil(
              'AJUDA',
              'Acesse orientações de uso e canais de apoio da equipe Bemvi.'
            )
          }
        >
          <Text style={styles.itemPerfilTexto}>AJUDA</Text>
          <Ionicons name="arrow-forward" size={26} color="#111" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemPerfil}
          onPress={() =>
            abrirOpcaoPerfil(
              'SOBRE',
              'Bemvi — Plataforma de acolhimento, conexão e indicação para mães atípicas.'
            )
          }
        >
          <Text style={styles.itemPerfilTexto}>SOBRE</Text>
          <Ionicons name="arrow-forward" size={26} color="#111" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnSairPerfil}
          onPress={handleLogout}
          disabled={enviandoAuth || excluindoPerfil}
        >
          <Ionicons name="log-out-outline" size={20} color="#B91C1C" />
          <Text style={styles.btnSairPerfilTexto}>
            {enviandoAuth ? 'SAINDO...' : 'SAIR DA CONTA'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btnExcluirPerfil, excluindoPerfil && styles.btnDesabilitado]}
          onPress={() => setPedirConfirmacaoExclusao((prev) => !prev)}
          disabled={excluindoPerfil || enviandoAuth}
        >
          <Ionicons name="trash-outline" size={20} color="#FFF" />
          <Text style={styles.btnExcluirPerfilTexto}>
            {excluindoPerfil ? 'EXCLUINDO PERFIL...' : 'EXCLUIR PERFIL'}
          </Text>
        </TouchableOpacity>

        {pedirConfirmacaoExclusao && (
          <View style={styles.caixaConfirmacaoExclusao}>
            <Text style={styles.tituloConfirmacaoExclusao}>
              Confirmar exclusão permanente?
            </Text>
            <Text style={styles.textoConfirmacaoExclusao}>
              Isso removerá seu perfil e os dados dos filhos cadastrados.
            </Text>
            <View style={styles.botoesConfirmacaoRow}>
              <TouchableOpacity
                style={styles.btnCancelarExclusao}
                onPress={() => setPedirConfirmacaoExclusao(false)}
              >
                <Text style={styles.btnCancelarExclusaoTexto}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btnConfirmarExclusao}
                onPress={handleConfirmarExclusao}
              >
                <Text style={styles.btnConfirmarExclusaoTexto}>Sim, excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollPerfil: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  contentPerfil: {
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 28,
  },
  perfilHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 22,
  },
  avatarCirculo: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 2,
    borderColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
  },
  perfilSaudacaoBox: {
    flex: 1,
  },
  perfilSaudacaoTexto: {
    fontSize: 20,
    fontWeight: '400',
    color: '#111',
    letterSpacing: 0.5,
  },
  perfilEmailTexto: {
    fontSize: 12,
    color: '#555',
    marginTop: 2,
  },
  perfilSubAnonimo: {
    fontSize: 12,
    color: '#2E7D32',
    marginTop: 4,
    fontWeight: '600',
  },
  btnCorrigirMae: {
    marginTop: 8,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3E5C5B',
    backgroundColor: '#F5F5DC',
  },
  btnCorrigirMaeTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3E5C5B',
  },
  faixaFilhoEditar: {
    backgroundColor: '#C5A55A',
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 18,
  },
  faixaFilhoTexto: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#111',
    letterSpacing: 0.5,
  },
  faixaEditarTexto: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111',
    letterSpacing: 0.5,
  },
  blocoFilhosPerfil: {
    marginBottom: 22,
    gap: 10,
  },
  blocoFilhosTitulo: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3E5C5B',
    letterSpacing: 0.6,
  },
  semFilhosTexto: {
    fontSize: 13,
    color: '#666',
  },
  cartaoFilhoPerfil: {
    backgroundColor: '#F7F5EE',
    borderWidth: 1,
    borderColor: '#E2DDD0',
    borderRadius: 12,
    padding: 12,
    gap: 3,
  },
  cartaoFilhoNome: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111',
  },
  cartaoFilhoDetalhe: {
    fontSize: 12,
    color: '#444',
  },
  cartaoFilhoTags: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2E7D32',
    marginTop: 2,
  },
  listaPerfilContainer: {
    gap: 18,
  },
  itemPerfil: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  itemPerfilTexto: {
    fontSize: 16,
    fontWeight: '400',
    color: '#111',
    letterSpacing: 0.6,
  },
  btnSairPerfil: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
  },
  btnSairPerfilTexto: {
    color: '#B91C1C',
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  btnExcluirPerfil: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 10,
    backgroundColor: '#B91C1C',
  },
  btnDesabilitado: {
    opacity: 0.65,
  },
  btnExcluirPerfilTexto: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 0.6,
  },
  caixaConfirmacaoExclusao: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 12,
    padding: 14,
    gap: 8,
  },
  tituloConfirmacaoExclusao: {
    fontSize: 14,
    fontWeight: '700',
    color: '#991B1B',
  },
  textoConfirmacaoExclusao: {
    fontSize: 12,
    color: '#7F1D1D',
  },
  botoesConfirmacaoRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  btnCancelarExclusao: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  btnCancelarExclusaoTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  btnConfirmarExclusao: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#B91C1C',
  },
  btnConfirmarExclusaoTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFF',
  },
});