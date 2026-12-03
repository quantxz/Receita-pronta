import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams, usePathname } from 'expo-router';
import C from '@/constants/Colors';
import { Icon, s } from './KitchenUI';
import { destinations } from './SideMenu';

export default function AppTabs() {
    const path = usePathname();
    const { id } = useLocalSearchParams<{ id?: string }>();

    function navigate(destination: (typeof destinations)[number]['path']) {
        if (path !== destination) {
            router.navigate(destination);
        } else if (id && destination === '/NewRecipeScreen') {
            router.push('/NewRecipeScreen');
        }
    }

    return (
        <View style={[s.row, styles.bar]}>
            {destinations.map(item => {
                const selected = path === item.path;
                const color = selected ? C.primary : C.muted;

                return (
                    <Pressable
                        key={item.path}
                        accessibilityRole="tab"
                        accessibilityState={{ selected }}
                        onPress={() => navigate(item.path)}
                        style={[styles.tab, { backgroundColor: selected ? C.tint : C.surface }]}
                    >
                        <Icon name={item.icon} size={18} color={color} />
                        <Text style={[styles.label, { color }]}>{item.label}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    bar: {
        borderTopWidth: 1,
        borderColor: C.border,
        backgroundColor: C.surface,
        padding: 6,
        gap: 4,
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 53,
        borderRadius: 9,
        gap: 2,
    },
    label: {
        fontFamily: 'Medium',
        fontSize: 12,
    },
});
