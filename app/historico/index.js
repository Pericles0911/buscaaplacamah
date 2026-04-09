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
import { db } from '../../firebase';
import {
  collection,
  query,
  orderBy,
  getDocs,
  where,
} from 'firebase/firestore';

export default function Historico() {
  const [dados, setDados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placaFiltro, setPlacaFiltro] = useState('');

  const buscarHistorico = async (placaParam = '') => {
    try {
      setLoading(true);

      const placaBusca = placaParam.trim().toUpperCase();
      let q;

      if (placaBusca) {
        q = query(
          collection(db, 'movimentacoes'),
          where('placa', '==', placaBusca),
          orderBy('dataHora', 'desc')
        );
      } else {
        q = query(
          collection(db, 'movimentacoes'),
          orderBy('dataHora', 'desc')
        );
      }

      const snapshot = await getDocs(q);

      const lista = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setDados(lista);
    } catch (error) {
      console.log('Erro ao buscar histórico:', error);
      Alert.alert('Erro', 'Não foi possível carregar o histórico.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    buscarHistorico();
  }, []);

  const limparFiltro = () => {
    setPlacaFiltro('');
    buscarHistorico('');
  };

  const formatarData = (valor) => {
    if (!valor) return 'Sem data';

    try {
      if (typeof valor.toDate === 'function') {
        return valor.toDate().toLocaleString('pt-BR');
      }

      if (valor instanceof Date) {
        return valor.toLocaleString('pt-BR');
      }

      return String(valor);
    } catch {
      return 'Sem data';
    }
  };

  const corAcao = (acao) => {
    if (acao === 'autorizado') return '#1b5e20';
    if (acao === 'reautorizado') return '#0d47a1';
    if (acao === 'desautorizado') return '#b71c1c';
    return '#555';
  };

  const fundoAcao = (acao) => {
    if (acao === 'autorizado') return '#e8f5e9';
    if (acao === 'reautorizado') return '#e3f2fd';
    if (acao === 'desautorizado') return '#ffebee';
    return '#f2f2f2';
  };

  const bordaAcao = (acao) => {
    if (acao === 'autorizado') return '#66bb6a';
    if (acao === 'reautorizado') return '#42a5f5';
    if (acao === 'desautorizado') return '#ef5350';
    return '#ccc';
  };

  const textoAcao = (acao) => {
    if (acao === 'autorizado') return 'AUTORIZADO';
    if (acao === 'reautorizado') return 'REAUTORIZADO';
    if (acao === 'desautorizado') return 'DESAUTORIZADO';
    return String(acao || '-').toUpperCase();
  };

  const renderItem = ({ item }) => (
    <View
      style={{
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 12,
        marginBottom: 10,
        borderRadius: 10,
        backgroundColor: '#fff',
      }}
    >
      <View
        style={{
          alignSelf: 'flex-start',
          backgroundColor: fundoAcao(item.acao),
          borderColor: bordaAcao(item.acao),
          borderWidth: 1,
          borderRadius: 20,
          paddingHorizontal: 10,
          paddingVertical: 4,
          marginBottom: 8,
        }}
      >
        <Text
          style={{
            color: corAcao(item.acao),
            fontWeight: 'bold',
          }}
        >
          {textoAcao(item.acao)}
        </Text>
      </View>

      <Text>
        <Text style={{ fontWeight: 'bold' }}>Placa:</Text> {item.placa || '-'}
      </Text>

      <Text>
        <Text style={{ fontWeight: 'bold' }}>Guarda:</Text> {item.guardaNome || '-'}
      </Text>

      <Text>
        <Text style={{ fontWeight: 'bold' }}>UID/Matrícula:</Text> {item.guardaUid || '-'}
      </Text>

      <Text>
        <Text style={{ fontWeight: 'bold' }}>Data:</Text> {formatarData(item.dataHora)}
      </Text>
    </View>
  );

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: 'bold', marginBottom: 12 }}>
        Histórico de Autorizações
      </Text>

      <TextInput
        value={placaFiltro}
        onChangeText={setPlacaFiltro}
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

      <View style={{ gap: 10, marginBottom: 12 }}>
        <Button
          title="Filtrar"
          onPress={() => buscarHistorico(placaFiltro)}
        />
        <Button
          title="Limpar filtro"
          onPress={limparFiltro}
          color="#666"
        />
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <ActivityIndicator size="large" />
        </View>
      ) : dados.length === 0 ? (
        <Text>Nenhum registro encontrado.</Text>
      ) : (
        <FlatList
          data={dados}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
}