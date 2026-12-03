import { useCallback, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Brand, Busy, Button, Heading, Icon, LoadError, Notice, s } from '@/components/KitchenUI';
import { Page } from '@/components/Page';
import { recipeSummary, openRecipe } from '@/components/RecipeCard';
import { ShareRecipe } from '@/components/ShareRecipe';
import { useRecipeData } from '@/hooks/useRecipeData';
import { useSession } from '@/hooks/useSession';

export default function Resultado() {
    const { id, correcao } = useLocalSearchParams<{ id?: string; correcao?: string }>();
    const { firebaseService } = useSession();
    const [sharing, setSharing] = useState(false);
    const [busy, setBusy] = useState(false);
    const [failure, setFailure] = useState('');
    const lock = useRef(false);

    const loadRecipe = useCallback(async () => {
        if (!id) return null;
        return firebaseService.getRecipe(id, 'caderno');
    }, [firebaseService, id]);

    const { data: recipe, error, retry } = useRecipeData(loadRecipe);
    const mine = !!recipe && firebaseService.canEdit(recipe);
    const published = recipe?.visibility === 'publicada';
    const subtitle = published
        ? 'Seu preparo já está na comunidade.'
        : 'Seu preparo está guardado no seu caderno de receitas.';

    async function publish() {
        if (!recipe || lock.current) return;

        lock.current = true;
        setBusy(true);
        setFailure('');

        try {
            await firebaseService.publishRecipe(recipe);
            retry();
        } catch {
            setFailure('Não foi possível publicar. Tente novamente.');
        } finally {
            lock.current = false;
            setBusy(false);
        }
    }

    return (
        <Page>
            <Brand />

            {error && <LoadError message={error} onRetry={retry} />}
            {!error && recipe === undefined && <Busy />}
            {recipe !== undefined && !mine && <Heading title="Receita indisponível" />}

            {recipe && mine && (
                <>
                    <View style={{ gap: 10, marginTop: 22 }}>
                        <View style={s.row}>
                            <Icon name="check" />
                            <Text style={s.kicker}>{published ? 'Publicação' : 'Seu caderno'}</Text>
                        </View>
                        <Heading title={published ? 'Receita publicada!' : 'Receita salva!'} subtitle={subtitle} />
                    </View>

                    <View style={s.herbCard}>
                        <Text style={s.section}>{recipe.nome}</Text>
                        <Text style={s.body}>{recipeSummary(recipe)}</Text>
                        <Text style={s.label}>{published ? 'Pública · Comunidade' : 'Privada · Só você pode ver'}</Text>
                    </View>

                    {correcao === 'indisponivel' && (
                        <Text style={s.body}>A correção ficou indisponível. Salvamos o preparo como você escreveu.</Text>
                    )}

                    <View style={s.stack}>
                        <Button onPress={() => openRecipe(recipe)}>Ver receita</Button>
                        {published ? (
                            <Button secondary onPress={() => setSharing(true)}>Compartilhar receita</Button>
                        ) : (
                            <Button secondary disabled={busy} onPress={publish}>
                                {busy ? 'Publicando…' : 'Publicar receita'}
                            </Button>
                        )}
                        <Button secondary onPress={() => router.navigate(published ? '/MainScreen' : '/Receitas')}>
                            {published ? 'Voltar ao início' : 'Minhas receitas'}
                        </Button>
                        <Notice text={failure} />
                    </View>

                    {sharing && <ShareRecipe recipe={recipe} onClose={() => setSharing(false)} />}
                </>
            )}
        </Page>
    );
}
