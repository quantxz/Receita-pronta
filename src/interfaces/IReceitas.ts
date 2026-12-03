export interface Ingredientes {
  id: number;
  nome: string;
  quantia: string;
  unidade: Unidade
}

export type Visibility = 'privada' | 'publicada';
export type RecipeSource = 'caderno' | 'arquivo';

export interface RecipeDraft {
  nome: string;
  ingredients: Ingredientes[];
  prepareMode: string;
  minutos?: string;
  porcoes?: string;
}

export interface Receita extends RecipeDraft {
  id: string;
  origem: RecipeSource;
  ownerId: string | null;
  autor: string;
  visibility: Visibility;
}

export type Unidade =
    | 'g'
    | 'kg'
    | 'ml'
    | 'l'
    | 'xicara'
    | 'colher_sopa'
    | 'colher_cha'
    | 'un';