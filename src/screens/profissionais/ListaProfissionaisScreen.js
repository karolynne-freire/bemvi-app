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
        contentContainerStyle={styles.contentProfissionaisSalvos}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerVoltarProfissional}>
          <TouchableOpacity
            onPress={onVoltar}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="arrow-back" size={26} color="#111" />
          </TouchableOpacity>
          <Text style={styles.tituloProfissionaisSalvos}>
            {'PROFISSIONAIS\nSALVOS'}
          </Text>
        </View>

        {profissionais.length === 0 ? (
          <View style={styles.cartaoVazioProfissional}>
            <Text style={styles.textoVazioProfissional}>
              Nenhuma indicação cadastrada ainda. Toque abaixo para adicionar.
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
          style={styles.btnAdicionarMaisProfissional}
          onPress={() => onAbrirFormulario('profissionais')}
        >
          <Ionicons name="add-circle-outline" size={20} color="#111" />
          <Text style={styles.btnAdicionarMaisProfissionalTexto}>
            ADICIONAR PROFISSIONAL
          </Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.scrollProfissionais}
      contentContainerStyle={styles.contentListaProfissionais}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topoListaProfissionais}>
        <TouchableOpacity
          onPress={() => onVoltar(cadastrouMaeAtipica ? 'bem_vindo_mae' : 'inicio')}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="arrow-back" size={26} color="#111" />
        </TouchableOpacity>
        <Text style={styles.tituloListaProfissionais}>PROFISSIONAIS</Text>
      </View>

      <View style={styles.barraBuscaProfissionais}>
        <Ionicons name="search" size={22} color="#111" />
        <TextInput
          style={styles.inputBuscaProfissionais}
          placeholder="BUSCAR"
          placeholderTextColor="#111"
          value={buscaProfissional}
          onChangeText={setBuscaProfissional}
        />
        {buscaProfissional.length > 0 && (
          <TouchableOpacity onPress={() => setBuscaProfissional('')}>
            <Ionicons name="close-circle" size={20} color="#111" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.linhaFiltrosProfissionais}>
        {FILTROS_PROFISSIONAIS.map((tag) => {
          const ativo = filtroTagProfissional === tag;
          let estiloBase = styles.filtroTea;
          if (tag === 'TDAH') estiloBase = styles.filtroTdah;
          if (tag === 'TOD') estiloBase = styles.filtroTod;

          return (
            <TouchableOpacity
              key={tag}
              style={[
                styles.pilulaFiltroProfissional,
                estiloBase,
                ativo && styles.filtroProfissionalSelecionado,
              ]}
              onPress={() =>
                setFiltroTagProfissional((prev) => (prev === tag ? '' : tag))
              }
              activeOpacity={0.85}
            >
              <Text style={styles.textoFiltroProfissional}>{tag}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {profissionaisFiltrados.length === 0 ? (
        <View style={styles.cartaoVazioProfissional}>
          <Text style={styles.textoVazioProfissional}>
            {profissionais.length === 0
              ? 'Nenhuma indicação cadastrada ainda. Toque em ADICIONAR INDICAÇÕES para compartilhar com a comunidade.'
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

      <TouchableOpacity
        style={styles.btnSalvosListaProfissionais}
        onPress={onAbrirSalvos}
        activeOpacity={0.85}
      >
        <Text style={styles.btnSalvosListaProfissionaisTexto}>
          SALVOS{profissionais.length > 0 ? ` (${profissionais.length})` : ''}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.btnAdicionarIndicacoesLista}
        onPress={() => onAbrirFormulario('lista_profissionais')}
        activeOpacity={0.85}
      >
        <Text style={styles.btnAdicionarIndicacoesListaTexto}>
          ADICIONAR INDICAÇÕES
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollProfissionais: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  contentListaProfissionais: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 24,
  },
  contentProfissionaisSalvos: {
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 28,
  },
  topoListaProfissionais: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  tituloListaProfissionais: {
    fontSize: 20,
    fontWeight: '400',
    color: '#111',
    letterSpacing: 0.5,
  },
  headerVoltarProfissional: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  tituloProfissionaisSalvos: {
    fontSize: 22,
    fontWeight: '400',
    color: '#111',
    textAlign: 'center',
    letterSpacing: 0.5,
    lineHeight: 28,
    marginBottom: 24,
    flex: 1,
  },
  barraBuscaProfissionais: {
    backgroundColor: '#7A9FB2',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  inputBuscaProfissionais: {
    flex: 1,
    fontSize: 15,
    fontWeight: '400',
    color: '#111',
    letterSpacing: 0.5,
    paddingVertical: 0,
  },
  linhaFiltrosProfissionais: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 20,
  },
  pilulaFiltroProfissional: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filtroTea: {
    backgroundColor: '#19D424',
  },
  filtroTdah: {
    backgroundColor: '#D9D9D9',
  },
  filtroTod: {
    backgroundColor: '#F3C767',
  },
  filtroProfissionalSelecionado: {
    borderWidth: 2,
    borderColor: '#111',
  },
  textoFiltroProfissional: {
    fontSize: 14,
    fontWeight: '400',
    color: '#111',
    letterSpacing: 0.5,
  },
  cartaoVazioProfissional: {
    backgroundColor: '#F7F5EE',
    borderWidth: 1,
    borderColor: '#E2DDD0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  textoVazioProfissional: {
    fontSize: 13,
    color: '#555',
    lineHeight: 19,
    textAlign: 'center',
  },
  btnSalvosListaProfissionais: {
    alignSelf: 'flex-end',
    backgroundColor: '#7A9FB2',
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 22,
    marginTop: 4,
    marginBottom: 14,
  },
  btnSalvosListaProfissionaisTexto: {
    fontSize: 15,
    fontWeight: '400',
    color: '#111',
    letterSpacing: 0.5,
  },
  btnAdicionarIndicacoesLista: {
    backgroundColor: '#199E1F',
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnAdicionarIndicacoesListaTexto: {
    fontSize: 16,
    fontWeight: '400',
    color: '#111',
    letterSpacing: 0.5,
  },
  btnAdicionarMaisProfissional: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#199E1F',
    borderRadius: 12,
    paddingVertical: 13,
  },
  btnAdicionarMaisProfissionalTexto: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111',
    letterSpacing: 0.4,
  },
});