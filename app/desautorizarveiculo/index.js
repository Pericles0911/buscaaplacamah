import { useState } from 'react';
import { View, Text, TextInput, Button, Alert } from 'react-native';
import { db } from '../../firebase';
import { doc, getDoc, updateDoc, serverTimestamp, collection, addDoc } from 'firebase/firestore';
import { obterDadosGuardaLogado } from '../../services/guardaLogado';

export default function DesautorizarVeiculo() {
  const [placa, setPlaca] = useState('');
  const [veiculo, setVeiculo] = useState(null);
  const [carregando, setCarregando] = useState(false);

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

  const buscarVeiculo = async () => {
    const placaFormatada = placa.trim().toUpperCase();

    if (!placaFormatada) {
      Alert.alert('Atenção', 'Digite a placa.');
      return;
    }

    try {
      setCarregando(true);
      setVeiculo(null);

      const ref = doc(db, 'Veiculos', placaFormatada);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        Alert.alert('Não encontrado', 'Veículo não cadastrado.');
        return;
      }

      setVeiculo({ id: snap.id, ...snap.data() });
    } catch (error) {
      console.log('Erro ao buscar veículo:', error);
      Alert.alert('Erro', 'Não foi possível buscar o veículo.');
    } finally {
      setCarregando(false);
    }
  };

  const confirmarDesautorizacao = () => {
    if (!veiculo) {
      Alert.alert('Atenção', 'Busque um veículo primeiro.');
      return;
    }

    if (veiculo.autorizado === false) {
      Alert.alert('Atenção', 'Este veículo já está desautorizado.');
      return;
    }

    Alert.alert(
      'Confirmar desautorização',
      `Deseja desautorizar o veículo ${placa.trim().toUpperCase()}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Desautorizar', style: 'destructive', onPress: desautorizarVeiculo },
      ]
    );
  };

  const desautorizarVeiculo = async () => {
    const placaFormatada = placa.trim().toUpperCase();

    try {
      setCarregando(true);

      const guarda = await obterDadosGuardaLogado();

      await updateDoc(doc(db, 'Veiculos', placaFormatada), {
        autorizado: false,
        desautorizadoPor: guarda.nomeCompleto || '',
        desautorizadoPorUid: guarda.matricula || '',
        dataDesautorizacao: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // registrar movimentação de desautorização
      try {
        await addDoc(collection(db, 'movimentacoes'), {
          placa: placaFormatada,
          acao: 'desautorizado',
          guardaNome: guarda.nomeCompleto || '',
          guardaUid: guarda.matricula || '',
          dataHora: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Não foi possível registrar movimentação de desautorização:', err);
      }

      Alert.alert('Sucesso', 'Veículo desautorizado com sucesso.');

      const snapAtualizado = await getDoc(doc(db, 'Veiculos', placaFormatada));
      if (snapAtualizado.exists()) {
        setVeiculo({ id: snapAtualizado.id, ...snapAtualizado.data() });
      }
    } catch (error) {
      console.log('Erro ao desautorizar veículo:', error);
      Alert.alert('Erro', 'Não foi possível desautorizar o veículo.');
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
        Desautorizar Veículo
      </Text>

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

          <Text>Autorizado por: {veiculo.autorizadoPor || '-'}</Text>
          <Text>UID/Matrícula de quem autorizou: {veiculo.autorizadoPorUid || '-'}</Text>
          <Text>Data da autorização: {formatarData(veiculo.dataAutorizacao)}</Text>

          {!veiculo.autorizado && (
            <>
              <Text>Desautorizado por: {veiculo.desautorizadoPor || '-'}</Text>
              <Text>UID/Matrícula de quem desautorizou: {veiculo.desautorizadoPorUid || '-'}</Text>
              <Text>Data da desautorização: {formatarData(veiculo.dataDesautorizacao)}</Text>
            </>
          )}

          <View style={{ marginTop: 10 }}>
            <Button
              title={carregando ? 'Processando...' : 'Desautorizar Veículo'}
              onPress={confirmarDesautorizacao}
              disabled={carregando || veiculo.autorizado === false}
              color="red"
            />
          </View>
        </View>
      )}
    </View>
  );
}
