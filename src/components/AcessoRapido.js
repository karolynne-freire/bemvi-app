import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MENSAGENS_RESPIRO, TOPICOS_GUIAS } from '../constants/bemviData';

export default function AcessoRapido({ onAbrirMapa }) {
  const [atalhoRapidoAtivo, setAtalhoRapidoAtivo] = useState(null);
  const [indiceMensagemRespiro, setIndiceMensagemRespiro] = useState(0);

  return (
    <View style={styles.acessoRapidoBox}>
      <Text style={styles.acessoRapidoTitulo}>ACESSO RÁPIDO</Text>
      <View style={styles.acessoRapidoGrid}>
        <TouchableOpacity
          style={[
            styles.quadradoAcessoRapido,
            atalhoRapidoAtivo === 'guias' && styles.quadradoAcessoRapidoAtivo,
          ]}
          onPress={() =>
            setAtalhoRapidoAtivo((prev) => (prev === 'guias' ? null : 'guias'))
          }
          activeOpacity={0.85}
        >
          <Ionicons name="book-outline" size={26} color="#111" />
          <Text style={styles.textoAcessoRapido}>GUIAS</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.quadradoAcessoRapido,
            atalhoRapidoAtivo === 'respiro' && styles.quadradoAcessoRapidoAtivo,
          ]}
          onPress={() => {
            setIndiceMensagemRespiro((prev) => (prev + 1) % MENSAGENS_RESPIRO.length);
            setAtalhoRapidoAtivo('respiro');
          }}
          activeOpacity={0.85}
        >
          <Ionicons name="leaf-outline" size={26} color="#111" />
          <Text style={styles.textoAcessoRapido}>RESPIRO</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quadradoAcessoRapido}
          onPress={() => {
            setAtalhoRapidoAtivo(null);
            onAbrirMapa();
          }}
          activeOpacity={0.85}
        >
          <Ionicons name="location-outline" size={26} color="#111" />
          <Text style={styles.textoAcessoRapido}>LOCAIS</Text>
        </TouchableOpacity>
      </View>

      {atalhoRapidoAtivo === 'guias' && (
        <View style={styles.painelAtalhoRapido}>
          <View style={styles.cabecalhoPainelAtalho}>
            <Text style={styles.tituloPainelAtalho}>DIREITOS E GUIAS RÁPIDOS</Text>
            <TouchableOpacity onPress={() => setAtalhoRapidoAtivo(null)}>
              <Ionicons name="close" size={20} color="#111" />
            </TouchableOpacity>
          </View>
          {TOPICOS_GUIAS.map((item) => (
            <View key={item.id} style={styles.itemGuiaRapido}>
              <Text style={styles.tituloItemGuia}>{item.titulo}</Text>
              <Text style={styles.textoItemGuia}>{item.resumo}</Text>
            </View>
          ))}
        </View>
      )}

      {atalhoRapidoAtivo === 'respiro' && (
        <View style={styles.painelAtalhoRapido}>
          <View style={styles.cabecalhoPainelAtalho}>
            <Text style={styles.tituloPainelAtalho}>PAUSA E CALMA RÁPIDA</Text>
            <TouchableOpacity onPress={() => setAtalhoRapidoAtivo(null)}>
              <Ionicons name="close" size={20} color="#111" />
            </TouchableOpacity>
          </View>
          <Text style={styles.textoMensagemRespiro}>
            {MENSAGENS_RESPIRO[indiceMensagemRespiro]}
          </Text>
          <TouchableOpacity
            style={styles.btnProximaMensagemRespiro}
            onPress={() =>
              setIndiceMensagemRespiro((prev) => (prev + 1) % MENSAGENS_RESPIRO.length)
            }
          >
            <Text style={styles.textoBtnRespiro}>OUTRA MENSAGEM DE APOIO</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  acessoRapidoBox: {
    width: '100%',
  },
  acessoRapidoTitulo: {
    fontSize: 13,
    fontWeight: '400',
    color: '#111',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  acessoRapidoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  quadradoAcessoRapido: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: '#D9D9D9',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 8,
  },
  quadradoAcessoRapidoAtivo: {
    borderWidth: 2,
    borderColor: '#3E5C5B',
    backgroundColor: '#E5E7EB',
  },
  textoAcessoRapido: {
    fontSize: 11,
    fontWeight: '600',
    color: '#111',
    letterSpacing: 0.4,
  },
  painelAtalhoRapido: {
    marginTop: 12,
    backgroundColor: '#F7F5EE',
    borderWidth: 1,
    borderColor: '#D8D2C6',
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  cabecalhoPainelAtalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tituloPainelAtalho: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3E5C5B',
    letterSpacing: 0.4,
  },
  itemGuiaRapido: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 3,
  },
  tituloItemGuia: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111',
  },
  textoItemGuia: {
    fontSize: 12,
    color: '#374151',
    lineHeight: 17,
  },
  textoMensagemRespiro: {
    fontSize: 13,
    color: '#111',
    lineHeight: 19,
  },
  btnProximaMensagemRespiro: {
    alignSelf: 'flex-start',
    backgroundColor: '#7A9FB2',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  textoBtnRespiro: {
    fontSize: 11,
    fontWeight: '700',
    color: '#111',
    letterSpacing: 0.4,
  },
});