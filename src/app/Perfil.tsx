import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSession } from '@/hooks/useSession';
import { Button, Heading, s } from '@/components/KitchenUI';
import { Logout } from '@/components/SideMenu';
import { Page } from '@/components/Page';

export default function Perfil() {
    const { user, name } = useSession();

    return (
        <Page title="Meu perfil" tabs>
            <Heading title="Sua conta" subtitle="Informações do seu cadastro." />

            <View style={s.card}>
                <Text style={s.kicker}>Nome</Text>
                <Text selectable style={s.label}>{name}</Text>
                <Text style={s.kicker}>E-mail</Text>
                <Text selectable style={s.label}>{user?.email}</Text>
            </View>

            <View style={s.stack}>
                <Text style={s.kicker}>Seu caderno</Text>
                <Button secondary icon="book" onPress={() => router.navigate('/Receitas')}>Minhas receitas</Button>
            </View>

            <View style={s.flex} />
            <Logout />
        </Page>
    );
}
