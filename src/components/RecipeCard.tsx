import { createRef, useImperativeHandle, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Dialog, Icon, s } from './KitchenUI';
import { useSession } from '@/hooks/useSession';
import type { Receita } from '@/interfaces/IReceitas';
import C from '@/constants/Colors';

export function recipeSummary(recipe: Receita) {
    const count = recipe.ingredients.length;
    const parts = [
        count + (count === 1 ? ' ingrediente' : ' ingredientes'),
        recipe.minutos && recipe.minutos + ' min',
        recipe.porcoes && recipe.porcoes + (recipe.porcoes === '1' ? ' porção' : ' porções'),
    ];
    return parts.filter(Boolean).join(' · ');
}

type RecipeRequest = { recipe: Receita; edit: boolean };
const dialogRef = createRef<{ show: (request: RecipeRequest) => void }>();

export function openRecipe(recipe: Receita, edit = false) {
    if (recipe.visibility === 'privada') {
        dialogRef.current?.show({ recipe, edit });
        return;
    }
    navigateToRecipe(recipe, edit);
}

function navigateToRecipe(recipe: Receita, edit: boolean) {
    router.push({
        pathname: edit ? '/NewRecipeScreen' : '/Recipe',
        params: { id: recipe.id, origem: recipe.origem },
    });
}

export function PrivateRecipeDialog() {
    const { name, firebaseService } = useSession();
    const [request, setRequest] = useState<RecipeRequest | null>(null);
    useImperativeHandle(dialogRef, () => ({ show: setRequest }), []);

    if (!request) return null;
    const { recipe, edit } = request;
    const mine = firebaseService.canEdit(recipe);
    const close = () => setRequest(null);

    return (
        <Dialog title="Receita privada" onClose={close}>
            <Text style={s.body}>
                {mine ? 'Só você pode acessar esta receita do seu caderno.' : 'Apenas quem criou esta receita pode acessá-la.'}
            </Text>
            {mine && (
                <Button onPress={() => {
                    close();
                    navigateToRecipe(recipe, edit);
                }}>
                    {edit ? 'Editar receita' : 'Visualizar receita'}
                </Button>
            )}
            <Button secondary onPress={close}>{mine ? 'Cancelar' : 'Entendi'}</Button>
        </Dialog>
    );
}

export function RecipeCard({ recipe, mine = false }: { recipe: Receita; mine?: boolean }) {
    const { firebaseService } = useSession();
    const visibility = recipe.visibility === 'privada' ? 'Privada · Só você' : 'Publicada · Comunidade';
    const editable = mine && firebaseService.canEdit(recipe);

    return (
        <View style={s.card}>
            <Text style={s.kicker}>{mine ? visibility : 'Receita da comunidade'}</Text>

            <View style={s.tight}>
                <Text style={s.section}>{recipe.nome}</Text>
                <Text style={s.body}>{recipeSummary(recipe)}</Text>
            </View>

            {editable ? (
                <View style={s.row}>
                    <View style={s.flex}>
                        <Button secondary onPress={() => openRecipe(recipe)}>Visualizar</Button>
                    </View>
                    <View style={s.flex}>
                        <Button secondary icon="edit" onPress={() => openRecipe(recipe, true)}>Editar</Button>
                    </View>
                </View>
            ) : (
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={'Ver receita ' + recipe.nome}
                    onPress={() => openRecipe(recipe)}
                    style={[s.row, { minHeight: 44 }]}
                >
                    <Text style={[s.label, { color: C.primary }]}>Ver receita</Text>
                    <Icon name="arrow" size={17} />
                </Pressable>
            )}
        </View>
    );
}
