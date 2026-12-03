import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

export function useRecipeData<T>(load: () => Promise<T>) {
    const [state, setState] = useState<{ data?: T; error?: string }>({});
    const [revision, refresh] = useState(0);

    useFocusEffect(
        useCallback(() => {
            let active = true;
            setState({});

            async function loadData() {
                try {
                    const data = await load();
                    if (active) setState({ data });
                } catch {
                    if (active) {
                        setState({ error: 'Não foi possível carregar. Confira sua conexão e o acesso à receita.' });
                    }
                }
            }

            void loadData();

            return () => {
                active = false;
            };
        }, [load, revision]),
    );

    return { ...state, retry: () => refresh(value => value + 1) };
}
