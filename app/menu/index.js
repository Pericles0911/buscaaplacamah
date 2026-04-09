import { View, Button, Alert, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { auth } from '../../firebase';
import { signOut } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { obterDadosGuardaLogado } from '../../services/guardaLogado';

export default function Menu() {
  const router = useRouter();
  const [guarda, setGuarda] = useState(null);

  useEffect(() => {
    console.log('UID Firebase:', auth.currentUser?.uid);
    carregarGuarda();
  }, []);

  const carregarGuarda = async () => {
    try {
      const dados = await obterDadosGuardaLogado();
      setGuarda(dados);
    } catch (error) {
      console.log('Erro ao carregar guarda:', error);
      Alert.alert('Erro', 'Não foi possível carregar os dados do guarda.');
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      router.replace('/');
    } catch (error) {
      console.error('Erro ao deslogar:', error);
      Alert.alert('Erro', 'Não foi possível sair da conta.');
    }
  };

  const isAdmin = guarda?.perfilSistema === 'admin';

  return (
    <View style={{ flex: 1, justifyContent: 'center', gap: 10, padding: 20 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 10 }}>
        Menu Principal
      </Text>

      {!!guarda && (
        <Text style={{ marginBottom: 10 }}>
          {guarda.nomeCompleto} - Perfil: {guarda.perfilSistema}
        </Text>
      )}

      <Button
        title="Buscar Autorização"
        onPress={() => router.push('/buscarplaca')}
      />

      {isAdmin && (
        <Button
          title="Autorizar Veículo"
          onPress={() => router.push('/autorizarveiculo')}
        />
      )}

      {isAdmin && (
        <Button
          title="Desautorizar Veículo"
          onPress={() => router.push('/desautorizarveiculo')}
        />
      )}

      <Button
        title="Veículos Cadastrados"
        onPress={() => router.push('/veiculos')}
      />

      <Button
        title="Histórico"
        onPress={() => router.push('/historico')}
      />

      <Button title="Sair" color="red" onPress={logout} />
    </View>
  );
}
