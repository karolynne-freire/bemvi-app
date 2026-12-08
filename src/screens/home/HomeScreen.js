import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import AcessoRapido from '../../components/AcessoRapido';

export default function HomeScreen({ abaHome, onNavegar }) {
  const { user, cadastrouMaeAtipica, maesOnline } = useAuth();

  const maeEstaOnline = Boolean(user) || cadastrouMaeAtipica;
  const mostrarContadorMaesOnline = maeEstaOnline && maesOnline > 0;
  const mostrarTelaBemVindoMae =
    mostrarContadorMaesOnline && (abaHome === 'bem_vindo_mae' || abaHome === 'inicio');

  if (mostrarTelaBemVindoMae) {
    return (
      <ScrollView
        style={styles.scrollBemVindo}
        contentContainerStyle={styles.contentBemVindo}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.tituloSejaBemVinda}>SEJA BEM VINDA!</Text>

        {mostrarContadorMaesOnline && (
          <View style={styles.maesOnlineRow}>
            <Text style={styles.maesOnlineTexto}>Mães Online</Text>
            <View style={styles.bolinhaOnline} />
            <Text style={styles.maesOnlineNumero}>{maesOnline}</Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.btnAcaoAzul}
          onPress={() => onNavegar('apoio')}
        >
          <Text style={styles.btnAcaoTexto}>PRECISO CONVERSAR</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnAcaoVerde}
          onPress={() => onNavegar('lista_profissionais')}
        >
          <Text style={styles.btnAcaoTexto}>ENCONTRAR PROFISSIONAL</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnAcaoOuro}
          onPress={() => onNavegar('mapa')}
        >
          <Text style={styles.btnAcaoTexto}>MAPA INCLUSIVO</Text>
        </TouchableOpacity>

        <AcessoRapido onAbrirMapa={() => onNavegar('mapa')} />
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.scrollHome}
      contentContainerStyle={styles.contentHome}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.subtitleHome}>Você não está sozinha.</Text>

      <View style={styles.espacoSuperiorHome} />

      <TouchableOpacity
        style={styles.btnAcaoAzul}
        onPress={() => onNavegar('apoio')}
      >
        <Text style={styles.btnAcaoTexto}>PRECISO CONVERSAR</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.btnHomeVerdeClaro}
        onPress={() => onNavegar('lista_profissionais')}
      >
        <Text style={styles.btnAcaoTexto}>ENCONTRAR PROFISSIONAIS</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.btnHomeAmareloClaro}
        onPress={() => onNavegar('mapa')}
      >
        <Text style={styles.btnAcaoTexto}>MAPA INCLUSIVO</Text>
      </TouchableOpacity>

      <AcessoRapido onAbrirMapa={() => onNavegar('mapa')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollHome: {
    flex: 1,
    backgroundColor: '#FAF7F5',
  },
  contentHome: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 24,
  },
  subtitleHome: {
    textAlign: 'center',
    fontSize: 14,
    color: '#222',
    marginBottom: 14,
  },
  espacoSuperiorHome: {
    height: 110,
  },
  btnHomeVerdeClaro: {
    backgroundColor: '#5EE365',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  btnHomeAmareloClaro: {
    backgroundColor: '#F3C767',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  scrollBemVindo: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  contentBemVindo: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 24,
  },
  tituloSejaBemVinda: {
    fontSize: 22,
    fontWeight: '400',
    color: '#111',
    textAlign: 'center',
    letterSpacing: 0.6,
    marginBottom: 14,
  },
  maesOnlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
  },
  maesOnlineTexto: {
    fontSize: 19,
    fontWeight: '400',
    color: '#111',
  },
  bolinhaOnline: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#000',
  },
  maesOnlineNumero: {
    fontSize: 19,
    fontWeight: '400',
    color: '#111',
  },
  btnAcaoAzul: {
    backgroundColor: '#7A9FB2',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  btnAcaoVerde: {
    backgroundColor: '#199E1F',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  btnAcaoOuro: {
    backgroundColor: '#C5A55A',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  btnAcaoTexto: {
    fontSize: 15,
    fontWeight: '500',
    color: '#111',
    letterSpacing: 0.5,
  },
});