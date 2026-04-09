import { db, auth } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

export async function obterDadosGuardaLogado() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('Usuário não autenticado');
  }

  const ref = doc(db, 'guardas', user.uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    throw new Error('Guarda não encontrado no Firestore');
  }

  return snap.data();
}