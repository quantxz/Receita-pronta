import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useSession } from '@/hooks/useSession';
import { Brand, Button, IconButton, Notice, s } from './KitchenUI';
import C from '@/constants/Colors';
import { CacheService } from '@/Services/Cache/CacheService';

export const destinations = [
    { path: '/MainScreen', label: 'Início', icon: 'home' },
    { path: '/Receitas', label: 'Minhas receitas', icon: 'book' },
    { path: '/NewRecipeScreen', label: 'Criar', icon: 'plus' },
] as const;

const menuItems = [
    ...destinations,
    { path: '/Perfil', label: 'Meu perfil', icon: 'person' },
] as const;

export function Logout() {
    const { firebaseService } = useSession();
    const [error, setError] = useState('');

    async function logout() {
        try {
            await CacheService.clear();
            await firebaseService.logout();
        } catch {
            setError('Não foi possível sair da conta. Tente novamente.');
        }
    }

    return (
        <View style={s.tight}>
            <Notice text={error} />
            <Button secondary onPress={logout}>Sair da conta</Button>
        </View>
    );
}

export function SideMenu({ visible, onClose }: { visible: boolean; onClose: () => void }) {
    const { name, user } = useSession();

    function navigate(path: (typeof menuItems)[number]['path']) {
        onClose();
        router.navigate(path);
    }

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={[s.overlay, { flexDirection: 'row' }]}>
                <SafeAreaView accessibilityViewIsModal style={{ width: '83%', maxWidth: 360, backgroundColor: C.background }}>
                    <ScrollView contentContainerStyle={s.content}>
                        <View style={s.spread}>
                            <Brand />
                            <IconButton icon="close" label="Fechar menu" onPress={onClose} />
                        </View>

                        <View style={s.herbCard}>
                            <Text style={s.label}>{name}</Text>
                            <Text style={s.body}>{user?.email}</Text>
                        </View>

                        <View style={s.stack}>
                            {menuItems.map(item => (
                                <Button key={item.path} secondary icon={item.icon} onPress={() => navigate(item.path)}>
                                    {item.label === 'Criar' ? 'Criar receita' : item.label}
                                </Button>
                            ))}
                        </View>

                        <View style={s.flex} />
                        <Logout />
                    </ScrollView>
                </SafeAreaView>

                <Pressable accessible={false} style={s.flex} onPress={onClose} />
            </View>
        </Modal>
    );
}
