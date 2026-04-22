import { Redirect } from 'expo-router';
import { useAppStore } from '../src/store/useAppStore';

export default function Index() {
  const session = useAppStore((s) => s.session);
  return <Redirect href={session ? '/(app)' : '/(auth)/sign-in'} />;
}
