import { View, Text, TextInput, Button, Alert } from 'react-native';
import { useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { db } from '../../firebase';
import { doc, getDoc } from 'firebase/firestore';

export default function BuscarPlaca() {
  const params = useLocalSearchParams();

  const [placa, setPlaca] = useState('');
  const [veiculo, setVeiculo] = useState(null);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    if (params?.placa) {
      const placaRecebida = String(params.placa).trim().toUpperCase();
      setPlaca(placaRecebida);
      buscarVeiculo(placaRecebida);
    }
  }, [params?.placa]);

  const formatarData = (valor) => {
    if (!valor) return '-';

    try {
      if (typeof valor.toDate === 'function') {
        return valor.toDate().toLocaleString('pt-BR');
      }

      if (valor instanceof Date) {
        return valor.toLocaleString('pt-BR');
      }

      return String(valor);
    } catch {
      return '-';
    }
  };

  const buscarVeiculo = async (placaParam) => {
    const placaBusca = (placaParam || placa || '').trim().toUpperCase();

    if (!placaBusca) {
      Alert.alert('Atenção', 'Digite a placa.');
      return;
    }

    try {
      setCarregando(true);
      setVeiculo(null);

      const docRef = doc(db, 'Veiculos', placaBusca);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        Alert.alert('Não encontrado', 'Veículo não cadastrado.');
        return;
      }

      setVeiculo({ id: docSnap.id, ...docSnap.data() });
    } catch (error) {
      console.log('Erro ao buscar veículo:', error);
      Alert.alert('Erro', 'Não foi possível buscar o veículo.');
    } finally {
      setCarregando(false);
    }
  };

  const corStatus = veiculo?.autorizado ? '#1b5e20' : '#b71c1c';
  const fundoStatus = veiculo?.autorizado ? '#e8f5e9' : '#ffebee';
  const bordaStatus = veiculo?.autorizado ? '#66bb6a' : '#ef5350';
  const textoStatus = veiculo?.autorizado ? 'AUTORIZADO' : 'DESAUTORIZADO';

  return (
    <View style={{ flex: 1, padding: 20, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: 'bold' }}>
        Buscar Autorização
      </Text>

      <Text>Digite a placa</Text>

      <TextInput
        value={placa}
        onChangeText={setPlaca}
        autoCapitalize="characters"
        placeholder="Ex: ABC1D23"
        style={{
          borderWidth: 1,
          borderColor: '#999',
          borderRadius: 8,
          padding: 10,
        }}
      />

      <Button
        title={carregando ? 'Buscando...' : 'Buscar'}
        onPress={() => buscarVeiculo()}
        disabled={carregando}
      />

      {veiculo && (
        <View
          style={{
            marginTop: 20,
            gap: 8,
            padding: 15,
            borderWidth: 1,
            borderColor: '#ccc',
            borderRadius: 10,
            backgroundColor: '#f7f7f7',
          }}
        >
          <Text style={{ fontWeight: 'bold', fontSize: 18 }}>
            Veículo: {placa.trim().toUpperCase()}
          </Text>

          <View
            style={{
              alignSelf: 'flex-start',
              backgroundColor: fundoStatus,
              borderColor: bordaStatus,
              borderWidth: 1,
              borderRadius: 20,
              paddingHorizontal: 12,
              paddingVertical: 5,
              marginTop: 4,
              marginBottom: 8,
            }}
          >
            <Text style={{ color: corStatus, fontWeight: 'bold' }}>
              {textoStatus}
            </Text>
          </View>

          <Text>Condutor: {veiculo.condutor || '-'}</Text>
          <Text>Ocupação: {veiculo.ocupacao || '-'}</Text>
          <Text>Descrição: {veiculo.descricao || '-'}</Text>
          <Text>Observação: {veiculo.observacao || '-'}</Text>

          <View
            style={{
              marginTop: 10,
              paddingTop: 10,
              borderTopWidth: 1,
              borderTopColor: '#ddd',
              gap: 6,
            }}
          >
            <Text style={{ fontWeight: 'bold' }}>Dados da autorização</Text>
            <Text>Autorizado por: {veiculo.autorizadoPor || '-'}</Text>
            <Text>
              UID/Matrícula de quem autorizou:{' '}
              {veiculo.autorizadoPorMatricula || veiculo.autorizadoPorUid || '-'}
            </Text>
            <Text>Data da autorização: {formatarData(veiculo.dataAutorizacao)}</Text>
          </View>

          {!veiculo.autorizado && (
            <View
              style={{
                marginTop: 10,
                paddingTop: 10,
                borderTopWidth: 1,
                borderTopColor: '#ddd',
                gap: 6,
              }}
            >
              <Text style={{ fontWeight: 'bold' }}>Dados da desautorização</Text>
              <Text>Desautorizado por: {veiculo.desautorizadoPor || '-'}</Text>
              <Text>
                UID/Matrícula de quem desautorizou:{' '}
                {veiculo.desautorizadoPorMatricula || veiculo.desautorizadoPorUid || '-'}
              </Text>
              <Text>Data da desautorização: {formatarData(veiculo.dataDesautorizacao)}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}