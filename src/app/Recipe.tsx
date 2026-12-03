import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Busy, Button, Heading, LoadError, s } from '@/components/KitchenUI';
import { IngredientList } from '@/components/IngredientList';
import { Page } from '@/components/Page';
import { recipeSummary, openRecipe } from '@/components/RecipeCard';
import { ShareRecipe } from '@/components/ShareRecipe';
import { useRecipeData } from '@/hooks/useRecipeData';
import { useSession } from '@/hooks/useSession';

export default function RecipeScreen() {
    const { id, origem } = useLocalSearchParams<{ id?: string; origem?: string }>();
    const { firebaseService } = useSession();
    const [sharing, setSharing] = useState(false);
    const source = origem === 'caderno' ? 'caderno' : 'arquivo';

    const loadRecipe = useCallback(async () => {
        if (!id) return null;
        return firebaseService.getRecipe(id, source);
    }, [firebaseService, id, source]);

    const { data: recipe, error, retry } = useRecipeData(loadRecipe);
    const mine = !!recipe && firebaseService.canEdit(recipe);

    return (
        <Page title={mine ? 'Sua receita' : 'Receita'} back>
            {error && <LoadError message={error} onRetry={retry} />}
            {!error && recipe === undefined && <Busy />}
            {recipe === null && <Heading title="Receita indisponível" />}

            {recipe && (
                <>
                    <View style={s.tight}>
                        <Text style={s.kicker}>
                            {recipe.visibility === 'privada' ? 'Privada · Só você' : 'Receita da comunidade'}
                        </Text>
                        <Heading title={recipe.nome} subtitle={recipe.autor ? 'Por ' + recipe.autor : undefined} />
                        <Text style={s.label}>{recipeSummary(recipe)}</Text>
                    </View>

                    <View style={s.stack}>
                        <Text style={s.section}>Ingredientes</Text>
                        <IngredientList items={recipe.ingredients} />
                    </View>

                    <View style={s.stack}>
                        <Text style={s.section}>Modo de preparo</Text>
                        <Text selectable style={s.body}>{recipe.prepareMode}</Text>
                    </View>

                    <View style={s.flex} />

                    <View style={s.stack}>
                        <View style={s.row}>
                            {mine && (
                                <View style={s.flex}>
                                    <Button secondary onPress={() => openRecipe(recipe, true)}>Editar receita</Button>
                                </View>
                            )}
                            <View style={s.flex}>
                                <Button onPress={() => setSharing(true)}>Compartilhar</Button>
                            </View>
                        </View>
                        <Button secondary onPress={() => router.navigate('/Receitas')}>Minhas receitas</Button>
                    </View>

                    {sharing && <ShareRecipe recipe={recipe} onClose={() => setSharing(false)} />}
                </>
            )}
        </Page>
    );
}
