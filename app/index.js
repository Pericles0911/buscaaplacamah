import { useEffect } from 'react';
import { useRouter, useRootNavigationState } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';

export default function Index() {
  const router = useRouter();
  const navigationState = useRootNavigationState();

  useEffect(() => {
    if (!navigationState?.key) return;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.replace('/menu');
      } else {
        router.replace('/login');
      }
    });

    return unsubscribe;
  }, [navigationState?.key]);

  return null;
}