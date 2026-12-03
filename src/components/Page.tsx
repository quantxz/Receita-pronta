import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { SideMenu } from './SideMenu';
import AppTabs from './app-tabs';
import { IconButton, s } from './KitchenUI';
import C from '@/constants/Colors';

interface PageProps {
    title?: string;
    back?: boolean;
    tabs?: boolean;
    children: ReactNode;
}

export function Page({ title, back, tabs = false, children }: PageProps) {
    const [menu, setMenu] = useState(false);

    function goBack() {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/MainScreen');
        }
    }

    return (
        <SafeAreaView style={s.safe}>
            <KeyboardAvoidingView style={s.frame} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                {title && (
                    <View style={[s.row, styles.header]}>
                        <IconButton
                            icon={back ? 'back' : 'menu'}
                            label={back ? 'Voltar' : 'Abrir menu'}
                            onPress={back ? goBack : () => setMenu(true)}
                        />
                        <Text style={s.brand}>{title}</Text>
                    </View>
                )}

                <ScrollView style={s.flex} keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
                    {children}
                </ScrollView>

                {tabs && <AppTabs />}
                {menu && <SideMenu visible onClose={() => setMenu(false)} />}
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    header: {
        paddingHorizontal: 20,
        paddingVertical: 9,
        borderBottomWidth: 1,
        borderColor: C.border,
    },
});
