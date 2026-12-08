import { useCallback, useEffect, useState } from 'react';
import { AppState, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Busy, Button, Heading, Icon, LoadError, s } from '@/components/KitchenUI';
import { Page } from '@/components/Page';
import { RecipeCard } from '@/components/RecipeCard';
import C from '@/constants/Colors';
import { useSession } from '@/hooks/useSession';
import { CacheService } from '@/Services/Cache/CacheService';
import { Receita } from '@/interfaces/IReceitas';

const PAGE_SIZE = 12;

function normalize(value: string) {
  return value.trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function resultsTitle(searching: boolean, count?: number) {
  if (!searching) return 'Para preparar em casa';
  if (count === undefined) return 'Resultados';
  return count === 1 ? '1 receita encontrada' : count + ' receitas encontradas';
}

export default function MainScreen() {
  const { name, firebaseService } = useSession();
  const [search, setSearch] = useState('');
  const [shown, setShown] = useState(PAGE_SIZE);
  const term = normalize(search);
  const searching = term.length > 0;
  const [feed, setFeed] = useState<{ data?: Receita[]; error?: string }>({});
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    // Remove as listas públicas gravadas pelas versões anteriores do app.
    void Promise.all(['receitas_inicio', 'receitas_todas'].map(key => CacheService.remove(key)))
      .catch(() => console.warn('Falha ao limpar o cache antigo de receitas.'));
  }, []);

  useFocusEffect(useCallback(() => {
    let stop: (() => void) | undefined;
    let generation = 0;

    function sync(active: boolean) {
      const version = ++generation;
      stop?.();
      stop = undefined;
      setFeed({});
      if (active) {
        stop = firebaseService.watchPublicRecipes(
          searching ? undefined : 3,
          data => { if (version === generation) setFeed({ data }); },
          () => {
            if (version === generation) {
              setFeed({ error: 'Não foi possível confirmar as receitas públicas. Verifique sua conexão.' });
            }
          },
        );
      }
    }

    sync(AppState.currentState !== 'background' && AppState.currentState !== 'inactive');
    const subscription = AppState.addEventListener('change', state => sync(state === 'active'));
    return () => {
      generation++;
      subscription.remove();
      stop?.();
      setFeed({});
    };
  }, [firebaseService, searching, revision]));

  const { data, error } = feed;
  const retry = () => setRevision(value => value + 1);
  const results = data?.filter(recipe => normalize(recipe.nome).includes(term));

  const greeting = name ? 'Olá, ' + name.split(' ')[0] + '.' : 'Olá.';
  const title = searching ? 'Buscar receitas' : greeting;
  const subtitle = searching ? 'Encontre um preparo pelo nome.' : 'O que vamos preparar hoje?';
  const emptyMessage = searching
    ? 'Experimente outro nome de receita.'
    : 'As receitas publicadas pela comunidade aparecem aqui.';

  function updateSearch(value: string) {
    setSearch(value);
    setShown(PAGE_SIZE);
  }



  return (
    <Page title="Receita Pronta" tabs>
      <Heading title={title} subtitle={subtitle} />

      <View style={[s.input, s.row]}>
        <Icon name="search" size={19} />
        <TextInput
          accessibilityLabel="Buscar pelo nome da receita"
          placeholder="Buscar pelo nome da receita"
          placeholderTextColor={C.muted}
          value={search}
          onChangeText={updateSearch}
          returnKeyType="search"
          style={[s.flex, styles.searchInput]}
        />
      </View>

      <View style={s.stack}>
        <Text style={s.section}>{resultsTitle(searching, results?.length)}</Text>

        {error && <LoadError message={error} onRetry={retry} />}
        {!error && !results && <Busy />}
        {results?.length === 0 && <Text style={s.body}>{emptyMessage}</Text>}

        {results?.slice(0, shown).map(recipe => (
          <RecipeCard key={recipe.origem + recipe.id} recipe={recipe} />
        ))}

        {results && results.length > shown && (
          <Button secondary onPress={() => setShown(shown + PAGE_SIZE)}>
            Ver mais receitas
          </Button>
        )}
      </View>

      {searching ? (
        <Button secondary onPress={() => updateSearch('')}>Limpar pesquisa</Button>
      ) : (
        <View style={s.herbCard}>
          <Text style={s.section}>Seu caderno, em um só lugar.</Text>
          <Text style={s.body}>Guarde suas receitas e volte a elas sempre que der vontade.</Text>

          <Button secondary icon="book" onPress={() => router.navigate('/Receitas')}>
            Ver minhas receitas
          </Button>
        </View>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  searchInput: {
    fontFamily: 'Body',
    color: C.text,
    fontSize: 15,
    paddingVertical: 1,
  },
});
