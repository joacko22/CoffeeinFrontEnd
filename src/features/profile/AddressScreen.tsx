import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, SafeAreaView } from 'react-native';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';

const mockAddresses = [
    { id: '1', name: 'Mi Casa (Principal)', detail: 'Av. Santa Fe 1234, CABA', isDefault: true },
    { id: '2', name: 'Oficina', detail: 'San Martín 450, Piso 3, CABA', isDefault: false },
];

const AddressScreen = ({ navigation }: any) => {
    const [addresses, setAddresses] = useState(mockAddresses);

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Mis Direcciones</Text>
            <TouchableOpacity>
                <Ionicons name="add" size={26} color={Colors.primary} />
            </TouchableOpacity>
        </View>
    );

    const renderItem = ({ item }: { item: typeof mockAddresses[0] }) => (
        <View style={styles.addressCard}>
            <View style={styles.addressIconBg}>
                <Ionicons name="location" size={20} color={item.isDefault ? Colors.white : Colors.primary} />
            </View>
            <View style={styles.addressInfo}>
                <Text style={styles.addressName}>{item.name}</Text>
                <Text style={styles.addressDetail}>{item.detail}</Text>
            </View>
            <TouchableOpacity>
                <Ionicons name="pencil-outline" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {renderHeader()}
            <FlatList
                data={addresses}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: Colors.text },
    list: { paddingHorizontal: 20 },
    addressCard: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white,
        borderRadius: 20, padding: 15, marginBottom: 15, borderWidth: 1, borderColor: Colors.lightGrey
    },
    addressIconBg: {
        width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.primary + '10',
        justifyContent: 'center', alignItems: 'center'
    },
    addressInfo: { flex: 1, marginLeft: 15 },
    addressName: { fontSize: 14, fontWeight: 'bold', color: Colors.text },
    addressDetail: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
});

export default AddressScreen;
