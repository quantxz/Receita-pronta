import { useState } from 'react';
import { Clipboard, Platform, Text } from 'react-native';
import type { Receita } from '@/interfaces/IReceitas';
import { Button, Dialog, Notice, s } from './KitchenUI';

export function ShareRecipe({ recipe, onClose }: { recipe: Receita; onClose: () => void }) {
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState('');
    const text = [
        recipe.nome,
        'Ingredientes',
        ...recipe.ingredients.map(item => item.nome + ' — ' + item.quantia + ' g'),
        '',
        'Modo de preparo',
        recipe.prepareMode,
    ].join('\n');

    async function copy() {
        try {
            if (Platform.OS === 'web') {
                await navigator.clipboard.writeText(text);
            } else {
                Clipboard.setString(text);
            }
            setCopied(true);
        } catch {
            setError('Selecione e copie o texto abaixo.');
        }
    }

    if (copied) {
        return (
            <Dialog title="Receita copiada" onClose={onClose}>
                <Text style={s.body}>Agora é só colar na conversa de sua preferência.</Text>
                <Button onPress={onClose}>Concluir</Button>
            </Dialog>
        );
    }

    return (
        <Dialog title="Compartilhar receita" onClose={onClose}>
            <Text style={s.section}>{recipe.nome}</Text>
            <Text style={s.body}>Copie a receita com os ingredientes e o modo de preparo.</Text>
            <Notice text={error} />
            {!!error && <Text selectable style={s.body}>{text}</Text>}
            <Button onPress={copy}>Copiar receita</Button>
        </Dialog>
    );
}
