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
import { COLORS, SHADOWS } from '../../theme/bemviTheme';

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

  const nomeExibicao =
    nome ||
    auth.currentUser?.displayName ||
    (auth.currentUser?.email ? auth.currentUser.email.split('@')[0] : '') ||
    'Mãe atípica';

  const iniciais = (modoAnonimo ? 'AN' : nomeExibicao)
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const filhosCadastrados = filhos.filter((f) => (f.nome || '').trim().length > 0);

  const resumoFilhos = (() => {
    const validos = filhos.filter(
      (f) =>
        (f.nome || '').trim() ||
        (f.dificuldades && f.dificuldades.length > 0) ||
        (f.outraDificuldade || '').trim()
    );
    if (validos.length === 0) return 'Nenhum filho cadastrado ainda';

    return validos
      .map((f) => {
        const tags = [...(f.dificuldades || [])];
        if ((f.outraDificuldade || '').trim()) {
          tags.push(f.outraDificuldade.trim());
        }
        const sufixo = tags.length > 0 ? tags.join(', ') : 'Filho(a)';
        return (f.nome || '').trim() ? `${f.nome.trim()} (${sufixo})` : sufixo;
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
      {/* Card de cabeçalho do perfil */}
      <View style={[styles.perfilHeaderCard, SHADOWS.card]}>
        <View style={styles.topAccentBar} />
        <View style={styles.avatarCirculo}>
          {modoAnonimo ? (
            <Ionicons name="eye-off-outline" size={28} color={COLORS.primary} />
          ) : (
            <Text style={styles.avatarIniciaisTexto}>{iniciais || 'MA'}</Text>
          )}
        </View>
        <View style={styles.perfilSaudacaoBox}>
          <Text style={styles.perfilSaudacaoTexto}>
            Olá, {modoAnonimo ? 'Anônima' : nomeExibicao}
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
            <Ionicons name="create-outline" size={15} color={COLORS.primary} />
            <Text style={styles.btnCorrigirMaeTexto}>Editar meus dados</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Faixa resumo dos filhos */}
      <View style={[styles.faixaFilhoEditar, SHADOWS.card]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.faixaLabel}>Meus filhos</Text>
          <Text style={styles.faixaFilhoTexto} numberOfLines={2}>
            {resumoFilhos}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.btnEditarFilhosPill}
          onPress={onAbrirEditarFilhos}
        >
          <Text style={styles.faixaEditarTexto}>Editar</Text>
        </TouchableOpacity>
      </View>

      {/* Lista detalhada de filhos */}
      <View style={styles.blocoSecao}>
        <Text style={styles.blocoSecaoTitulo}>Filhos cadastrados</Text>
        {filhosCadastrados.length === 0 ? (
          <Text style={styles.semFilhosTexto}>
            Nenhum filho salvo ainda. Toque em Editar para adicionar.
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
              <View key={f.id} style={[styles.cartaoFilhoPerfil, SHADOWS.card]}>
                <Text style={styles.cartaoFilhoNome}>{f.nome}</Text>
                {detalhe ? (
                  <Text style={styles.cartaoFilhoDetalhe}>{detalhe}</Text>
                ) : null}
                {tags.length > 0 && (
                  <View style={styles.tagsWrap}>
                    {tags.map((t) => (
                      <View key={t} style={styles.tagBadge}>
                        <Text style={styles.tagBadgeText}>{t}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            );
          })
        )}
      </View>

      {/* Comunidade de mães */}
      {perfisComunidade.filter((p) => p.uid !== uidLogado).length > 0 && (
        <View style={styles.blocoSecao}>
          <Text style={styles.blocoSecaoTitulo}>
            Comunidade de mães ({perfisComunidade.filter((p) => p.uid !== uidLogado).length})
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
                <View key={perfilMae.id} style={[styles.cartaoFilhoPerfil, SHADOWS.card]}>
                  <Text style={styles.cartaoFilhoNome}>
                    {perfilMae.nomeExibicao || 'Mãe atípica'}
                  </Text>
                  {resumoFilhosMae ? (
                    <Text style={styles.cartaoFilhoDetalhe}>{resumoFilhosMae}</Text>
                  ) : null}
                </View>
              );
            })}
        </View>
      )}

      {/* Opções da conta */}
      <View style={[styles.menuCard, SHADOWS.card]}>
        <TouchableOpacity
          style={styles.itemPerfil}
          onPress={() =>
            abrirOpcaoPerfil(
              'Histórico',
              'Visualize suas interações, consultas e atividades recentes na plataforma.'
            )
          }
        >
          <Text style={styles.itemPerfilTexto}>Histórico</Text>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemPerfil}
          onPress={() =>
            abrirOpcaoPerfil(
              'Preferências',
              'Personalize suas preferências de rede de apoio, temas e alertas.'
            )
          }
        >
          <Text style={styles.itemPerfilTexto}>Preferências</Text>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.itemPerfil}
          onPress={() =>
            abrirOpcaoPerfil(
              'Acessibilidade',
              'Ajuste recursos de acessibilidade para facilitar seu uso diário.'
            )
          }
        >
          <Text style={styles.itemPerfilTexto}>Acessibilidade</Text>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <View style={styles.itemPerfil}>
          <Text style={styles.itemPerfilTexto}>Modo anônimo</Text>
          <Switch
            value={modoAnonimo}
            onValueChange={alternarModoAnonimo}
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
            thumbColor={COLORS.white}
          />
        </View>

        <TouchableOpacity
          style={styles.itemPerfil}
          onPress={() =>
            abrirOpcaoPerfil(
              'Ajuda',
              'Acesse orientações de uso e canais de apoio da equipe BemVi.'
            )
          }
        >
          <Text style={styles.itemPerfilTexto}>Ajuda</Text>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.itemPerfil, { borderBottomWidth: 0 }]}
          onPress={() =>
            abrirOpcaoPerfil(
              'Sobre',
              'BemVi — Plataforma de acolhimento, conexão e indicação para mães atípicas.'
            )
          }
        >
          <Text style={styles.itemPerfilTexto}>Sobre o BemVi</Text>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.btnSairPerfil}
        onPress={handleLogout}
        disabled={enviandoAuth || excluindoPerfil}
      >
        <Ionicons name="log-out-outline" size={19} color={COLORS.error} />
        <Text style={styles.btnSairPerfilTexto}>
          {enviandoAuth ? 'Saindo...' : 'Sair da conta'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.btnExcluirPerfil, excluindoPerfil && styles.btnDesabilitado]}
        onPress={() => setPedirConfirmacaoExclusao((prev) => !prev)}
        disabled={excluindoPerfil || enviandoAuth}
      >
        <Ionicons name="trash-outline" size={18} color={COLORS.white} />
        <Text style={styles.btnExcluirPerfilTexto}>
          {excluindoPerfil ? 'Excluindo perfil...' : 'Excluir perfil'}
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollPerfil: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },
  contentPerfil: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 30,
  },
  perfilHeaderCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
    overflow: 'hidden',
  },
  topAccentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: COLORS.primary,
  },
  avatarCirculo: {
    width: 66,
    height: 66,
    borderRadius: 22,
    backgroundColor: COLORS.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarIniciaisTexto: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.primary,
  },
  perfilSaudacaoBox: {
    flex: 1,
  },
  perfilSaudacaoTexto: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  perfilEmailTexto: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  perfilSubAnonimo: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 3,
    fontWeight: '700',
  },
  btnCorrigirMae: {
    marginTop: 8,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: COLORS.primaryTint,
  },
  btnCorrigirMaeTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  faixaFilhoEditar: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 18,
  },
  faixaLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 2,
  },
  faixaFilhoTexto: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  btnEditarFilhosPill: {
    backgroundColor: COLORS.primaryTint,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  faixaEditarTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  blocoSecao: {
    marginBottom: 18,
    gap: 8,
  },
  blocoSecaoTitulo: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  semFilhosTexto: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  cartaoFilhoPerfil: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 14,
    gap: 4,
  },
  cartaoFilhoNome: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  cartaoFilhoDetalhe: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  tagBadge: {
    backgroundColor: COLORS.secondaryTint,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  tagBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  menuCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  itemPerfil: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.bgSoft,
  },
  itemPerfilTexto: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  btnSairPerfil: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.error,
    backgroundColor: COLORS.errorTint,
    marginBottom: 10,
  },
  btnSairPerfilTexto: {
    color: COLORS.error,
    fontWeight: '700',
    fontSize: 14,
  },
  btnExcluirPerfil: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: COLORS.error,
  },
  btnDesabilitado: {
    opacity: 0.65,
  },
  btnExcluirPerfilTexto: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
  },
  caixaConfirmacaoExclusao: {
    marginTop: 12,
    backgroundColor: COLORS.errorTint,
    borderWidth: 1,
    borderColor: COLORS.error,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  tituloConfirmacaoExclusao: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.error,
  },
  textoConfirmacaoExclusao: {
    fontSize: 12,
    color: COLORS.textPrimary,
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
    borderRadius: 10,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  btnCancelarExclusaoTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  btnConfirmarExclusao: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: COLORS.error,
  },
  btnConfirmarExclusaoTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
});