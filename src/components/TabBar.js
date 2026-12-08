import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/bemviTheme';

export default function TabBar({
  abaHome,
  setAbaHome,
  cadastrouMaeAtipica,
  naSecaoApoio,
  naSecaoProfissional,
}) {
  const isInicioAtivo = abaHome === 'inicio' || abaHome === 'bem_vindo_mae';

  const tabs = [
    {
      key: 'inicio',
      label: 'Início',
      icon: isInicioAtivo ? 'home' : 'home-outline',
      ativo: isInicioAtivo,
      onPress: () => setAbaHome(cadastrouMaeAtipica ? 'bem_vindo_mae' : 'inicio'),
    },
    {
      key: 'apoio',
      label: 'Apoio',
      icon: naSecaoApoio ? 'heart' : 'heart-outline',
      ativo: naSecaoApoio,
      onPress: () => setAbaHome('apoio'),
    },
    {
      key: 'profissional',
      label: 'Especialistas',
      icon: naSecaoProfissional ? 'medkit' : 'medkit-outline',
      ativo: naSecaoProfissional,
      onPress: () => setAbaHome('lista_profissionais'),
    },
    {
      key: 'mapa',
      label: 'Mapa',
      icon: abaHome === 'mapa' ? 'location' : 'location-outline',
      ativo: abaHome === 'mapa',
      onPress: () => setAbaHome('mapa'),
    },
    {
      key: 'perfil',
      label: 'Perfil',
      icon: abaHome === 'perfil' ? 'person' : 'person-outline',
      ativo: abaHome === 'perfil',
      onPress: () => setAbaHome('perfil'),
    },
  ];

  return (
    <View style={styles.tabBar}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.key}
          style={styles.tabItem}
          onPress={tab.onPress}
          activeOpacity={0.75}
        >
          <View style={[styles.iconPill, tab.ativo && styles.iconPillAtiva]}>
            <Ionicons
              name={tab.icon}
              size={21}
              color={tab.ativo ? COLORS.primary : COLORS.textSecondary}
            />
          </View>
          <Text style={[styles.tabText, tab.ativo && styles.tabTextAtivo]}>
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'android' ? 12 : 10,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  iconPill: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 16,
  },
  iconPillAtiva: {
    backgroundColor: COLORS.primaryTint,
  },
  tabText: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  tabTextAtivo: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});