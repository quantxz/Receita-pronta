import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { SessionProvider, useSession } from '@/hooks/useSession';
import { PrivateRecipeDialog } from '@/components/RecipeCard';
import { Busy } from '@/components/KitchenUI';
import { FirebaseService } from '@/Services/firebase/Firebase_service';
import { auth, db } from '../../data/firebase_config';
import C from '@/constants/Colors';

const firebaseService = new FirebaseService(db, auth);

function Routes() {
    const { ready, user } = useSession();
    const [loaded, error] = useFonts({
        Display: require('../../assets/fonts/DMSerifDisplay-Regular.ttf'),
        Body: require('../../assets/fonts/Poppins-Regular.ttf'),
        Medium: require('../../assets/fonts/Poppins-Medium.ttf'),
    });

    if (!ready || (!loaded && !error)) {
        return <Busy />;
    }

    return (
        <>
            <StatusBar style="dark" />

            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.background } }}>
                <Stack.Screen name="index" />

                <Stack.Protected guard={!user}>
                    <Stack.Screen name="LoginScreen" />
                    <Stack.Screen name="RegisterScreen" />
                </Stack.Protected>

                <Stack.Protected guard={!!user}>
                    <Stack.Screen name="MainScreen" />
                    <Stack.Screen name="Receitas" />
                    <Stack.Screen name="Perfil" />
                    <Stack.Screen name="Recipe" />
                    <Stack.Screen name="NewRecipeScreen" />
                    <Stack.Screen name="Resultado" />
                </Stack.Protected>
            </Stack>
            {user && <PrivateRecipeDialog key={user.uid} />}
        </>
    );
}

export default function RootLayout() {
    return (
        <SessionProvider firebaseService={firebaseService}>
            <Routes />
        </SessionProvider>
    );
}
