import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Page } from '@/components/Page';
import { Busy, Button, Heading, LoadError, s } from '@/components/KitchenUI';
import { RecipeCard } from '@/components/RecipeCard';
import { useRecipeData } from '@/hooks/useRecipeData';
import { useSession } from '@/hooks/useSession';
import { CacheService } from '@/Services/Cache/CacheService';
import { Receita } from '@/interfaces/IReceitas';

function notebookSubtitle(count: number) {
    if (count === 0) return 'Suas receitas privadas e publicadas.';
    return count === 1 ? '1 receita no seu caderno.' : count + ' receitas no seu caderno.';
}

export default function Receitas() {

    const { user, firebaseService } = useSession();
    const cacheKey = `minhasreceitas_${user?.uid}`;

    const saveCache = useCallback(async (
        recipes: Receita[] | undefined | null
    ) => {
        if (recipes == null) return;

        await CacheService.set<Receita[]>(cacheKey, recipes, 36 * 100000);

        console.log('Cache salvo com sucesso!');
    }, [cacheKey]);

    const loadRecipes = useCallback(async () => {
        const recipes = await firebaseService.myRecipes();

        await saveCache(recipes);

        return recipes;
    }, [firebaseService, saveCache]);


    const getRecipeInCache = useCallback(
        () => CacheService.get<Receita[]>(cacheKey),
        [cacheKey],
    );

    const fetchRecipes = useCallback(async () => {
        const recipes = await getRecipeInCache();

        return recipes ?? await loadRecipes();;
    }, [getRecipeInCache, loadRecipes]);

    const { data: recipes, error, retry } = useRecipeData(fetchRecipes);
    useFocusEffect(
        useCallback(() => {
            retry();
        }, [retry])
    );
    const [shown, setShown] = useState(12);

    return (
        <Page title="Minhas receitas" tabs>
            <Heading title="Seu caderno" subtitle={notebookSubtitle(recipes?.length ?? 0)} />

            <Button icon="plus" onPress={() => router.push('/NewRecipeScreen')}>Criar receita</Button>

            {error && <LoadError message={error} onRetry={retry} />}
            {!error && !recipes && <Busy />}

            {recipes && recipes.length > 0 && (
                <View style={s.stack}>
                    {recipes.slice(0, shown).map(recipe => (
                        <RecipeCard key={recipe.id} recipe={recipe} mine />
                    ))}

                    {shown < recipes.length && (
                        <Button secondary onPress={() => setShown(shown + 12)}>Ver mais receitas</Button>
                    )}
                </View>
            )}

            {recipes?.length === 0 && (
                <View style={s.herbCard}>
                    <Text style={s.section}>Do rascunho à mesa</Text>
                    <Text style={s.body}>
                        Crie sua primeira receita. Você pode guardá-la só para você ou publicá-la na comunidade.
                    </Text>
                </View>
            )}
        </Page>
    );
}
