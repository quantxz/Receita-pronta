import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Icon, s } from './KitchenUI';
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

export function openRecipe(recipe: Receita, edit = false) {
    router.push({
        pathname: edit ? '/NewRecipeScreen' : '/Recipe',
        params: { id: recipe.id, origem: recipe.origem },
    });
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
