import { useState } from 'react';
import { View, Text, TextInput, Button, Alert } from 'react-native';
import { db } from '../../firebase';
import { doc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function RegistrarSaida() {
  const [placa, setPlaca] = useState('');
  const [veiculo, setVeiculo] = useState(null);
  const [carregando, setCarregando] = useState(false);

  const buscarVeiculo = async () => {
    const placaFormatada = placa.trim().toUpperCase();

    if (!placaFormatada) {
      Alert.alert('Atenção', 'Digite a placa.');
      return;
    }

    try {
      setCarregando(true);
      setVeiculo(null);

      const docRef = doc(db, 'Veiculos', placaFormatada);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        Alert.alert('Não encontrado', 'Veículo não cadastrado.');
        return;
      }

      setVeiculo(docSnap.data());
    } catch (error) {
      console.log('Erro ao buscar veículo:', error);
      Alert.alert('Erro', 'Não foi possível buscar o veículo.');
    } finally {
      setCarregando(false);
    }
  };

  const registrarSaida = async () => {
    const placaFormatada = placa.trim().toUpperCase();

    if (!veiculo) {
      Alert.alert('Atenção', 'Busque um veículo primeiro.');
      return;
    }

    try {
      setCarregando(true);

      await addDoc(collection(db, 'movimentacoes'), {
        placa: placaFormatada,
        condutor: veiculo.condutor || '',
        ocupacao: veiculo.ocupacao || '',
        observacao: veiculo.observacao || '',
        acao: 'saida',
        dataHora: serverTimestamp(),
        postoId: 'CAT',
        postoNome: 'Contencioso Administrativo Tributário',
        guardaNome: 'Péricles Ranieri de Sá Leal Amorim',
        guardaUid: '163786',
      });

      Alert.alert('Sucesso', 'Saída registrada com sucesso.');
      setPlaca('');
      setVeiculo(null);
    } catch (error) {
      console.log('Erro ao registrar saída:', error);
      Alert.alert('Erro', 'Não foi possível registrar a saída.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <View style={{ flex: 1, padding: 20, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: 'bold' }}>Registrar Saída</Text>

      <Text>Placa</Text>
      <TextInput
        value={placa}
        onChangeText={setPlaca}
        autoCapitalize="characters"
        placeholder="Digite a placa"
        style={{
          borderWidth: 1,
          borderColor: '#999',
          borderRadius: 8,
          padding: 10,
        }}
      />

      <Button
        title={carregando ? 'Buscando...' : 'Buscar Veículo'}
        onPress={buscarVeiculo}
        disabled={carregando}
      />

      {veiculo && (
        <View
          style={{
            marginTop: 20,
            padding: 15,
            borderWidth: 1,
            borderColor: '#ccc',
            borderRadius: 10,
            gap: 6,
          }}
        >
          <Text>
            <Text style={{ fontWeight: 'bold' }}>Placa:</Text> {placa.trim().toUpperCase()}
          </Text>
          <Text>
            <Text style={{ fontWeight: 'bold' }}>Condutor:</Text> {veiculo.condutor || '-'}
          </Text>
          <Text>
            <Text style={{ fontWeight: 'bold' }}>Ocupação:</Text> {veiculo.ocupacao || '-'}
          </Text>
          <Text>
            <Text style={{ fontWeight: 'bold' }}>Descrição:</Text> {veiculo.descricao || '-'}
          </Text>
          <Text>
            <Text style={{ fontWeight: 'bold' }}>Autorizado:</Text> {veiculo.autorizado ? 'Sim' : 'Não'}
          </Text>

          <View style={{ marginTop: 10 }}>
            <Button
              title={carregando ? 'Registrando...' : 'Confirmar Saída'}
              onPress={registrarSaida}
              disabled={carregando}
            />
          </View>
        </View>
      )}
    </View>
  );
}