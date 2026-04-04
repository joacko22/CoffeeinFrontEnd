import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';

const ForgotPasswordScreen = ({ navigation }: any) => {
    const [email, setEmail] = useState('');

    const handleReset = () => {
        if (!email) {
            Alert.alert('Error', 'Por favor ingresa tu correo electrónico');
            return;
        }
        Alert.alert('Éxito', 'Te hemos enviado un correo con instrucciones para recuperar tu contraseña.');
        navigation.goBack();
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Ionicons name="chevron-back" size={24} color={Colors.text} />
                    </TouchableOpacity>
                </View>
                <View style={styles.inner}>
                    <Ionicons name="lock-closed-outline" size={80} color={Colors.primary} style={styles.icon} />
                    <Text style={styles.title}>¿Olvidaste tu {'\n'}contraseña?</Text>
                    <Text style={styles.subtitle}>Ingresa tu correo asociado y te enviaremos las instrucciones.</Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Correo Electrónico"
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        placeholderTextColor={Colors.grey}
                    />

                    <TouchableOpacity style={styles.button} onPress={handleReset}>
                        <Text style={styles.buttonText}>Recuperar Contraseña</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.white },
    flex: { flex: 1 },
    header: { padding: 20 },
    inner: { flex: 1, paddingHorizontal: 30, paddingTop: 20 },
    icon: { alignSelf: 'center', marginBottom: 30 },
    title: { fontSize: 32, fontWeight: 'bold', color: Colors.primary, marginBottom: 15, textAlign: 'center' },
    subtitle: { fontSize: 16, color: Colors.textSecondary, marginBottom: 40, textAlign: 'center', lineHeight: 22 },
    input: { backgroundColor: '#F3F4F6', padding: 18, borderRadius: 15, marginBottom: 25, fontSize: 16, color: Colors.text },
    button: { backgroundColor: Colors.primary, padding: 18, borderRadius: 15, alignItems: 'center', elevation: 2 },
    buttonText: { color: Colors.white, fontSize: 18, fontWeight: 'bold' }
});

export default ForgotPasswordScreen;
