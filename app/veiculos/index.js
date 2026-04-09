import { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Alert,
  TextInput,
  Button,
} from 'react-native';
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  getDoc,
  serverTimestamp,
  addDoc,
} from 'firebase/firestore';
import { db } from '../../firebase';
import { obterDadosGuardaLogado } from '../../services/guardaLogado';

export default function VeiculosScreen() {
  const [veiculos, setVeiculos] = useState([]);
  const [veiculosFiltrados, setVeiculosFiltrados] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [processandoId, setProcessandoId] = useState(null);
  const [filtroPlaca, setFiltroPlaca] = useState('');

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

  const carregarVeiculos = async () => {
    try {
      setCarregando(true);

      const querySnapshot = await getDocs(collection(db, 'Veiculos'));

      const lista = querySnapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      setVeiculos(lista);
      setVeiculosFiltrados(lista);
    } catch (error) {
      console.log('Erro ao carregar veículos:', error);
      Alert.alert('Erro', 'Não foi possível carregar os veículos.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarVeiculos();
  }, []);

  const aplicarFiltro = () => {
    const busca = filtroPlaca.trim().toUpperCase();

    if (!busca) {
      setVeiculosFiltrados(veiculos);
      return;
    }

    const filtrados = veiculos.filter((item) =>
      (item.placa || item.id || '').toUpperCase().includes(busca)
    );

    setVeiculosFiltrados(filtrados);
  };

  const limparFiltro = () => {
    setFiltroPlaca('');
    setVeiculosFiltrados(veiculos);
  };

  const corStatus = (autorizado) => (autorizado ? '#1b5e20' : '#b71c1c');
  const fundoStatus = (autorizado) => (autorizado ? '#e8f5e9' : '#ffebee');
  const bordaStatus = (autorizado) => (autorizado ? '#66bb6a' : '#ef5350');
  const textoStatus = (autorizado) => (autorizado ? 'AUTORIZADO' : 'DESAUTORIZADO');

  const atualizarItemNaLista = async (placa) => {
    const snap = await getDoc(doc(db, 'Veiculos', placa));
    if (!snap.exists()) return;

    const atualizado = { id: snap.id, ...snap.data() };

    const novaLista = veiculos.map((item) =>
      item.id === placa ? atualizado : item
    );

    const novaListaFiltrada = veiculosFiltrados.map((item) =>
      item.id === placa ? atualizado : item
    );

    setVeiculos(novaLista);
    setVeiculosFiltrados(novaListaFiltrada);
  };

  const confirmarDesautorizacao = (item) => {
    Alert.alert(
      'Confirmar desautorização',
      `Deseja desautorizar o veículo ${item.placa || item.id}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Desautorizar',
          style: 'destructive',
          onPress: () => desautorizarVeiculo(item),
        },
      ]
    );
  };

  const desautorizarVeiculo = async (item) => {
    try {
      setProcessandoId(item.id);

      const guarda = await obterDadosGuardaLogado();

      await updateDoc(doc(db, 'Veiculos', item.id), {
        autorizado: false,
        desautorizadoPor: guarda.nomeCompleto || '',
        desautorizadoPorUid: guarda.uid || '',
        desautorizadoPorMatricula: guarda.matricula || '',
        dataDesautorizacao: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await addDoc(collection(db, 'movimentacoes'), {
        placa: item.id,
        acao: 'desautorizado',
        guardaNome: guarda.nomeCompleto || '',
        guardaUid: guarda.matricula || '',
        dataHora: serverTimestamp(),
      });

      await atualizarItemNaLista(item.id);
      Alert.alert('Sucesso', 'Veículo desautorizado com sucesso.');
    } catch (error) {
      console.log('Erro ao desautorizar veículo:', error);
      Alert.alert('Erro', 'Não foi possível desautorizar o veículo.');
    } finally {
      setProcessandoId(null);
    }
  };

  const reautorizarVeiculo = async (item) => {
    try {
      setProcessandoId(item.id);

      const guarda = await obterDadosGuardaLogado();

      await updateDoc(doc(db, 'Veiculos', item.id), {
        autorizado: true,
        autorizadoPor: guarda.nomeCompleto || '',
        autorizadoPorUid: guarda.uid || '',
        autorizadoPorMatricula: guarda.matricula || '',
        dataAutorizacao: serverTimestamp(),
        desautorizadoPor: '',
        desautorizadoPorUid: '',
        desautorizadoPorMatricula: '',
        dataDesautorizacao: null,
        updatedAt: serverTimestamp(),
      });

      await addDoc(collection(db, 'movimentacoes'), {
        placa: item.id,
        acao: 'reautorizado',
        guardaNome: guarda.nomeCompleto || '',
        guardaUid: guarda.matricula || '',
        dataHora: serverTimestamp(),
      });

      await atualizarItemNaLista(item.id);
      Alert.alert('Sucesso', 'Veículo reautorizado com sucesso.');
    } catch (error) {
      console.log('Erro ao reautorizar veículo:', error);
      Alert.alert('Erro', 'Não foi possível reautorizar o veículo.');
    } finally {
      setProcessandoId(null);
    }
  };

  const renderItem = ({ item }) => (
    <View
      style={{
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 10,
        padding: 12,
        marginBottom: 12,
        backgroundColor: '#fff',
      }}
    >
      <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 6 }}>
        {item.placa || item.id}
      </Text>

      <View
        style={{
          alignSelf: 'flex-start',
          backgroundColor: fundoStatus(item.autorizado),
          borderColor: bordaStatus(item.autorizado),
          borderWidth: 1,
          borderRadius: 20,
          paddingHorizontal: 10,
          paddingVertical: 4,
          marginBottom: 8,
        }}
      >
        <Text
          style={{
            color: corStatus(item.autorizado),
            fontWeight: 'bold',
          }}
        >
          {textoStatus(item.autorizado)}
        </Text>
      </View>

      <Text>Condutor: {item.condutor || '-'}</Text>
      <Text>Ocupação: {item.ocupacao || '-'}</Text>
      <Text>Descrição: {item.descricao || '-'}</Text>
      <Text>Observação: {item.observacao || '-'}</Text>

      <View
        style={{
          marginTop: 10,
          paddingTop: 10,
          borderTopWidth: 1,
          borderTopColor: '#eee',
          gap: 4,
        }}
      >
        <Text style={{ fontWeight: 'bold' }}>Dados do cadastro</Text>
        <Text>Cadastrado por: {item.cadastradoPor || '-'}</Text>
        <Text>
          Matrícula/UID cadastro:{' '}
          {item.cadastradoPorMatricula || item.cadastradoPorUid || '-'}
        </Text>
        <Text>Data do cadastro: {formatarData(item.dataCadastro)}</Text>
      </View>

      <View
        style={{
          marginTop: 10,
          paddingTop: 10,
          borderTopWidth: 1,
          borderTopColor: '#eee',
          gap: 4,
        }}
      >
        <Text style={{ fontWeight: 'bold' }}>Dados da autorização</Text>
        <Text>Autorizado por: {item.autorizadoPor || '-'}</Text>
        <Text>
          Matrícula/UID autorização:{' '}
          {item.autorizadoPorMatricula || item.autorizadoPorUid || '-'}
        </Text>
        <Text>Data da autorização: {formatarData(item.dataAutorizacao)}</Text>
      </View>

      {!item.autorizado && (
        <View
          style={{
            marginTop: 10,
            paddingTop: 10,
            borderTopWidth: 1,
            borderTopColor: '#eee',
            gap: 4,
          }}
        >
          <Text style={{ fontWeight: 'bold' }}>Dados da desautorização</Text>
          <Text>Desautorizado por: {item.desautorizadoPor || '-'}</Text>
          <Text>
            Matrícula/UID desautorização:{' '}
            {item.desautorizadoPorMatricula || item.desautorizadoPorUid || '-'}
          </Text>
          <Text>Data da desautorização: {formatarData(item.dataDesautorizacao)}</Text>
        </View>
      )}

      <View style={{ marginTop: 12, gap: 8 }}>
        {item.autorizado ? (
          <Button
            title={processandoId === item.id ? 'Processando...' : 'Desautorizar'}
            color="red"
            onPress={() => confirmarDesautorizacao(item)}
            disabled={processandoId === item.id}
          />
        ) : (
          <Button
            title={processandoId === item.id ? 'Processando...' : 'Reautorizar'}
            onPress={() => reautorizarVeiculo(item)}
            disabled={processandoId === item.id}
          />
        )}
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: 'bold', marginBottom: 15 }}>
        Veículos Cadastrados
      </Text>

      <TextInput
        value={filtroPlaca}
        onChangeText={setFiltroPlaca}
        autoCapitalize="characters"
        placeholder="Filtrar por placa"
        style={{
          borderWidth: 1,
          borderColor: '#999',
          borderRadius: 8,
          padding: 10,
          marginBottom: 10,
        }}
      />

      <View style={{ gap: 10, marginBottom: 15 }}>
        <Button title="Filtrar" onPress={aplicarFiltro} />
        <Button title="Limpar filtro" onPress={limparFiltro} color="#666" />
      </View>

      {carregando ? (
        <ActivityIndicator size="large" />
      ) : veiculosFiltrados.length === 0 ? (
        <Text>Nenhum veículo encontrado.</Text>
      ) : (
        <FlatList
          data={veiculosFiltrados}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
}