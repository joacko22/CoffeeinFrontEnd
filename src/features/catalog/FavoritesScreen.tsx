import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, FlatList, Image } from 'react-native';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';

const FavoritesScreen = ({ navigation }: any) => {

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Favoritos</Text>
            <View style={{ width: 24 }} />
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {renderHeader()}
            <View style={styles.emptyContainer}>
                <Ionicons name="heart-dislike-outline" size={60} color={Colors.lightGrey} />
                <Text style={styles.emptyText}>No tienes productos favoritos aún</Text>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: Colors.text },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    emptyText: { color: Colors.textSecondary, fontSize: 14, marginTop: 15 }
});

export default FavoritesScreen;
