import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import * as Notifications from 'expo-notifications';
import React, { useContext, useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemeContext } from '../ThemeContext';

export default function LembretesScreen() {
  const { theme } = useContext(ThemeContext);
  const [lembretes, setLembretes] = useState([]);
  const [modalVisivel, setModalVisivel] = useState(false);
  
  const [idEditando, setIdEditando] = useState(null);
  const [texto, setTexto] = useState('');
  const [hora, setHora] = useState('19');
  const [minuto, setMinuto] = useState('00');
  const [diasSelecionados, setDiasSelecionados] = useState([2, 3, 4, 5, 6]);

  const diasSemana = [
    { id: 1, nome: 'D' }, { id: 2, nome: 'S' }, { id: 3, nome: 'T' }, 
    { id: 4, nome: 'Q' }, { id: 5, nome: 'Q' }, { id: 6, nome: 'S' }, { id: 7, nome: 'S' }
  ];

  useEffect(() => { carregarLembretes(); }, []);

  const carregarLembretes = async () => {
    const salvos = await AsyncStorage.getItem('@mensagens_manuais');
    if (salvos) setLembretes(JSON.parse(salvos));
  };

  const atualizarTodasNotificacoes = async (novaLista) => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const salvasIA = await AsyncStorage.getItem('@mensagens_ia');
    const horariosSalvos = await AsyncStorage.getItem('@horarios_notificacao');
    
    if (salvasIA && horariosSalvos) {
      const listaIA = JSON.parse(salvasIA);
      const horarios = JSON.parse(horariosSalvos);
      const todasFrases = [...listaIA, ...novaLista];

      if (todasFrases.length > 0) {
        for (const hor of horarios) {
          const [h, m] = hor.split(':');
          await Notifications.scheduleNotificationAsync({
            content: { title: "Apoio do Foco", body: todasFrases[Math.floor(Math.random() * todasFrases.length)]?.texto || todasFrases[Math.floor(Math.random() * todasFrases.length)], data: { screen: 'index' } },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: parseInt(h), minute: parseInt(m) },
          });
        }
      }
    }

    for (const lemb of novaLista) {
      for (const dia of lemb.dias) {
        await Notifications.scheduleNotificationAsync({
          content: { title: "Seu Lembrete", body: lemb.texto, data: { screen: 'lembretes' } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: dia, hour: parseInt(lemb.h), minute: parseInt(lemb.m) },
        });
      }
    }
  };

  const abrirModalNovo = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setIdEditando(null); setTexto(''); setHora('19'); setMinuto('00'); setDiasSelecionados([2, 3, 4, 5, 6]); setModalVisivel(true); };
  const abrirModalEditar = (lemb, index) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setIdEditando(index); setTexto(lemb.texto); setHora(lemb.h); setMinuto(lemb.m); setDiasSelecionados(lemb.dias); setModalVisivel(true); };

  const toggleDia = (idDia) => {
    Haptics.selectionAsync();
    if (diasSelecionados.includes(idDia)) setDiasSelecionados(diasSelecionados.filter(d => d !== idDia));
    else setDiasSelecionados([...diasSelecionados, idDia]);
  };

  const salvarLembrete = async () => {
    if (texto.trim() === '') return;
    const h = parseInt(hora), m = parseInt(minuto);
    if (isNaN(h) || h > 23 || isNaN(m) || m > 59 || diasSelecionados.length === 0) { Alert.alert('Ops', 'Verifique o horário e os dias.'); return; }

    const novoLemb = { texto, h: h.toString().padStart(2, '0'), m: m.toString().padStart(2, '0'), dias: diasSelecionados };
    let novaLista = [...lembretes];
    if (idEditando !== null) novaLista[idEditando] = novoLemb; else novaLista.push(novoLemb);

    setLembretes(novaLista);
    await AsyncStorage.setItem('@mensagens_manuais', JSON.stringify(novaLista));
    atualizarTodasNotificacoes(novaLista);
    setModalVisivel(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const excluir = async (index) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const novaLista = lembretes.filter((_, i) => i !== index);
    setLembretes(novaLista);
    await AsyncStorage.setItem('@mensagens_manuais', JSON.stringify(novaLista));
    atualizarTodasNotificacoes(novaLista);
  };

  return (
    <LinearGradient colors={[theme.bg1, theme.bg2]} style={{ flex: 1, padding: 20, paddingTop: 60 }}>
      <Text style={{ color: theme.primary, fontSize: 28, fontWeight: 'bold' }}>Meus Lembretes</Text>
      <Text style={{ color: theme.subText, marginBottom: 20 }}>Configure avisos personalizados.</Text>

      <ScrollView style={{width: '100%'}} showsVerticalScrollIndicator={false}>
        {lembretes.map((l, i) => (
          <View key={i} style={{ backgroundColor: theme.card, padding: 20, borderRadius: 15, marginBottom: 15, borderWidth: 1, borderColor: theme.border }}>
            <Text style={{ color: theme.text, fontSize: 16, marginBottom: 10, fontWeight: '500' }}>{l.texto}</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 }}>
              <Text style={{ color: theme.subText, fontSize: 14 }}>🕒 {l.h}:{l.m}</Text>
              <Text style={{ color: theme.subText, fontSize: 14 }}>📅 {l.dias.length} dia(s)</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 10 }}>
              <TouchableOpacity onPress={() => abrirModalEditar(l, i)}><Text style={{color: theme.primary}}>✏️ Editar</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => excluir(i)}><Text style={{color: '#ff4444'}}>🗑️ Excluir</Text></TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity style={{ position: 'absolute', bottom: 30, right: 30, backgroundColor: theme.primary, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 5, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 5 }} onPress={abrirModalNovo}>
        <Text style={{ fontSize: 30, color: theme.bg1, fontWeight: 'bold' }}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisivel} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' }}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ backgroundColor: theme.card, padding: 25, borderTopLeftRadius: 25, borderTopRightRadius: 25, maxHeight: '90%', borderWidth: 1, borderColor: theme.border }}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Text style={{ color: theme.primary, fontWeight: 'bold', marginBottom: 10, marginTop: 15 }}>O que deseja lembrar?</Text>
              <TextInput style={{ backgroundColor: theme.bg1, color: theme.text, padding: 15, borderRadius: 10, minHeight: 80, textAlignVertical: 'top', borderWidth: 1, borderColor: theme.border }} value={texto} onChangeText={setTexto} multiline placeholder="Ex: Treino hoje!" placeholderTextColor={theme.subText} />
              
              <Text style={{ color: theme.primary, fontWeight: 'bold', marginBottom: 10, marginTop: 20 }}>Dias da Semana</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                {diasSemana.map(d => (
                  <TouchableOpacity key={d.id} onPress={() => toggleDia(d.id)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: diasSelecionados.includes(d.id) ? theme.primary : theme.bg1, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: theme.border }}>
                    <Text style={{ color: diasSelecionados.includes(d.id) ? theme.bg1 : theme.subText, fontWeight: 'bold' }}>{d.nome}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={{ color: theme.primary, fontWeight: 'bold', marginBottom: 10, marginTop: 20 }}>Horário</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <TextInput style={{ backgroundColor: theme.bg1, color: theme.text, fontSize: 24, textAlign: 'center', borderRadius: 10, width: 80, paddingVertical: 10, borderWidth: 1, borderColor: theme.border }} value={hora} onChangeText={setHora} keyboardType="numeric" maxLength={2} />
                <Text style={{ color: theme.text, fontSize: 24, marginHorizontal: 10 }}>:</Text>
                <TextInput style={{ backgroundColor: theme.bg1, color: theme.text, fontSize: 24, textAlign: 'center', borderRadius: 10, width: 80, paddingVertical: 10, borderWidth: 1, borderColor: theme.border }} value={minuto} onChangeText={setMinuto} keyboardType="numeric" maxLength={2} />
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 30, marginBottom: 20 }}>
                <TouchableOpacity style={{ backgroundColor: '#ff4444', padding: 15, borderRadius: 10, width: '48%', alignItems: 'center' }} onPress={() => setModalVisivel(false)}><Text style={{color: '#fff', fontWeight: 'bold'}}>Cancelar</Text></TouchableOpacity>
                <TouchableOpacity style={{ backgroundColor: theme.primary, padding: 15, borderRadius: 10, width: '48%', alignItems: 'center' }} onPress={salvarLembrete}><Text style={{color: theme.bg1, fontWeight: 'bold'}}>Salvar</Text></TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </LinearGradient>
  );
}