import { useState } from 'react';
import { Text, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import type { Ingredientes, Unidade } from '@/interfaces/IReceitas';
import { Button, Dialog, Field, Notice, s } from './KitchenUI';

interface IngredientModalProps {
    item?: Ingredientes;
    items: Ingredientes[];
    onSave: (item: Ingredientes) => void;
    onDelete: () => void;
    onClose: () => void;
}

export function IngredientModal({ item, items, onSave, onDelete, onClose }: IngredientModalProps) {
    const [nome, setNome] = useState(item?.nome ?? '');
    const [quantia, setQuantia] = useState(item?.quantia ?? '');
    const [unidade, setUnidade] = useState<Unidade>(
        item?.unidade ?? 'g'
    );
    const [error, setError] = useState('');
    const [duplicate, setDuplicate] = useState(false);
    const submitLabel = item ? 'Aplicar alteração' : 'Adicionar';

    function changeName(value: string) {
        setNome(value);
        setDuplicate(false);
        setError('');
    }

    function submit() {
        const name = nome.trim();
        const amount = quantia.trim().replace('.', ',');

        if (!name) {
            return setError('Informe o nome do ingrediente.');
        }

        if (
            !/^\d+(,\d+)?$/.test(amount) ||
            Number(amount.replace(',', '.')) <= 0
        ) {
            return setError('Informe uma quantidade maior que zero.');
        }

        const sameName = items.some(row =>
            row.id !== item?.id &&
            row.nome.trim().toLocaleLowerCase() === name.toLocaleLowerCase()
        );

        if (!duplicate && sameName) {
            setDuplicate(true);

            return setError(
                'Esse ingrediente já está na lista. Deseja incluí-lo novamente?'
            );
        }

        onSave({
            id: item?.id ?? Math.max(0, ...items.map(row => row.id)) + 1,
            nome: name,
            quantia: amount,
            unidade,
        });
    }

    return (
        <Dialog title={item ? 'Editar ingrediente' : 'Adicionar ingrediente'} onClose={onClose}>
            <Text style={s.body}>Informe o nome e a quantidade.</Text>
            <Field label="Nome do ingrediente" value={nome} onChangeText={changeName} placeholder="Farinha de trigo" />

            <View style={s.row}>
                <View style={s.flex}>
                    <Field
                        label="Quantidade"
                        value={quantia}
                        onChangeText={setQuantia}
                        keyboardType="decimal-pad"
                        placeholder="240"
                    />
                </View>

                <View style={s.flex}>
                    <Text>Unidade de medida</Text>
                    <Picker selectedValue={unidade} onValueChange={setUnidade} mode="dropdown"
                        style={{ color: '#000' }}
                        dropdownIconColor="#000">
                        <Picker.Item label="Gramas" value="g" />
                        <Picker.Item label="Quilos" value="kg" />
                        <Picker.Item label="Mililitros" value="ml" />
                        <Picker.Item label="Litros" value="l" />
                        <Picker.Item label="Xícaras (200ml)" value="xicara" />
                        <Picker.Item label="Colher de sopa" value="colher_sopa" />
                        <Picker.Item label="Colher de chá" value="colher_cha" />
                        <Picker.Item label="Unidades" value="un" />
                    </Picker>
                </View>
            </View>

            <Notice text={error} />
            <View style={s.stack}>
                <Button onPress={submit}>{duplicate ? 'Confirmar ingrediente' : submitLabel}</Button>
                {item && <Button secondary onPress={onDelete}>Remover ingrediente</Button>}
            </View>
        </Dialog>
    );
}
