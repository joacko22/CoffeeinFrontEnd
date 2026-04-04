import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { loginStart, loginSuccess, loginFailure } from './authSlice';
import api from '../../services/api';
import storage from '../../services/storage';
import { RootState } from '../../store';
import { Colors } from '../../theme';

const LoginScreen = ({ navigation }: any) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const dispatch = useDispatch();
    const { isLoading } = useSelector((state: RootState) => state.auth);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        dispatch(loginStart());
        try {
            const response = await api.post('/auth/login', { email, password });
            const { access_token, user } = response.data;

            await storage.saveToken(access_token);
            await storage.saveUser(user);

            dispatch(loginSuccess({ user, token: access_token }));
        } catch (error: any) {
            const message = error.response?.data?.message || 'Login failed';
            dispatch(loginFailure(message));
            Alert.alert('Login Failed', message);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
            >
                <View style={styles.inner}>
                    <Text style={styles.title}>CoffeeIn</Text>
                    <Text style={styles.subtitle}>Your daily dose of quality coffee</Text>

                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="Email"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            placeholderTextColor={Colors.grey}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Password"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            placeholderTextColor={Colors.grey}
                        />
                    </View>

                    <TouchableOpacity
                        style={styles.button}
                        onPress={handleLogin}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator color={Colors.white} />
                        ) : (
                            <Text style={styles.buttonText}>Login</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                        <Text style={styles.linkText}>Don't have an account? <Text style={styles.bold}>Register</Text></Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.forgotBtn} onPress={() => navigation.navigate('ForgotPassword')}>
                        <Text style={styles.forgotText}>Forgot Password?</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    flex: {
        flex: 1,
    },
    inner: {
        flex: 1,
        justifyContent: 'center',
        padding: 30,
    },
    title: {
        fontSize: 42,
        fontWeight: 'bold',
        textAlign: 'center',
        color: Colors.primary,
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
        color: Colors.grey,
        marginBottom: 40,
    },
    inputContainer: {
        marginBottom: 20,
    },
    input: {
        backgroundColor: '#F3F4F6',
        padding: 18,
        borderRadius: 15,
        marginBottom: 15,
        fontSize: 16,
        color: Colors.black,
    },
    button: {
        backgroundColor: Colors.primary,
        padding: 18,
        borderRadius: 15,
        alignItems: 'center',
        marginTop: 10,
        elevation: 4,
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
    },
    buttonText: {
        color: Colors.white,
        fontSize: 18,
        fontWeight: 'bold',
    },
    linkText: {
        color: Colors.grey,
        textAlign: 'center',
        marginTop: 25,
        fontSize: 15,
    },
    forgotBtn: {
        marginTop: 20,
    },
    forgotText: {
        color: Colors.primary,
        textAlign: 'center',
        fontWeight: '600',
    },
    bold: {
        fontWeight: 'bold',
        color: Colors.primary,
    }
});

export default LoginScreen;
