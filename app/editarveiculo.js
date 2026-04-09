import { View, Button } from 'react-native';
import { useRouter } from 'expo-router';

export default function Menu() {
  const router = useRouter();

  return (
    <View style={{ flex: 1, justifyContent: 'center', gap: 10, padding: 20 }}>
      <Button
        title="Buscar Autorização"
        onPress={() => router.push('/buscarplaca')}
      />

      <Button
        title="Adicionar Veículo"
        onPress={() => router.push('/adicionarVeiculo')}
      />

      <Button
        title="Excluir Veículo"
        onPress={() => router.push('/excluirVeiculo')}
      />

      <Button
        title="Veículos Cadastrados"
        onPress={() => router.push('/veiculos')}
      />

      <Button
        title="Registrar Saída"
        onPress={() => router.push('/registrarsaida')}
      />

      <Button
        title="Histórico"
        onPress={() => router.push('/historico')}
      />
    </View>
  );
}
