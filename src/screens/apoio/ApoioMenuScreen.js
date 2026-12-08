import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';

export default function ApoioMenuScreen({ onVoltarInicio, onSelecionarModalidade }) {
  const { cadastrouMaeAtipica } = useAuth();

  return (
    <ScrollView
      style={styles.scrollApoio}
      contentContainerStyle={styles.contentApoio}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topoListaProfissionais}>
        <TouchableOpacity
          onPress={() =>
            onVoltarInicio(cadastrouMaeAtipica ? 'bem_vindo_mae' : 'inicio')
          }
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Voltar para a tela inicial"
        >
          <Ionicons name="arrow-back" size={26} color="#111" />
        </TouchableOpacity>
        <Text style={styles.tituloListaProfissionais}>APOIO</Text>
      </View>

      <Text style={styles.perguntaApoio}>Como você quer receber apoio agora?</Text>
      <Text style={styles.subtituloApoio}>
        Escolha a opção que faz mais sentido para você.
      </Text>

      <TouchableOpacity
        style={[styles.cartaoApoio, styles.cartaoApoioAzul]}
        onPress={() => onSelecionarModalidade('individual')}
        activeOpacity={0.85}
      >
        <View style={styles.iconeQuadradoApoio}>
          <Ionicons name="chatbubble-outline" size={32} color="#111" />
        </View>
        <View style={styles.textosCartaoApoio}>
          <Text style={styles.tituloCartaoApoio}>CONVERSA INDIVIDUAL</Text>
          <Text style={styles.descricaoCartaoApoio}>
            Converse com uma mãe acolhedora.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={22} color="#111" />
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.cartaoApoio, styles.cartaoApoioVerde]}
        onPress={() => onSelecionarModalidade('grupo')}
        activeOpacity={0.85}
      >
        <View style={styles.iconeQuadradoApoio}>
          <Ionicons name="people-outline" size={32} color="#111" />
        </View>
        <View style={styles.textosCartaoApoio}>
          <Text style={styles.tituloCartaoApoio}>GRUPO DE APOIO</Text>
          <Text style={styles.descricaoCartaoApoio}>
            Participe de uma roda com outras mães.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={22} color="#111" />
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.cartaoApoio, styles.cartaoApoioDourado]}
        onPress={() => onSelecionarModalidade('anonima')}
        activeOpacity={0.85}
      >
        <View style={styles.iconeQuadradoApoio}>
          <Ionicons name="close-circle-outline" size={32} color="#111" />
        </View>
        <View style={styles.textosCartaoApoio}>
          <Text style={styles.tituloCartaoApoio}>CONVERSA ANÔNIMA</Text>
          <Text style={styles.descricaoCartaoApoio}>
            Converse sem mostrar o seu nome.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={22} color="#111" />
      </TouchableOpacity>

      <Text style={styles.rodapeApoio}>
        {'Você não precisa passar por isso sozinha.\nEstamos aqui para ouvir.'}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollApoio: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  contentApoio: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 24,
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
  perguntaApoio: {
    fontSize: 17,
    fontWeight: '400',
    color: '#111',
    textAlign: 'center',
    lineHeight: 23,
    paddingHorizontal: 14,
    marginBottom: 6,
  },
  subtituloApoio: {
    fontSize: 12,
    fontWeight: '400',
    color: '#4B5563',
    textAlign: 'center',
    marginBottom: 20,
  },
  cartaoApoio: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
  },
  cartaoApoioAzul: {
    backgroundColor: '#7A9FB2',
  },
  cartaoApoioVerde: {
    backgroundColor: '#199E1F',
  },
  cartaoApoioDourado: {
    backgroundColor: '#C5A55A',
  },
  iconeQuadradoApoio: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textosCartaoApoio: {
    flex: 1,
  },
  tituloCartaoApoio: {
    fontSize: 15,
    fontWeight: '500',
    color: '#111',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  descricaoCartaoApoio: {
    fontSize: 12,
    fontWeight: '400',
    color: '#111',
    lineHeight: 16,
  },
  rodapeApoio: {
    fontSize: 12,
    fontWeight: '400',
    color: '#4B5563',
    textAlign: 'center',
    lineHeight: 17,
    marginTop: 10,
  },
});