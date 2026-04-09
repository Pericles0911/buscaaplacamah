import { View, Text, Button } from 'react-native';
import { useRouter } from 'expo-router';

export default function EscolherPosto() {
  const router = useRouter();

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Escolher Posto</Text>

      <Button
        title="CAT"
        onPress={() => router.replace('/menu')}
      />

      <Button
        title="Paço Municipal"
        onPress={() => router.replace('/menu')}
      />
    </View>
  );
}