import type { ReactNode } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
    type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import C from '@/constants/Colors';

const paths = {
    pot: 'M3 10h18M5 11v5a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-5M3 13h2m14 0h2M6 9c1-5 11-5 12 0M11 5h2',
    menu: 'M4 7h16M4 12h12M4 17h16',
    home: 'm3 11 9-8 9 8M6 10v10h12V10',
    book: 'M5 4h14v16H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2m-1 12h14M9 8h6',
    plus: 'M12 5v14M5 12h14',
    search: 'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    back: 'm14 5-7 7 7 7',
    close: 'm6 6 12 12M18 6 6 18',
    arrow: 'M4 12h15m-6-6 6 6-6 6',
    edit: 'm4 16-1 5 5-1L20 8l-4-4Z',
    check: 'm4 12 5 5L20 6',
    person: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 8 0 0 1 16 0',
} as const;

export type IconName = keyof typeof paths;

interface IconProps {
    name: IconName;
    color?: string;
    size?: number;
}

export function Icon({ name, color = C.primary, size = 21 }: IconProps) {
    return (
        <Svg accessible={false} width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path d={paths[name]} stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
    );
}

export function Brand() {
    return (
        <View style={s.row}>
            <View style={s.mark}>
                <Icon name="pot" size={25} color={C.surface} />
            </View>
            <Text style={s.brand}>Receita Pronta</Text>
        </View>
    );
}

interface ButtonProps {
    children: string;
    onPress: () => void;
    secondary?: boolean;
    disabled?: boolean;
    icon?: IconName;
}

export function Button({ children, onPress, secondary = false, disabled = false, icon }: ButtonProps) {
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={onPress}
            style={({ pressed }) => [
                s.button,
                secondary && s.outline,
                pressed && s.pressed,
                disabled && { opacity: 0.55 },
            ]}
        >
            {icon && <Icon name={icon} color={secondary ? C.primary : C.surface} size={17} />}
            <Text style={[s.buttonText, secondary && { color: C.primary }]}>{children}</Text>
        </Pressable>
    );
}

interface IconButtonProps {
    icon: IconName;
    label: string;
    onPress: () => void;
}

export function IconButton({ icon, label, onPress }: IconButtonProps) {
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={onPress}
            style={({ pressed }) => [s.iconButton, pressed && s.pressed]}
        >
            <Icon name={icon} />
        </Pressable>
    );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
    return (
        <View style={s.tight}>
            <Text style={s.label}>{label}</Text>
            <TextInput
                accessibilityLabel={label}
                placeholderTextColor={C.muted}
                selectionColor={C.primary}
                {...props}
                style={[s.input, props.multiline && s.multiline, props.style]}
            />
        </View>
    );
}

export function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
    return (
        <View style={s.tight}>
            <Text accessibilityRole="header" style={s.title}>{title}</Text>
            {!!subtitle && <Text style={s.body}>{subtitle}</Text>}
        </View>
    );
}

export function Notice({ text }: { text: string }) {
    if (!text) return null;
    return <Text accessibilityRole="alert" style={s.error}>{text}</Text>;
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
    return (
        <>
            <Notice text={message} />
            <Button secondary onPress={onRetry}>Tentar novamente</Button>
        </>
    );
}

export function Busy() {
    return <ActivityIndicator accessibilityLabel="Carregando" color={C.primary} style={{ margin: 24 }} />;
}

interface DialogProps {
    title: string;
    onClose: () => void;
    children: ReactNode;
}

export function Dialog({ title, onClose, children }: DialogProps) {
    return (
        <Modal transparent animationType="fade" onRequestClose={onClose}>
            <SafeAreaView style={s.overlay}>
                <KeyboardAvoidingView style={s.dialogArea} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                    <View accessibilityViewIsModal style={s.dialog}>
                        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.dialogContent}>
                            <View style={s.spread}>
                                <Text accessibilityRole="header" style={[s.section, s.flex]}>{title}</Text>
                                <IconButton icon="close" label="Fechar" onPress={onClose} />
                            </View>
                            {children}
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </Modal>
    );
}

export const s = StyleSheet.create({
    safe: { flex: 1, backgroundColor: C.background },
    flex: { flex: 1 },
    frame: {
        flex: 1,
        width: '100%',
        maxWidth: 660,
        alignSelf: 'center',
        backgroundColor: C.background,
    },
    content: {
        paddingHorizontal: 22,
        paddingTop: 24,
        paddingBottom: 32,
        gap: 23,
        flexGrow: 1,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    spread: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
    },
    tight: { gap: 6 },
    stack: { gap: 12 },
    title: {
        fontFamily: 'Display',
        fontSize: 36,
        lineHeight: 42,
        color: C.text,
    },
    section: {
        fontFamily: 'Display',
        fontSize: 24,
        lineHeight: 31,
        color: C.text,
    },
    brand: {
        fontFamily: 'Display',
        fontSize: 23,
        color: C.text,
    },
    mark: {
        width: 38,
        height: 38,
        borderRadius: 12,
        backgroundColor: C.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    body: {
        color: C.muted,
        fontFamily: 'Body',
        fontSize: 14,
        lineHeight: 22,
    },
    label: {
        color: C.text,
        fontFamily: 'Medium',
        fontSize: 14,
    },
    kicker: {
        color: C.herb,
        fontFamily: 'Medium',
        fontSize: 11,
        letterSpacing: 1.3,
        textTransform: 'uppercase',
    },
    input: {
        minHeight: 48,
        borderRadius: 9,
        borderWidth: 1,
        borderColor: C.border,
        backgroundColor: C.surface,
        paddingHorizontal: 13,
        paddingVertical: 10,
        fontSize: 16,
        fontFamily: 'Body',
        color: C.text,
    },
    multiline: { minHeight: 122, textAlignVertical: 'top' },
    button: {
        minHeight: 46,
        borderRadius: 9,
        borderWidth: 1,
        borderColor: C.primary,
        backgroundColor: C.primary,
        paddingHorizontal: 12,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 7,
    },
    outline: { borderColor: C.border, backgroundColor: C.surface },
    buttonText: {
        fontFamily: 'Medium',
        color: C.surface,
        fontSize: 14,
        textAlign: 'center',
        flexShrink: 1,
    },
    pressed: { opacity: 0.74 },
    iconButton: {
        width: 44,
        height: 44,
        borderRadius: 10,
        borderColor: C.border,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: C.surface,
    },
    card: {
        backgroundColor: C.surface,
        borderColor: C.border,
        borderWidth: 1,
        padding: 18,
        borderRadius: 13,
        gap: 12,
    },
    herbCard: {
        padding: 18,
        backgroundColor: C.sage,
        borderRadius: 13,
        gap: 10,
    },
    error: {
        color: C.danger,
        fontFamily: 'Medium',
        fontSize: 14,
    },
    overlay: { flex: 1, backgroundColor: C.overlay },
    dialogArea: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
    },
    dialog: {
        width: '100%',
        maxWidth: 430,
        maxHeight: '95%',
        borderRadius: 17,
        backgroundColor: C.surface,
        overflow: 'hidden',
    },
    dialogContent: { padding: 20, gap: 16 },
});
