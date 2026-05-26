import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Device from 'expo-device';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import React, { useContext, useEffect, useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemeContext } from '../ThemeContext';

const TimeInput = ({ time, onRemove, theme }) => {
  const [h, m] = time.split(':');
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <TextInput style={{ backgroundColor: theme.bg1, color: theme.subText, fontSize: 24, textAlign: 'center', borderRadius: 10, width: 70, paddingVertical: 10, borderWidth: 1, borderColor: theme.border }} value={h} editable={false} />
        <Text style={{ color: theme.text, fontSize: 24, marginHorizontal: 10 }}>:</Text>
        <TextInput style={{ backgroundColor: theme.bg1, color: theme.subText, fontSize: 24, textAlign: 'center', borderRadius: 10, width: 70, paddingVertical: 10, borderWidth: 1, borderColor: theme.border }} value={m} editable={false} />
      </View>
      <TouchableOpacity onPress={onRemove} style={{ padding: 10, marginLeft: 15 }}><Text style={{ color: '#ff4444', fontWeight: 'bold' }}>X</Text></TouchableOpacity>
    </View>
  );
};

export default function SettingsScreen() {
  const { theme, changeTheme } = useContext(ThemeContext);
  const [mensagensIA, setMensagensIA] = useState([]);
  const [mensagensProprias, setMensagensProprias] = useState([]);
  const [horaNotificacao, setHoraNotificacao] = useState('06');
  const [minutoNotificacao, setMinutoNotificacao] = useState('10');
  const [horariosNotificacao, setHorariosNotificacao] = useState<string[]>([]); 

  useEffect(() => { verificarUsuario(); }, []);

  const verificarUsuario = async () => {
    try {
      const salvasIA = await AsyncStorage.getItem('@mensagens_ia');
      const salvasManuais = await AsyncStorage.getItem('@mensagens_manuais');
      setMensagensIA(salvasIA ? JSON.parse(salvasIA) : []);
      setMensagensProprias(salvasManuais ? JSON.parse(salvasManuais) : []);

      const horariosSalvos = await AsyncStorage.getItem('@horarios_notificacao');
      setHorariosNotificacao(horariosSalvos ? JSON.parse(horariosSalvos) : ['06:10']);
    } catch (e) { Alert.alert("Erro", "Falha ao carregar configurações."); }
  };

  const mudarTema = (id) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    changeTheme(id);
  };

  const adcionarHorario = () => {
    const h1 = parseInt(horaNotificacao), m1 = parseInt(minutoNotificacao);
    if (isNaN(h1) || h1 > 23 || isNaN(m1) || m1 > 59) { Alert.alert('Ops', 'Horário inválido.'); return; }
    const fh = h1.toString().padStart(2, '0'), fm = m1.toString().padStart(2, '0');
    const novoHorario = `${fh}:${fm}`;

    if (horariosNotificacao.includes(novoHorario)) { Alert.alert('Ops', 'Este horário já foi adicionado.'); return; }
    setHorariosNotificacao([...horariosNotificacao, novoHorario]);
    setHoraNotificacao('06'); setMinutoNotificacao('10');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const removerHorario = (timeToRemove) => setHorariosNotificacao(horariosNotificacao.filter(t => t !== timeToRemove));

  const atualizarTodasNotificacoes = async (novaListaIA, listaManuais, horarios) => {
    if (!Device.isDevice) return;
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;

    await Notifications.cancelAllScheduledNotificationsAsync();
    const todasFrases = [...novaListaIA, ...listaManuais];
    if (todasFrases.length === 0) return;

    for (const hor of horarios) {
      const [h, m] = hor.split(':');
      await Notifications.scheduleNotificationAsync({
        content: { 
          title: "Apoio do Foco", 
          body: todasFrases[Math.floor(Math.random() * todasFrases.length)].texto || todasFrases[Math.floor(Math.random() * todasFrases.length)],
          data: { screen: 'index' } 
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: parseInt(h), minute: parseInt(m) },
      });
    }
    Alert.alert('Sucesso', 'Configurações salvas e notificações agendadas!');
  };

  const salvarConfigs = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (horariosNotificacao.length === 0) { Alert.alert('Ops', 'Adicione pelo menos um horário.'); return; }
    await AsyncStorage.setItem('@horarios_notificacao', JSON.stringify(horariosNotificacao));
    atualizarTodasNotificacoes(mensagensIA, mensagensProprias, horariosNotificacao);
  };

  const resetarApp = () => {
    Alert.alert("Atenção", "Apagar frases da IA e redefinir horários?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sim", onPress: async () => { 
        await AsyncStorage.removeItem('@mensagens_ia');
        await AsyncStorage.removeItem('@horarios_notificacao');
        setHorariosNotificacao(['06:10']); setMensagensIA([]); 
        
        Alert.alert("Sucesso", "Você será redirecionado para refazer sua entrevista.", [
          { text: "OK", onPress: () => router.navigate('/') } 
        ]);
      }}
    ]);
  };

  return (
    <LinearGradient colors={[theme.bg1, theme.bg2]} style={{ flex: 1, padding: 20 }}>
      <Text style={{ color: theme.primary, fontSize: 24, fontWeight: 'bold', marginTop: 40, marginBottom: 20, textAlign: 'center' }}>Configurações</Text>
      
      <ScrollView style={{width: '100%'}} contentContainerStyle={{flexGrow: 1}} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        
        {/* NOVO BLOCO: SELETOR DE TEMAS */}
        <View style={{ backgroundColor: theme.card, borderRadius: 15, padding: 20, width: '100%', borderWidth: 1, borderColor: theme.border, marginBottom: 20 }}>
          <Text style={{ color: theme.primary, fontWeight: 'bold', marginBottom: 15 }}>Essência Visual do App</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <TouchableOpacity onPress={() => mudarTema('neon')} style={{ padding: 10, borderWidth: 1, borderColor: theme.id === 'neon' ? theme.primary : theme.border, borderRadius: 8, flex: 1, marginRight: 5, alignItems: 'center', backgroundColor: '#1E1E1E' }}><Text style={{ color: '#fff', fontSize: 12 }}>Neon</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => mudarTema('paz')} style={{ padding: 10, borderWidth: 1, borderColor: theme.id === 'paz' ? theme.primary : theme.border, borderRadius: 8, flex: 1, marginRight: 5, alignItems: 'center', backgroundColor: '#FFFFFF' }}><Text style={{ color: '#121212', fontSize: 12 }}>Paz</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => mudarTema('natureza')} style={{ padding: 10, borderWidth: 1, borderColor: theme.id === 'natureza' ? theme.primary : theme.border, borderRadius: 8, flex: 1, alignItems: 'center', backgroundColor: '#162B22' }}><Text style={{ color: '#E0E0E0', fontSize: 12 }}>Natureza</Text></TouchableOpacity>
          </View>
        </View>

        <View style={{ backgroundColor: theme.card, borderRadius: 15, padding: 20, width: '100%', borderWidth: 1, borderColor: theme.border }}>
          <Text style={{ color: theme.primary, fontWeight: 'bold', marginBottom: 10 }}>Apoio da IA</Text>
          <TouchableOpacity style={{ backgroundColor: '#ff4444', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 10 }} onPress={resetarApp}>
            <Text style={{color: '#fff', fontWeight: 'bold'}}>Refazer Entrevista da IA</Text>
          </TouchableOpacity>
        </View>

        <View style={{ backgroundColor: theme.card, borderRadius: 15, padding: 20, width: '100%', borderWidth: 1, borderColor: theme.border, marginTop: 20 }}>
          <Text style={{ color: theme.primary, fontWeight: 'bold', marginBottom: 5 }}>Horários de Motivação Diária</Text>
          <Text style={{ color: theme.subText, fontSize: 12, marginBottom: 15, textAlign: 'center' }}>Receba uma frase nestes horários todos os dias.</Text>
          
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 15 }}>
            <TextInput style={{ backgroundColor: theme.bg1, color: theme.text, fontSize: 24, textAlign: 'center', borderRadius: 10, width: 70, paddingVertical: 10, borderWidth: 1, borderColor: theme.border }} value={horaNotificacao} onChangeText={setHoraNotificacao} keyboardType="numeric" maxLength={2} />
            <Text style={{ color: theme.text, fontSize: 24, marginHorizontal: 10 }}>:</Text>
            <TextInput style={{ backgroundColor: theme.bg1, color: theme.text, fontSize: 24, textAlign: 'center', borderRadius: 10, width: 70, paddingVertical: 10, borderWidth: 1, borderColor: theme.border }} value={minutoNotificacao} onChangeText={setMinutoNotificacao} keyboardType="numeric" maxLength={2} />
            <TouchableOpacity style={{ backgroundColor: theme.primary, justifyContent: 'center', alignItems: 'center', width: 50, height: 50, borderRadius: 10, marginLeft: 15 }} onPress={adcionarHorario}><Text style={{ color: theme.bg1, fontWeight: 'bold', fontSize: 20 }}>+</Text></TouchableOpacity>
          </View>
          {horariosNotificacao.map((time, index) => <TimeInput key={index} time={time} onRemove={() => removerHorario(time)} theme={theme} />)}
        </View>
        <TouchableOpacity style={{ backgroundColor: theme.primary, padding: 15, borderRadius: 12, width: '100%', alignItems: 'center', marginTop: 30, marginBottom: 40 }} onPress={salvarConfigs}><Text style={{ color: theme.bg1, fontWeight: 'bold', fontSize: 16 }}>Salvar Configurações</Text></TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}