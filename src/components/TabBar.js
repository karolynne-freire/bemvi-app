import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function TabBar({
  abaHome,
  setAbaHome,
  cadastrouMaeAtipica,
  naSecaoApoio,
  naSecaoProfissional,
}) {
  const isInicioAtivo = abaHome === 'inicio' || abaHome === 'bem_vindo_mae';

  return (
    <View style={styles.tabBar}>
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => setAbaHome(cadastrouMaeAtipica ? 'bem_vindo_mae' : 'inicio')}
      >
        <Ionicons name="home" size={24} color={isInicioAtivo ? '#16A34A' : '#111'} />
        <Text style={[styles.tabText, isInicioAtivo && styles.tabTextAtivo]}>
          Inicio
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.tabItem} onPress={() => setAbaHome('apoio')}>
        <Ionicons name="heart" size={24} color={naSecaoApoio ? '#16A34A' : '#111'} />
        <Text style={[styles.tabText, naSecaoApoio && styles.tabTextAtivo]}>
          Apoio
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => setAbaHome('lista_profissionais')}
      >
        <Ionicons
          name="briefcase"
          size={24}
          color={naSecaoProfissional ? '#16A34A' : '#111'}
        />
        <Text style={[styles.tabText, naSecaoProfissional && styles.tabTextAtivo]}>
          Profissional
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.tabItem} onPress={() => setAbaHome('mapa')}>
        <Ionicons
          name="location"
          size={24}
          color={abaHome === 'mapa' ? '#16A34A' : '#111'}
        />
        <Text style={[styles.tabText, abaHome === 'mapa' && styles.tabTextAtivo]}>
          Mapa
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.tabItem} onPress={() => setAbaHome('perfil')}>
        <Ionicons
          name="person"
          size={24}
          color={abaHome === 'perfil' ? '#16A34A' : '#111'}
        />
        <Text style={[styles.tabText, abaHome === 'perfil' && styles.tabTextAtivo]}>
          Perfil
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#D9D9D9',
    paddingTop: 8,
    paddingBottom: Platform.OS === 'android' ? 12 : 8,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  tabText: {
    fontSize: 11,
    color: '#111',
    marginTop: 2,
  },
  tabTextAtivo: {
    color: '#111',
    fontWeight: '600',
  },
});