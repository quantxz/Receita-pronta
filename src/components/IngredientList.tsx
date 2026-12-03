import { Pressable, Text, View } from 'react-native';
import C from '@/constants/Colors';
import type { Ingredientes } from '@/interfaces/IReceitas';
import { Icon, s } from './KitchenUI';

interface IngredientListProps {
    items: Ingredientes[];
    onEdit?: (item: Ingredientes) => void;
}

export function IngredientList({ items, onEdit }: IngredientListProps) {
    if (!items.length) return null;

    return (
        <View style={[s.card, { gap: 0, paddingVertical: 4 }]}>
            {items.map((item, index) => {
                const style = [
                    s.row,
                    { minHeight: 44, paddingVertical: 7, borderTopWidth: index ? 1 : 0, borderColor: C.border },
                ];
                const content = (
                    <>
                        <Text style={[s.label, s.flex]}>{item.nome}</Text>
                        <Text style={s.body}>{item.quantia} {item.unidade}</Text>
                        {onEdit && <Icon name="edit" size={15} />}
                    </>
                );

                if (!onEdit) {
                    return <View key={item.id} style={style}>{content}</View>;
                }

                return (
                    <Pressable
                        key={item.id}
                        accessibilityRole="button"
                        accessibilityLabel={'Editar ' + item.nome}
                        onPress={() => onEdit(item)}
                        style={style}
                    >
                        {content}
                    </Pressable>
                );
            })}
        </View>
    );
}
