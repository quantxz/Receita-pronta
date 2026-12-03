import { Redirect } from 'expo-router';
import { useSession } from '@/hooks/useSession';

export default function Index() {
    const { user } = useSession();
    return <Redirect href={user ? '/MainScreen' : '/LoginScreen'} />;
}
