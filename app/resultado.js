import { auth, db } from '../firebase'; // Verifique se o 'db' (Firestore) também é exportado lá
import { collection, addDoc } from 'firebase/firestore'; // 👈 Faltava importar o addDoc

// 1. Defina a função com o nome que você vai exportar
const Resultado = () => {
  
  const salvarMovimentacao = async (dados) => {
    try {
      await addDoc(collection(db, 'movimentacoes'), {
        placa: dados.placa,
        tipo: 'entrada',
        dataEntrada: new Date(),
        usuario: auth.currentUser?.email || 'desconhecido',
        condutor: dados.condutor || '',
        ocupacao: dados.ocupacao || '',
        descricao: dados.descricao || '',
        observacoes: dados.observacoes || '',
        posto: 'Paço Municipal',
        autorizado: dados.autorizado
      });
      console.log('Movimentação salva');
    } catch (error) {
      console.error('Erro ao salvar:', error);
    }
  };

  // 2. O componente precisa retornar algum visual (JSX) para não dar erro no Expo Router
  return null; 
};

// 3. Exportação padrão obrigatória para o Expo Router
export default Resultado;
