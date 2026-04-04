import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Switch, Alert } from 'react-native';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';

const SettingsScreen = ({ navigation }: any) => {
    const [notifications, setNotifications] = useState(true);
    const [darkMode, setDarkMode] = useState(false);

    const handleDarkMode = (value: boolean) => {
        setDarkMode(value);
        if (value) {
            Alert.alert('Modo Oscuro', 'El modo oscuro estará disponible en la próxima versión.');
            setTimeout(() => setDarkMode(false), 500);
        }
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Configuración</Text>
            <View style={{ width: 24 }} />
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {renderHeader()}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Preferencias de Aplicación</Text>
                
                <View style={styles.settingCard}>
                    <View style={styles.settingInfo}>
                        <Ionicons name="notifications-outline" size={22} color={Colors.text} style={styles.icon} />
                        <Text style={styles.settingLabel}>Notificaciones Push</Text>
                    </View>
                    <Switch value={notifications} onValueChange={setNotifications} trackColor={{ true: Colors.primary, false: Colors.lightGrey }} />
                </View>

                <View style={[styles.settingCard, { borderBottomWidth: 0 }]}>
                    <View style={styles.settingInfo}>
                        <Ionicons name="moon-outline" size={22} color={Colors.text} style={styles.icon} />
                        <Text style={styles.settingLabel}>Modo Oscuro</Text>
                    </View>
                    <Switch value={darkMode} onValueChange={handleDarkMode} trackColor={{ true: Colors.primary, false: Colors.lightGrey }} />
                </View>
            </View>
            
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Cuenta</Text>
                <TouchableOpacity style={styles.settingCard} onPress={() => Alert.alert('Privacidad y Seguridad', 'Tus datos están encriptados y protegidos por ley.')}>
                    <View style={styles.settingInfo}>
                        <Ionicons name="lock-closed-outline" size={22} color={Colors.text} style={styles.icon} />
                        <Text style={styles.settingLabel}>Privacidad y Seguridad</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={Colors.lightGrey} />
                </TouchableOpacity>

                <TouchableOpacity style={[styles.settingCard, { borderBottomWidth: 0 }]} onPress={() => Alert.alert('Soporte', 'Envíanos un mail a soporte@coffeein.com')}>
                    <View style={styles.settingInfo}>
                        <Ionicons name="help-circle-outline" size={22} color={Colors.text} style={styles.icon} />
                        <Text style={styles.settingLabel}>Ayuda y Soporte</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={Colors.lightGrey} />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: Colors.text },
    section: { marginTop: 15, paddingHorizontal: 20, marginBottom: 20 },
    sectionTitle: { fontSize: 13, fontWeight: 'bold', color: Colors.textSecondary, textTransform: 'uppercase', marginBottom: 10, marginLeft: 5 },
    settingCard: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        backgroundColor: Colors.white, padding: 15, borderBottomWidth: 1, borderBottomColor: Colors.background
    },
    settingInfo: { flexDirection: 'row', alignItems: 'center' },
    icon: { marginRight: 15 },
    settingLabel: { fontSize: 15, fontWeight: '500', color: Colors.text },
});

export default SettingsScreen;
