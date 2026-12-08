import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../../../firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import { FILTROS_PROFISSIONAIS } from '../../constants/bemviData';
import ProfissionalCard from '../../components/ProfissionalCard';
import { COLORS, SHADOWS } from '../../theme/bemviTheme';

export default function ListaProfissionaisScreen({
  profissionais,
  modoSalvos = false,
  onVoltar,
  onAbrirSalvos,
  onAbrirDetalhe,
  onAbrirFormulario,
  onEditarProfissional,
  onExcluidoComSucesso,
}) {
  const { uidLogado, cadastrouMaeAtipica } = useAuth();
  const [buscaProfissional, setBuscaProfissional] = useState('');
  const [filtroTagProfissional, setFiltroTagProfissional] = useState('');

  const handleAvaliarCoracoes = async (profId, nota) => {
    const notaLimitada = Math.max(1, Math.min(5, nota));
    if (!auth.currentUser) {
      Alert.alert('Atenção', 'Faça login para avaliar profissionais.');
      return;
    }

    try {
      await updateDoc(doc(db, 'profissionais', profId), {
        coracoes: notaLimitada,
        atualizadoEm: new Date().toISOString(),
      });
    } catch (err) {
      console.log('Erro ao atualizar corações no Firestore:', err);
      Alert.alert('Erro', 'Não foi possível salvar a avaliação.');
    }
  };

  const handleExcluirProfissional = async (prof) => {
    if (!prof) return;
    if (!auth.currentUser || (prof.uid && prof.uid !== auth.currentUser.uid)) {
      Alert.alert('Aviso', 'Apenas a mãe que indicou este profissional pode excluí-lo.');
      return;
    }

    try {
      await deleteDoc(doc(db, 'profissionais', prof.id));
      if (onExcluidoComSucesso) onExcluidoComSucesso(prof.id);
    } catch (err) {
      console.log('Erro ao excluir profissional no Firestore:', err);
      Alert.alert('Erro', 'Não foi possível excluir a indicação.');
    }
  };

  const termoBuscaNormalizado = buscaProfissional.trim().toUpperCase();
  const profissionaisFiltrados = modoSalvos
    ? profissionais
    : profissionais.filter((prof) => {
        const neurosProf = Array.isArray(prof.neurodivergencias)
          ? prof.neurodivergencias
          : Array.isArray(prof.tags)
          ? prof.tags
          : [];
        const matchesTag =
          !filtroTagProfissional || neurosProf.includes(filtroTagProfissional);

        if (!matchesTag) return false;
        if (!termoBuscaNormalizado) return true;

        const camposTexto = [
          prof.nome,
          prof.especialidade,
          prof.cidade,
          prof.sobre,
          ...neurosProf,
          ...(Array.isArray(prof.relatos) ? prof.relatos : []),
        ]
          .join(' ')
          .toUpperCase();

        return camposTexto.includes(termoBuscaNormalizado);
      });

  if (modoSalvos) {
    return (
      <ScrollView
        style={styles.scrollProfissionais}
        contentContainerStyle={styles.contentProfissionais}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={onVoltar}
            style={styles.backBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.tituloSecao}>Especialistas Salvos</Text>
            <Text style={styles.subtituloSecao}>
              Profissionais recomendados pela comunidade BemVi
            </Text>
          </View>
        </View>

        {profissionais.length === 0 ? (
          <View style={[styles.cartaoVazio, SHADOWS.card]}>
            <Ionicons name="heart-outline" size={32} color={COLORS.primary} />
            <Text style={styles.textoVazio}>
              Nenhuma indicação cadastrada ainda. Toque abaixo para compartilhar quem
              acolheu sua família.
            </Text>
          </View>
        ) : (
          profissionais.map((prof) => (
            <ProfissionalCard
              key={prof.id}
              prof={prof}
              uidLogado={uidLogado}
              modoSalvos={true}
              onAvaliar={handleAvaliarCoracoes}
              onAbrirDetalhe={(p) => onAbrirDetalhe(p, 'profissionais')}
              onEditar={(p) => onEditarProfissional(p, 'profissionais')}
              onExcluir={handleExcluirProfissional}
            />
          ))
        )}

        <TouchableOpacity
          style={styles.btnPrimario}
          onPress={() => onAbrirFormulario('profissionais')}
          activeOpacity={0.85}
        >
          <Ionicons name="add-circle-outline" size={20} color={COLORS.white} />
          <Text style={styles.btnPrimarioTexto}>Indicar Profissional</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.scrollProfissionais}
      contentContainerStyle={styles.contentProfissionais}
      showsVerticalScrollIndicator={false}
    >
      {/* Cabeçalho e ação de indicar estilo Bemvi Web */}
      <View style={[styles.bannerTopo, SHADOWS.card]}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={() => onVoltar(cadastrouMaeAtipica ? 'bem_vindo_mae' : 'inicio')}
            style={styles.backBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.tituloSecao}>Especialistas</Text>
            <Text style={styles.subtituloSecao}>
              Avalie e indique profissionais que já acolheram seu filho.
            </Text>
          </View>
        </View>

        <View style={styles.bannerAcoesRow}>
          <TouchableOpacity
            style={styles.btnPrimarioFlex}
            onPress={() => onAbrirFormulario('lista_profissionais')}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={18} color={COLORS.white} />
            <Text style={styles.btnPrimarioTexto}>Indicar Profissional</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnSecundario}
            onPress={onAbrirSalvos}
            activeOpacity={0.85}
          >
            <Ionicons name="bookmark-outline" size={16} color={COLORS.primary} />
            <Text style={styles.btnSecundarioTexto}>
              Salvos{profissionais.length > 0 ? ` (${profissionais.length})` : ''}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Caixa de Busca e Filtros Rápidos */}
      <View style={[styles.caixaFiltro, SHADOWS.card]}>
        <View style={styles.barraBusca}>
          <Ionicons name="search-outline" size={20} color={COLORS.textMuted} />
          <TextInput
            style={styles.inputBusca}
            placeholder="Buscar por nome, especialidade ou apoio..."
            placeholderTextColor={COLORS.textMuted}
            value={buscaProfissional}
            onChangeText={setBuscaProfissional}
          />
          {buscaProfissional.length > 0 && (
            <TouchableOpacity onPress={() => setBuscaProfissional('')}>
              <Ionicons name="close-circle" size={19} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.linhaFiltros}>
          <Text style={styles.labelFiltroRapido}>Filtro rápido:</Text>
          {FILTROS_PROFISSIONAIS.map((tag) => {
            const ativo = filtroTagProfissional === tag;
            return (
              <TouchableOpacity
                key={tag}
                style={[styles.pilulaFiltro, ativo && styles.pilulaFiltroAtiva]}
                onPress={() =>
                  setFiltroTagProfissional((prev) => (prev === tag ? '' : tag))
                }
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.textoPilulaFiltro,
                    ativo && styles.textoPilulaFiltroAtivo,
                  ]}
                >
                  {tag}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {profissionaisFiltrados.length === 0 ? (
        <View style={[styles.cartaoVazio, SHADOWS.card]}>
          <Ionicons name="search-outline" size={30} color={COLORS.primary} />
          <Text style={styles.textoVazio}>
            {profissionais.length === 0
              ? 'Nenhuma indicação cadastrada ainda. Toque em "Indicar Profissional" para compartilhar com a comunidade.'
              : 'Nenhum profissional encontrado com esse filtro ou busca.'}
          </Text>
        </View>
      ) : (
        profissionaisFiltrados.map((prof) => (
          <ProfissionalCard
            key={prof.id}
            prof={prof}
            uidLogado={uidLogado}
            modoSalvos={false}
            onAvaliar={handleAvaliarCoracoes}
            onAbrirDetalhe={(p) => onAbrirDetalhe(p, 'lista_profissionais')}
            onEditar={(p) => onEditarProfissional(p, 'lista_profissionais')}
            onExcluir={handleExcluirProfissional}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollProfissionais: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },
  contentProfissionais: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 28,
  },
  bannerTopo: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.bgSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tituloSecao: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtituloSecao: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  bannerAcoesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  btnPrimarioFlex: {
    flex: 1.4,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnPrimario: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  btnPrimarioTexto: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.white,
  },
  btnSecundario: {
    flex: 1,
    backgroundColor: COLORS.primaryTint,
    borderRadius: 12,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnSecundarioTexto: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  caixaFiltro: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 16,
    gap: 12,
  },
  barraBusca: {
    backgroundColor: COLORS.bgApp,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputBusca: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
    paddingVertical: 0,
  },
  linhaFiltros: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  labelFiltroRapido: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
  },
  pilulaFiltro: {
    backgroundColor: COLORS.bgSoft,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pilulaFiltroAtiva: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  textoPilulaFiltro: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  textoPilulaFiltroAtivo: {
    color: COLORS.white,
  },
  cartaoVazio: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 24,
    marginBottom: 16,
    alignItems: 'center',
    gap: 10,
  },
  textoVazio: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
    textAlign: 'center',
  },
});