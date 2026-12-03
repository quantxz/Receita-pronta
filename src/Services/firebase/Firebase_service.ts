import {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
    type Auth,
    type User,
} from 'firebase/auth';
import {
    collection,
    doc,
    getDoc,
    getDocs,
    increment,
    limit,
    query,
    runTransaction,
    serverTimestamp,
    setDoc,
    updateDoc,
    where,
    type CollectionReference,
    type Firestore,
    type QueryDocumentSnapshot,
} from 'firebase/firestore';

import type { registerUserDto } from '@/DTOs/User-Register-DTO';
import type { loginUserDto } from '@/DTOs/User-login-DTO';
import type { Receita, RecipeDraft, RecipeSource, Visibility } from '@/interfaces/IReceitas';
import { questGemini } from '../AI/GeminiService';

interface RecipeChanges {
    visibility: Visibility;
    nome?: string;
    ingredientes?: RecipeDraft['ingredients'];
    prepareMode?: string;
    minutos?: string;
    porcoes?: string;
}

export class FirebaseService {
    private readonly notebook: CollectionReference;
    private readonly archive: CollectionReference;

    constructor(
        private readonly db: Firestore,
        private readonly auth: Auth,
        private readonly correctText: (prompt: string) => Promise<string> = questGemini,
    ) {
        this.notebook = collection(db, 'receitasDoCaderno');
        this.archive = collection(db, 'receitas');
    }

    get currentUser() {
        return this.auth.currentUser;
    }

    public onAuthChange(listener: (user: User | null) => void) {
        return onAuthStateChanged(this.auth, listener);
    }

    public async loginUser({ email, password }: loginUserDto) {
        const { user } = await signInWithEmailAndPassword(this.auth, email.trim(), password);
        return user;
    }

    public async registerUser({ email, name, password }: registerUserDto) {
        const { user } = await createUserWithEmailAndPassword(this.auth, email.trim(), password);
        const displayName = name.trim();

        await Promise.all([
            updateProfile(user, { displayName }),
            setDoc(doc(this.db, 'usuarios', user.uid), { name: displayName, email: user.email }),
        ]);

        return user;
    }

    public logout() {
        return signOut(this.auth);
    }

    public async getProfileName(uid: string) {
        const profile = await getDoc(doc(this.db, 'usuarios', uid));
        const name = profile.data()?.name;
        return typeof name === 'string' ? name.trim() : '';
    }

    public async publicRecipes(max?: number): Promise<Receita[]> {
        const limits = max ? [limit(max)] : [];
        const published = query(this.notebook, where('visibility', '==', 'publicada'), ...limits);
        const archived = query(this.archive, ...limits);

        const [current, previous] = await Promise.all([getDocs(published), getDocs(archived)]);
        const recipes = [
            ...current.docs.map(snapshot => this.readRecipe(snapshot, 'caderno')),
            ...previous.docs.map(snapshot => this.readRecipe(snapshot, 'arquivo')),
        ];

        return max ? recipes.slice(0, max) : recipes;
    }

    public async myRecipes(): Promise<Receita[]> {
        const user = this.currentUser;
        if (!user) {
            throw new Error('Entre na sua conta.');
        }

        const owned = query(this.notebook, where('ownerId', '==', user.uid));
        const snapshot = await getDocs(owned);
        return snapshot.docs.map(document => this.readRecipe(document, 'caderno'));
    }

    public async getRecipe(id: string, origem: RecipeSource): Promise<Receita | null> {
        const recipes = origem === 'arquivo' ? this.archive : this.notebook;
        const snapshot = await getDoc(doc(recipes, id));

        if (!snapshot.exists()) {
            return null;
        }

        const recipe = this.readRecipe(snapshot, origem);
        if (recipe.visibility === 'privada' && !this.canEdit(recipe)) {
            return null;
        }

        return recipe;
    }

    public canEdit(recipe: Receita): boolean {
        const user = this.currentUser;
        return user !== null && recipe.origem === 'caderno' && recipe.ownerId === user.uid;
    }

    public recipeError(draft: RecipeDraft): string {
        if (!draft.nome.trim()) {
            return 'Dê um nome à receita.';
        }
        if (!draft.ingredients.length) {
            return 'Adicione pelo menos um ingrediente.';
        }
        if (draft.ingredients.some(item => !item.nome.trim() || !item.quantia.trim())) {
            return 'Confira o nome e a quantidade dos ingredientes.';
        }
        if (!draft.prepareMode.trim()) {
            return 'Escreva o modo de preparo.';
        }
        if ([draft.minutos, draft.porcoes].some(value => value && !/^[1-9]\d*$/.test(value))) {
            return 'Use números inteiros positivos para o tempo e as porções.';
        }
        return '';
    }

    public async saveRecipe(
        draft: RecipeDraft,
        visibility: Visibility,
        correct: boolean,
        author: string,
        original?: Receita,
    ) {
        const user = this.currentUser;
        if (!user || (original && !this.canEdit(original))) {
            throw new Error('Somente o dono pode editar esta receita.');
        }

        const error = this.recipeError(draft);
        if (error) {
            throw new Error(error);
        }

        let prepareMode = draft.prepareMode.trim();
        let correctionFailed = false;
        if (correct) {
            const prompt = 'Corrija apenas a ortografia deste modo de preparo, preservando as quantidades e as etapas.';
            try {
                const corrected = (await this.correctText(prompt + '\n' + prepareMode)).trim();
                if (corrected) {
                    prepareMode = corrected;
                } else {
                    correctionFailed = true;
                }
            } catch {
                correctionFailed = true;
            }
        }

        if (this.currentUser?.uid !== user.uid) {
            throw new Error('Sua sessão mudou. Entre novamente.');
        }

        const fields = {
            nome: draft.nome.trim(),
            ingredientes: draft.ingredients,
            prepareMode,
            visibility,
            minutos: draft.minutos || '',
            porcoes: draft.porcoes || '',
        };

        if (original) {
            await this.updateOwnedRecipe(original.id, user.uid, fields);
            return { id: original.id, correctionFailed };
        }

        const ref = doc(this.notebook);
        await setDoc(ref, {
            ...fields,
            ownerId: user.uid,
            autor: author,
            criadoEm: serverTimestamp(),
        });
        return { id: ref.id, correctionFailed };
    }

    public async publishRecipe(recipe: Receita) {
        const user = this.currentUser;
        if (!user || !this.canEdit(recipe)) {
            throw new Error('Somente o dono pode publicar esta receita.');
        }

        await this.updateOwnedRecipe(recipe.id, user.uid, { visibility: 'publicada' });
    }

    public async likeRecipe(id: string): Promise<void> {
        const ref = doc(this.notebook, id);

        await updateDoc(ref, {
            likes: increment(1)
        });
    }

    public async unlikeRecipe(id: string): Promise<void> {
        const ref = doc(this.notebook, id);

        await updateDoc(ref, {
            likes: increment(-1)
        });
    }

    private async updateOwnedRecipe(id: string, uid: string, fields: RecipeChanges) {
        const ref = doc(this.notebook, id);
        await runTransaction(this.db, async transaction => {
            const snapshot = await transaction.get(ref);
            if (!snapshot.exists() || snapshot.data().ownerId !== uid || this.currentUser?.uid !== uid) {
                throw new Error('Somente o dono pode editar esta receita.');
            }

            transaction.update(ref, { ...fields });
        });
    }

    private readRecipe(snapshot: QueryDocumentSnapshot, origem: RecipeSource): Receita {
        const data = snapshot.data();
        const archived = origem === 'arquivo';

        return {
            id: snapshot.id,
            origem,
            nome: String(data.nome ?? ''),
            prepareMode: String(data.prepareMode ?? ''),
            minutos: String(data.minutos ?? ''),
            porcoes: String(data.porcoes ?? ''),
            ingredients: Array.isArray(data.ingredientes) ? data.ingredientes : [],
            ownerId: archived ? null : data.ownerId,
            autor: archived ? '' : data.autor,
            visibility: archived ? 'publicada' : data.visibility,
        };
    }
}
