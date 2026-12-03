import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Busy, Button, Field, Heading, LoadError, Notice, s } from '@/components/KitchenUI';
import { IngredientList } from '@/components/IngredientList';
import { IngredientModal } from '@/components/IngredientModal';
import { SaveRecipeModal } from '@/components/SaveRecipeModal';
import { Page } from '@/components/Page';
import { useRecipeData } from '@/hooks/useRecipeData';
import { useSession } from '@/hooks/useSession';
import type { Ingredientes, Receita, RecipeSource, Visibility } from '@/interfaces/IReceitas';
import { CacheService } from '@/Services/Cache/CacheService';

function Editor({ original }: { original?: Receita }) {
    const { name, user, firebaseService } = useSession();
    const [nome, setNome] = useState(original?.nome ?? '');
    const [items, setItems] = useState<Ingredientes[]>(original?.ingredients ?? []);
    const [minutos, setMinutos] = useState(original?.minutos ?? '');
    const [porcoes, setPorcoes] = useState(original?.porcoes ?? '');
    const [prepareMode, setPrepareMode] = useState(original?.prepareMode ?? '');
    const [ingredient, setIngredient] = useState<Ingredientes | 'new' | null>(null);
    const [visibility, setVisibility] = useState<Visibility | null>(null);
    const [error, setError] = useState('');

    const draft = { nome, ingredients: items, prepareMode, minutos, porcoes };
    const isPublished = original?.visibility === 'publicada';
    const subtitle = original ? 'Atualize os ingredientes e o modo de preparo.' : 'Do seu jeito, passo a passo.';

    function review(next: Visibility) {
        const message = firebaseService.recipeError(draft);
        setError(message);
        if (!message) setVisibility(next);
    }

    function removeIngredient() {
        if (ingredient && ingredient !== 'new') {
            setItems(items.filter(row => row.id !== ingredient.id));
        }
        setIngredient(null);
    }

    function saveIngredient(item: Ingredientes) {
        if (ingredient === 'new') {
            setItems([...items, item]);
        } else {
            setItems(items.map(row => row.id === item.id ? item : row));
        }
        setIngredient(null);
    }

    async function saveRecipe(newName: string, correct: boolean) {
        if (!visibility) return;

        const result = await firebaseService.saveRecipe(
            { ...draft, nome: newName },
            visibility,
            correct,
            name,
            original,
        );
        if (user?.uid) {
            await CacheService.remove(`minhasreceitas_${user.uid}`);
        }

        if (
            visibility === 'publicada' ||
            original?.visibility === 'publicada'
        ) {
            await CacheService.remove('receitas_inicio');
            await CacheService.remove('receitas_todas');
        }
        setVisibility(null);
        router.replace({
            pathname: '/Resultado',
            params: {
                id: result.id,
                ...(result.correctionFailed ? { correcao: 'indisponivel' } : {}),
            },
        });
    }

    return (
        <Page title={original ? 'Editar receita' : 'Criar receita'} tabs>
            <Heading title={original ? 'Seu preparo' : 'Nova receita'} subtitle={subtitle} />
            <Field label="Nome da receita" placeholder="Bolo caseiro" value={nome} onChangeText={setNome} />

            <View style={s.row}>
                <View style={s.flex}>
                    <Field label="Tempo (min)" value={minutos} onChangeText={setMinutos} keyboardType="number-pad" placeholder="Opcional" />
                </View>
                <View style={s.flex}>
                    <Field label="Porções" value={porcoes} onChangeText={setPorcoes} keyboardType="number-pad" placeholder="Opcional" />
                </View>
            </View>

            <View style={s.stack}>
                <View style={s.tight}>
                    <Text style={s.section}>Ingredientes</Text>
                    <Text style={s.body}>Quantidades (g)</Text>
                </View>
                <IngredientList items={items} onEdit={setIngredient} />
                <Button secondary icon="plus" onPress={() => setIngredient('new')}>Adicionar ingrediente</Button>
            </View>

            <Field
                label="Modo de preparo"
                placeholder="Descreva cada etapa do preparo…"
                multiline
                value={prepareMode}
                onChangeText={setPrepareMode}
            />

            <View style={s.tight}>
                <Notice text={error} />
                <View style={s.row}>
                    <View style={s.flex}>
                        <Button onPress={() => review('privada')}>{isPublished ? 'Tornar privada' : 'Salvar'}</Button>
                    </View>
                    <View style={s.flex}>
                        <Button secondary onPress={() => review('publicada')}>{isPublished ? 'Salvar publicada' : 'Publicar'}</Button>
                    </View>
                </View>
                <Text style={s.body}>Receitas privadas ficam só no seu caderno.</Text>
            </View>

            {ingredient && (
                <IngredientModal
                    item={ingredient === 'new' ? undefined : ingredient}
                    items={items}
                    onClose={() => setIngredient(null)}
                    onDelete={removeIngredient}
                    onSave={saveIngredient}
                />
            )}
            {visibility && (
                <SaveRecipeModal nome={nome} visibility={visibility} onClose={() => setVisibility(null)} onSave={saveRecipe} />
            )}
        </Page>
    );
}

function EditExisting({ id, source }: { id: string; source: RecipeSource }) {
    const { firebaseService } = useSession();
    const loadRecipe = useCallback(() => firebaseService.getRecipe(id, source), [firebaseService, id, source]);
    const { data: recipe, error, retry } = useRecipeData(loadRecipe);

    if (recipe && firebaseService.canEdit(recipe)) {
        return <Editor original={recipe} />;
    }

    return (
        <Page title="Editar receita" back>
            {error && <LoadError message={error} onRetry={retry} />}
            {!error && recipe === undefined && <Busy />}
            {recipe !== undefined && (
                <Heading title="Edição indisponível" subtitle="Somente quem criou esta receita pode alterá-la." />
            )}
        </Page>
    );
}

export default function NewRecipeScreen() {
    const { id, origem } = useLocalSearchParams<{ id?: string; origem?: string }>();

    if (!id) return <Editor />;

    const source = origem === 'arquivo' ? 'arquivo' : 'caderno';
    return <EditExisting key={id} id={id} source={source} />;
}
