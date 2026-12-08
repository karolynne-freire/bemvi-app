import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function HeaderHome({
  abaHome,
  podeVoltar,
  onVoltarOuMenu,
  cadastrouMaeAtipica,
  onLogout,
  desabilitado,
}) {
  return (
    <View style={styles.headerHome}>
      <TouchableOpacity onPress={onVoltarOuMenu}>
        <Ionicons
          name={podeVoltar ? 'arrow-back' : 'menu-outline'}
          size={28}
          color="#111"
        />
      </TouchableOpacity>

      {abaHome === 'inicio' && !cadastrouMaeAtipica && (
        <Text style={styles.logoTextHome}>Bemvi</Text>
      )}

      <View style={styles.headerRightGroup}>
        {!cadastrouMaeAtipica && (
          <TouchableOpacity
            onPress={onLogout}
            style={styles.btnSairTopo}
            disabled={desabilitado}
          >
            <Ionicons name="log-out-outline" size={20} color="#B91C1C" />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={() =>
            Alert.alert('Notificações', 'Nenhuma nova notificação no momento.')
          }
        >
          <Ionicons name="notifications" size={26} color="#111" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerHome: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 45 : 15,
    paddingBottom: 10,
    backgroundColor: '#FFF',
  },
  headerRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  btnSairTopo: {
    padding: 4,
  },
  logoTextHome: {
    fontSize: 28,
    fontWeight: '400',
    color: '#111',
  },
});