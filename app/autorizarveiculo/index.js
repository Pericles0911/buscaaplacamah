import { useState } from 'react';
import { View, Text, TextInput, Button, Alert, TouchableOpacity } from 'react-native';
import { db } from '../../firebase';
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
  collection,
  addDoc
} from 'firebase/firestore';
import { obterDadosGuardaLogado } from '../../services/guardaLogado';

const OPCOES_OCUPACAO = [
  'servidor',
  'terceirizado',
  'prestador de serviço',
  'visitante',
];

export default function AutorizarVeiculo() {
  const [placa, setPlaca] = useState('');
  const [condutor, setCondutor] = useState('');
  const [ocupacao, setOcupacao] = useState('');
  const [descricao, setDescricao] = useState('');
  const [observacao, setObservacao] = useState('');
  const [carregando, setCarregando] = useState(false);

  const autorizarVeiculo = async () => {
    const placaFormatada = (placa || '').trim().toUpperCase();

    if (!placaFormatada) {
      Alert.alert('Atenção', 'Digite a placa.');
      return;
    }

    if (!condutor.trim()) {
      Alert.alert('Atenção', 'Digite o nome do condutor.');
      return;
    }

    if (!ocupacao) {
      Alert.alert('Atenção', 'Selecione a ocupação.');
      return;
    }

    try {
      setCarregando(true);

      const guarda = await obterDadosGuardaLogado();
      const ref = doc(db, 'Veiculos', placaFormatada);
      const snap = await getDoc(ref);

      // 🔥 CASO 1 — NÃO EXISTE → CRIA E AUTORIZA
      if (!snap.exists()) {
        await setDoc(ref, {
          placa: placaFormatada,
          condutor: condutor.trim(),
          ocupacao,
          descricao: descricao.trim(),
          observacao: observacao.trim(),

          autorizado: true,

          cadastradoPor: guarda.nomeCompleto || '',
          cadastradoPorUid: guarda.uid || '',
          cadastradoPorMatricula: guarda.matricula || '',
          dataCadastro: serverTimestamp(),

          autorizadoPor: guarda.nomeCompleto || '',
          autorizadoPorUid: guarda.uid || '',
          autorizadoPorMatricula: guarda.matricula || '',
          dataAutorizacao: serverTimestamp(),

          desautorizadoPor: '',
          desautorizadoPorUid: '',
          desautorizadoPorMatricula: '',
          dataDesautorizacao: null,

          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        // 🔥 REGISTRA HISTÓRICO
        await addDoc(collection(db, 'movimentacoes'), {
          placa: placaFormatada,
          acao: 'autorizado',
          guardaNome: guarda.nomeCompleto || '',
          guardaUid: guarda.matricula || '',
          dataHora: serverTimestamp(),
        });

        Alert.alert('Sucesso', 'Veículo autorizado com sucesso.');
      } else {
        const dados = snap.data();

        // 🔥 CASO 2 — JÁ AUTORIZADO
        if (dados.autorizado === true) {
          Alert.alert('Atenção', 'Este veículo já está autorizado.');
          return;
        }

        // 🔥 CASO 3 — REAUTORIZAR
        await setDoc(ref, {
          ...dados,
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

        // 🔥 REGISTRA HISTÓRICO
        await addDoc(collection(db, 'movimentacoes'), {
          placa: placaFormatada,
          acao: 'reautorizado',
          guardaNome: guarda.nomeCompleto || '',
          guardaUid: guarda.matricula || '',
          dataHora: serverTimestamp(),
        });

        Alert.alert('Sucesso', 'Veículo reautorizado com sucesso.');
      }

      // limpa campos
      setPlaca('');
      setCondutor('');
      setOcupacao('');
      setDescricao('');
      setObservacao('');

    } catch (error) {
      console.log('Erro:', error);
      Alert.alert('Erro', 'Não foi possível autorizar o veículo.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <View style={{ flex: 1, padding: 20, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: 'bold' }}>
        Autorizar Veículo
      </Text>

      <Text>Placa</Text>
      <TextInput
        value={placa}
        onChangeText={(t) => setPlaca(t.toUpperCase())}
        placeholder="Digite a placa"
        style={{
          borderWidth: 1,
          borderColor: '#999',
          borderRadius: 8,
          padding: 10,
        }}
      />

      <Text>Nome do condutor</Text>
      <TextInput
        value={condutor}
        onChangeText={setCondutor}
        placeholder="Digite o nome do condutor"
        style={{
          borderWidth: 1,
          borderColor: '#999',
          borderRadius: 8,
          padding: 10,
        }}
      />

      <Text>Ocupação</Text>
      <View style={{ gap: 8 }}>
        {OPCOES_OCUPACAO.map((item) => {
          const selecionado = ocupacao === item;

          return (
            <TouchableOpacity
              key={item}
              onPress={() => setOcupacao(item)}
              style={{
                padding: 12,
                borderWidth: 1,
                borderColor: selecionado ? '#1976d2' : '#ccc',
                backgroundColor: selecionado ? '#e3f2fd' : '#fff',
                borderRadius: 8,
              }}
            >
              <Text style={{ fontWeight: selecionado ? 'bold' : 'normal' }}>
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text>Descrição do veículo</Text>
      <TextInput
        value={descricao}
        onChangeText={setDescricao}
        placeholder="Ex: Fiat Uno branco"
        style={{
          borderWidth: 1,
          borderColor: '#999',
          borderRadius: 8,
          padding: 10,
        }}
      />

      <Text>Observação</Text>
      <TextInput
        value={observacao}
        onChangeText={setObservacao}
        placeholder="Informações adicionais"
        multiline
        style={{
          borderWidth: 1,
          borderColor: '#999',
          borderRadius: 8,
          padding: 10,
          minHeight: 80,
          textAlignVertical: 'top',
        }}
      />

      <Button
        title={carregando ? 'Processando...' : 'Autorizar veículo'}
        onPress={autorizarVeiculo}
        disabled={carregando}
      />
    </View>
  );
}