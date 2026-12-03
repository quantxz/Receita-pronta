import { useState, useRef } from 'react';
import { Switch, Text, View } from 'react-native';
import type { Visibility } from '@/interfaces/IReceitas';
import C from '@/constants/Colors';
import { Button, Dialog, Field, Notice, s } from './KitchenUI';

interface SaveRecipeModalProps {
    nome: string;
    visibility: Visibility;
    onClose: () => void;
    onSave: (name: string, correct: boolean) => Promise<void>;
}

export function SaveRecipeModal({ nome, visibility, onClose, onSave }: SaveRecipeModalProps) {
    const [name, setName] = useState(nome);
    const [correct, setCorrect] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const lock = useRef(false);
    const label = visibility === 'publicada' ? 'Publicar receita' : 'Salvar receita';
    const correctionHint = correct
        ? 'O modo de preparo será enviado ao Gemini para revisão.'
        : 'O modo de preparo será mantido como você escreveu.';

    function close() {
        if (!lock.current) onClose();
    }

    async function confirm() {
        if (lock.current) return;
        if (!name.trim()) return setError('Dê um nome à receita.');

        lock.current = true;
        setBusy(true);
        setError('');

        try {
            await onSave(name.trim(), correct);
        } catch {
            setError('Não foi possível gravar a receita. Confira sua conexão e sua permissão.');
        } finally {
            lock.current = false;
            setBusy(false);
        }
    }

    return (
        <Dialog title={label} onClose={close}>
            <Field label="Nome da receita" value={name} editable={!busy} onChangeText={setName} />

            <View style={[s.herbCard, s.spread]}>
                <View style={s.flex}>
                    <Text style={s.label}>Correção ortográfica</Text>
                    <Text style={s.body}>IA · Gemini</Text>
                </View>

                <Switch
                    accessibilityLabel="Usar Gemini para corrigir o preparo"
                    value={correct}
                    onValueChange={setCorrect}
                    disabled={busy}
                    trackColor={{ true: C.herb, false: C.border }}
                />
            </View>

            <Text style={s.body}>{correctionHint}</Text>
            <Text style={s.label}>
                {visibility === 'privada' ? 'Privada · Só você pode ver.' : 'Publicada · A comunidade pode ver.'}
            </Text>
            <Notice text={error} />
            <Button disabled={busy} onPress={confirm}>{busy ? 'Gravando…' : label}</Button>
        </Dialog>
    );
}
