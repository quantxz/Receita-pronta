import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { FirebaseError } from 'firebase/app';
import { useSession } from '@/hooks/useSession';
import { Brand, Button, Field, Heading, Icon, Notice, s } from './KitchenUI';
import { Page } from './Page';

const authMessages: Record<string, string> = {
    'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
    'auth/invalid-email': 'Confira o endereço de e-mail.',
    'auth/too-many-requests': 'Muitas tentativas. Aguarde um pouco e tente novamente.',
    'auth/network-request-failed': 'Verifique sua conexão e tente novamente.',
};

export function AuthForm({ register = false }: { register?: boolean }) {
    const { firebaseService, setName: setSessionName } = useSession();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const lock = useRef(false);

    const title = register ? 'Criar conta' : 'Receita Pronta';
    const subtitle = register ? 'Comece seu próprio caderno de receitas.' : 'Seu caderno de receitas, sempre por perto.';
    const submitLabel = register ? 'Criar conta' : 'Entrar';

    async function submit() {
        if (lock.current) return;
        if (!email.trim() || !password || (register && !name.trim())) {
            return setError('Preencha todos os campos.');
        }
        if (register && password.length < 6) {
            return setError('Use pelo menos 6 caracteres na senha.');
        }
        if (register && password !== confirmation) {
            return setError('A confirmação precisa ser igual à senha.');
        }

        lock.current = true;
        setBusy(true);
        setError('');

        try {
            if (register) {
                const user = await firebaseService.registerUser({ name, email, password });
                if (firebaseService.currentUser?.uid === user.uid) {
                    setSessionName(name.trim());
                }
            } else {
                await firebaseService.loginUser({ email, password });
            }
        } catch (e) {
            const fallback = register ? 'Não foi possível concluir o cadastro.' : 'Confira seu e-mail e sua senha.';
            setError(e instanceof FirebaseError ? authMessages[e.code] ?? fallback : fallback);
        } finally {
            lock.current = false;
            setBusy(false);
        }
    }

    return (
        <Page>
            {register ? (
                <Brand />
            ) : (
                <View style={s.mark}>
                    <Icon name="pot" size={25} color="#FFFDFA" />
                </View>
            )}

            <View style={{ paddingTop: 20, gap: 8 }}>
                {!register && <Text style={s.kicker}>Receitas do seu jeito</Text>}
                <Heading title={title} subtitle={subtitle} />
            </View>

            <View style={s.stack}>
                {!register && <Text style={s.section}>Entrar</Text>}
                {register && <Field label="Nome" autoComplete="name" value={name} onChangeText={setName} />}

                <Field
                    label="E-mail"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    value={email}
                    placeholder="voce@exemplo.com"
                    onChangeText={setEmail}
                />
                <Field
                    label="Senha"
                    secureTextEntry
                    autoComplete={register ? 'new-password' : 'current-password'}
                    value={password}
                    onChangeText={setPassword}
                    onSubmitEditing={register ? undefined : submit}
                />
                {register && (
                    <Field
                        label="Confirmação de senha"
                        secureTextEntry
                        autoComplete="new-password"
                        value={confirmation}
                        onChangeText={setConfirmation}
                        onSubmitEditing={submit}
                    />
                )}
                <Notice text={error} />
            </View>

            <View style={s.stack}>
                <Button disabled={busy} onPress={submit}>{busy ? 'Aguarde…' : submitLabel}</Button>
                <Button secondary disabled={busy} onPress={() => router.replace(register ? '/LoginScreen' : '/RegisterScreen')}>
                    {register ? 'Já tenho conta · Entrar' : 'Criar uma conta'}
                </Button>
            </View>
        </Page>
    );
}
