import React, { useRef, useState } from 'react';
import { View, Button, Text, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';

export default function CameraScreen() {
  const router = useRouter();
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [processando, setProcessando] = useState(false);

  const tirarFoto = async () => {
    if (!cameraRef.current) return;

    try {
      setProcessando(true);

      const photo = await cameraRef.current.takePictureAsync();

      console.log('Foto capturada:', photo.uri);

      Alert.alert(
        'Foto capturada',
        'A câmera está funcionando. A leitura automática da placa ficará para a próxima etapa.'
      );
    } catch (error) {
      console.log('Erro ao tirar foto:', error);
      Alert.alert('Erro', 'Não foi possível capturar a imagem.');
    } finally {
      setProcessando(false);
    }
  };

  if (!permission) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 20 }}>
        <Text>Carregando permissões da câmera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 20, gap: 12 }}>
        <Text>Precisamos da permissão da câmera.</Text>
        <Button title="Permitir câmera" onPress={requestPermission} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <CameraView ref={cameraRef} style={{ flex: 1 }} />
      <View style={{ padding: 16, gap: 10 }}>
        <Button
          title={processando ? 'Processando...' : 'Tirar Foto'}
          onPress={tirarFoto}
          disabled={processando}
        />
        <Button title="Voltar" onPress={() => router.back()} />
      </View>
    </View>
  );
}