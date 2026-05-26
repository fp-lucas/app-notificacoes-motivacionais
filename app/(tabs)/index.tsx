import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useContext, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemeContext } from '../ThemeContext';
// Aqui nós importamos a inteligência do seu arquivo separado:
import { gerarFrases, refazerUmaFrase } from '../../services/geminiApi';

export default function App() {
  const { theme, changeTheme } = useContext(ThemeContext);
  
  const [mensagensIA, setMensagensIA] = useState([]);
  const [mensagensProprias, setMensagensProprias] = useState([]);
  const [fraseAtual, setFraseAtual] = useState("Carregando foco...");
  const [tela, setTela] = useState('carregando');

  const [sentimento, setSentimento] = useState('');
  const [gostos, setGostos] = useState('');
  const [carregandoIA, setCarregandoIA] = useState(false);
  const [frasesTemporarias, setFrasesTemporarias] = useState([]);
  const [quantidadeFrases, setQuantidadeFrases] = useState('20');
  const [carregandoItemIndex, setCarregandoItemIndex] = useState(null);

  const [modalEdicaoVisivel, setModalEdicaoVisivel] = useState(false);
  const [indexEditando, setIndexEditando] = useState(null);
  const [textoEditado, setTextoEditado] = useState('');

  const fadeAnim = useRef(new Animated.Value(1)).current;

  useFocusEffect(
    useCallback(() => {
      verificarUsuario();
    }, [])
  );

  const verificarUsuario = async () => {
    try {
      const temaSalvo = await AsyncStorage.getItem('@tema_app');
      if (!temaSalvo) { setTela('escolhaTema'); return; }

      const salvasIA = await AsyncStorage.getItem('@mensagens_ia');
      const salvasManuais = await AsyncStorage.getItem('@mensagens_manuais');
      
      const listaIA = salvasIA ? JSON.parse(salvasIA) : [];
      const listaManuais = salvasManuais ? JSON.parse(salvasManuais) : [];
      
      setMensagensIA(listaIA); 
      setMensagensProprias(listaManuais);

      if (listaIA && listaIA.length > 0) {
        const todas = [...listaIA, ...listaManuais];
        const itemSorteado = todas[Math.floor(Math.random() * todas.length)];
        const textoParaExibir = typeof itemSorteado === 'string' ? itemSorteado : itemSorteado.texto;
        setFraseAtual(textoParaExibir);
        setTela('principal');
      } else {
        setTela('entrevista');
        setFraseAtual("Carregando foco...");
      }
    } catch (e) { setTela('entrevista'); }
  };

  const animarTrocaFrase = (novaFrase) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true })
    ]).start();
    setTimeout(() => { setFraseAtual(novaFrase); }, 200);
  };

  const sortearFrase = () => {
    const todas = [...mensagensIA, ...mensagensProprias];
    if (todas.length > 0) {
      const itemSorteado = todas[Math.floor(Math.random() * todas.length)];
      const nova = typeof itemSorteado === 'string' ? itemSorteado : itemSorteado.texto;
      animarTrocaFrase(nova);
    }
  };

  const selecionarTemaInicial = async (idTema) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await changeTheme(idTema);
    setTela('entrevista');
  };

  // --- FUNÇÃO REFATORADA 1: Usa o geminiApi.ts ---
  const gerarFrasesComIA = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (sentimento.trim().length < 3 || gostos.trim().length < 3) { Alert.alert("Ops", "Preencha os campos."); return; }
    setCarregandoIA(true);

    try {
      // O código agora viaja até o arquivo geminiApi.ts para fazer o trabalho
      const novasFrases = await gerarFrases(sentimento, gostos, quantidadeFrases);
      setFrasesTemporarias(novasFrases);
      setTela('revisao');
    } catch (error: any) { 
      Alert.alert("Aviso", error.message || "Erro ao gerar frases."); 
    } finally { 
      setCarregandoIA(false); 
    }
  };

  // --- FUNÇÃO REFATORADA 2: Usa o geminiApi.ts ---
  const refazerFrase = async (index) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCarregandoItemIndex(index);
    try {
      // Vai no arquivo geminiApi.ts, pede uma nova frase e volta
      const novaFrase = await refazerUmaFrase(frasesTemporarias[index], sentimento, gostos);
      const novaLista = [...frasesTemporarias]; 
      novaLista[index] = novaFrase;
      setFrasesTemporarias(novaLista);
    } catch (error) { 
      Alert.alert("Erro", "Falha na API."); 
    } finally { 
      setCarregandoItemIndex(null); 
    }
  };

  const excluirFrase = (index) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setFrasesTemporarias(frasesTemporarias.filter((_, i) => i !== index)); };
  
  const abrirModalEdicao = (index) => { setIndexEditando(index); setTextoEditado(frasesTemporarias[index]); setModalEdicaoVisivel(true); };
  
  const salvarEdicaoFrase = () => {
    if (textoEditado.trim() === '') return;
    const novaLista = [...frasesTemporarias]; novaLista[indexEditando] = textoEditado;
    setFrasesTemporarias(novaLista); setModalEdicaoVisivel(false);
  };

  const finalizarRevisao = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (frasesTemporarias.length === 0) { Alert.alert("Atenção", "Tenha pelo menos uma frase!"); return; }
    await AsyncStorage.setItem('@mensagens_ia', JSON.stringify(frasesTemporarias));
    setMensagensIA(frasesTemporarias); setFraseAtual(frasesTemporarias[0]);
    Alert.alert("Tudo pronto!", "Suas frases foram salvas. Verifique os horários na aba Configurações.");
    setTela('principal');
  };

  if (tela === 'carregando') return <View style={{flex: 1, backgroundColor: '#121212', justifyContent: 'center'}}><ActivityIndicator size="large" color="#BB86FC" /></View>;

  if (tela === 'escolhaTema') {
    return (
      <LinearGradient colors={['#121212', '#000000']} style={{flex: 1, padding: 20, justifyContent: 'center'}}>
        <Text style={{color: '#fff', fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 10}}>Sua Essência</Text>
        <Text style={{color: '#aaa', textAlign: 'center', marginBottom: 40}}>Escolha o visual que mais te traz conforto e foco.</Text>
        <TouchableOpacity style={{backgroundColor: '#1E1E1E', padding: 20, borderRadius: 15, marginBottom: 15, borderWidth: 1, borderColor: '#BB86FC'}} onPress={() => selecionarTemaInicial('neon')}><Text style={{color: '#BB86FC', fontSize: 18, fontWeight: 'bold'}}>Neon (Escuro)</Text><Text style={{color: '#ccc', fontSize: 12, marginTop: 5}}>Foco profundo e introspecção.</Text></TouchableOpacity>
        <TouchableOpacity style={{backgroundColor: '#FFFFFF', padding: 20, borderRadius: 15, marginBottom: 15, borderWidth: 1, borderColor: '#0077B6'}} onPress={() => selecionarTemaInicial('paz')}><Text style={{color: '#0077B6', fontSize: 18, fontWeight: 'bold'}}>Paz Interior (Claro)</Text><Text style={{color: '#555', fontSize: 12, marginTop: 5}}>Frescor, clareza e novos começos.</Text></TouchableOpacity>
        <TouchableOpacity style={{backgroundColor: '#162B22', padding: 20, borderRadius: 15, marginBottom: 15, borderWidth: 1, borderColor: '#10B981'}} onPress={() => selecionarTemaInicial('natureza')}><Text style={{color: '#10B981', fontSize: 18, fontWeight: 'bold'}}>Natureza (Verde Escuro)</Text><Text style={{color: '#E0E0E0', fontSize: 12, marginTop: 5}}>Liberdade, ar livre e constância.</Text></TouchableOpacity>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={[theme.bg1, theme.bg2]} style={{ flex: 1 }}>
      {tela === 'entrevista' && (
        <KeyboardAvoidingView style={{ flex: 1, padding: 20 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: 60, paddingBottom: 40, justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
            <Text style={{ color: theme.primary, fontSize: 24, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' }}>Bem-vindo ao Foco</Text>
            <Text style={{ color: theme.subText, marginBottom: 20, textAlign: 'center' }}>Para criar uma experiência única, precisamos te conhecer.</Text>
            
            <Text style={{ color: theme.primary, fontWeight: 'bold', marginBottom: 8, marginTop: 10 }}>O que você está sentindo?</Text>
            <TextInput style={{ backgroundColor: theme.card, color: theme.text, padding: 15, borderRadius: 10, marginBottom: 10, minHeight: 80, textAlignVertical: 'top', borderColor: theme.border, borderWidth: 1 }} placeholder="Ex: Rotina corrida..." placeholderTextColor={theme.subText} value={sentimento} onChangeText={setSentimento} multiline={true} />
            
            <Text style={{ color: theme.primary, fontWeight: 'bold', marginBottom: 8, marginTop: 10 }}>Quais são seus hobbies?</Text>
            <TextInput style={{ backgroundColor: theme.card, color: theme.text, padding: 15, borderRadius: 10, marginBottom: 10, minHeight: 80, textAlignVertical: 'top', borderColor: theme.border, borderWidth: 1 }} placeholder="Ex: Ir para a academia..." placeholderTextColor={theme.subText} value={gostos} onChangeText={setGostos} multiline={true} />
            
            <Text style={{ color: theme.primary, fontWeight: 'bold', marginBottom: 8, marginTop: 10 }}>Quantas frases deseja?</Text>
            <TextInput style={{ backgroundColor: theme.card, color: theme.text, padding: 15, borderRadius: 10, marginBottom: 5, minHeight: 50, borderColor: theme.border, borderWidth: 1 }} placeholder="Ex: 20" placeholderTextColor={theme.subText} value={quantidadeFrases} onChangeText={setQuantidadeFrases} keyboardType="numeric" maxLength={3} />
            <Text style={{ color: theme.subText, fontSize: 12, marginBottom: 15, textAlign: 'center' }}>Recomendado: no mínimo 20 para evitar repetições.</Text>

            <TouchableOpacity style={{ backgroundColor: theme.primary, padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 10 }} onPress={gerarFrasesComIA} disabled={carregandoIA}>{carregandoIA ? <ActivityIndicator color={theme.bg1} /> : <Text style={{ color: theme.bg1, fontWeight: 'bold', fontSize: 16 }}>Gerar Minhas Frases</Text>}</TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      )}

      {tela === 'revisao' && (
        <View style={{ flex: 1, padding: 20 }}>
          <Text style={{ color: theme.primary, fontSize: 24, fontWeight: 'bold', marginTop: 40, textAlign: 'center' }}>Revise suas Frases</Text>
          <ScrollView style={{width: '100%', marginTop: 20, marginBottom: 20}} showsVerticalScrollIndicator={false}>
            {frasesTemporarias.map((frase, index) => (
              <View key={index} style={{ backgroundColor: theme.card, borderRadius: 10, padding: 15, marginBottom: 15, borderWidth: 1, borderColor: theme.border }}>
                {carregandoItemIndex === index ? <ActivityIndicator size="small" color={theme.primary} /> : (
                  <>
                    <Text style={{ color: theme.text, fontSize: 16, fontStyle: 'italic' }}>{frase}</Text>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 10, marginTop: 15 }}>
                      <TouchableOpacity onPress={() => abrirModalEdicao(index)} style={{ padding: 5 }}><Text style={{ color: theme.primary, fontSize: 14 }}>✏️ Editar</Text></TouchableOpacity>
                      <TouchableOpacity onPress={() => refazerFrase(index)} style={{ padding: 5 }}><Text style={{ color: theme.primary, fontSize: 14 }}>🔄 Refazer</Text></TouchableOpacity>
                      <TouchableOpacity onPress={() => excluirFrase(index)} style={{ padding: 5 }}><Text style={{ color: theme.primary, fontSize: 14 }}>🗑️ Excluir</Text></TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
            ))}
          </ScrollView>
          <TouchableOpacity style={{ backgroundColor: theme.primary, padding: 15, borderRadius: 12, alignItems: 'center' }} onPress={finalizarRevisao}><Text style={{ color: theme.bg1, fontWeight: 'bold', fontSize: 16 }}>Confirmar e Salvar</Text></TouchableOpacity>

          <Modal visible={modalEdicaoVisivel} transparent animationType="fade">
            <KeyboardAvoidingView style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              <View style={{ backgroundColor: theme.card, borderRadius: 15, padding: 20, borderWidth: 1, borderColor: theme.border }}>
                <Text style={{ color: theme.primary, fontWeight: 'bold', marginBottom: 10 }}>Editar Frase:</Text>
                <TextInput style={{ backgroundColor: theme.bg1, color: theme.text, padding: 15, borderRadius: 10, marginBottom: 20, minHeight: 100, textAlignVertical: 'top', borderColor: theme.border, borderWidth: 1 }} value={textoEditado} onChangeText={setTextoEditado} multiline />
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <TouchableOpacity onPress={() => setModalEdicaoVisivel(false)} style={{ backgroundColor: '#ff4444', padding: 12, borderRadius: 8, width: '48%', alignItems: 'center' }}><Text style={{ color: '#fff', fontWeight: 'bold' }}>Cancelar</Text></TouchableOpacity>
                  <TouchableOpacity onPress={salvarEdicaoFrase} style={{ backgroundColor: theme.primary, padding: 12, borderRadius: 8, width: '48%', alignItems: 'center' }}><Text style={{ color: theme.bg1, fontWeight: 'bold' }}>Salvar</Text></TouchableOpacity>
                </View>
              </View>
            </KeyboardAvoidingView>
          </Modal>
        </View>
      )}

      {tela === 'principal' && (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: theme.card, borderRadius: 20, padding: 30, width: '100%', alignItems: 'center', elevation: 10, shadowColor: '#000', shadowOffset: {width: 0, height: 5}, shadowOpacity: 0.3, shadowRadius: 5 }}>
            <Text style={{ color: theme.primary, fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>Foco no Agora</Text>
            <Animated.Text style={{ opacity: fadeAnim, color: theme.text, fontSize: 20, textAlign: 'center', lineHeight: 30, marginBottom: 30, fontStyle: 'italic' }}>{fraseAtual}</Animated.Text>
            <TouchableOpacity style={{ backgroundColor: theme.primary, padding: 15, borderRadius: 12, width: '100%', alignItems: 'center' }} onPress={sortearFrase}><Text style={{ color: theme.bg1, fontWeight: 'bold', fontSize: 16 }}>Preciso de força agora</Text></TouchableOpacity>
          </View>
        </View>
      )}
    </LinearGradient>
  );
}