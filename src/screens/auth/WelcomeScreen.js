import React from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

export default function WelcomeScreen({ onAvancar }) {
  return (
    <View style={styles.containerWelcome}>
      <View style={styles.imageContainer}>
        <Image source={require('../../../BEMVI_01.png')} style={styles.logo} />
      </View>

      <View style={styles.textContainerWelcome}>
        <Text style={styles.textoAcolhimento}>
          Plataforma de acolhimento, conexão e indicação para mães atípicas,
          criada para fortalecer redes de apoio, facilitar o acesso a profissionais e
          promover inclusão no dia a dia.
        </Text>
      </View>

      <TouchableOpacity style={styles.btnSeta} onPress={onAvancar}>
        <Ionicons name="arrow-forward" size={24} color="#FFF" />
      </TouchableOpacity>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  containerWelcome: {
    flex: 1,
    backgroundColor: '#F5F5DC',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 24,
  },
  imageContainer: {
    alignItems: 'center',
  },
  logo: {
    width: 280,
    height: 280,
    resizeMode: 'contain',
  },
  textContainerWelcome: {
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 600,
    width: '100%',
  },
  textoAcolhimento: {
    fontSize: 18,
    fontWeight: '500',
    color: '#3E5C5B',
    textAlign: 'center',
    lineHeight: 28,
    letterSpacing: 0.5,
  },
  btnSeta: {
    backgroundColor: '#000',
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
});