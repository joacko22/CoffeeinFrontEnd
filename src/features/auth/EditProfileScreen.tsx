import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Image,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert,
    SafeAreaView,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { setUser } from './authSlice';
import api from '../../services/api';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../../theme';
import Ionicons from '@expo/vector-icons/Ionicons';

const EditProfileScreen = ({ navigation }: any) => {
    const { user } = useSelector((state: RootState) => state.auth);
    const dispatch = useDispatch();

    const [firstName, setFirstName] = useState(user?.firstName || '');
    const [lastName, setLastName] = useState(user?.lastName || '');
    const [avatar, setAvatar] = useState<string | null>(user?.avatarUrl || null);
    const [isLoading, setIsLoading] = useState(false);

    const handlePickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (status !== 'granted') {
            Alert.alert('Permission denied', 'We need access to your gallery to change the profile picture.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });

        if (!result.canceled) {
            setAvatar(result.assets[0].uri);
        }
    };

    const handleSave = async () => {
        setIsLoading(true);
        try {
            const payload = { firstName, lastName, avatarUrl: avatar };
            const response = await api.patch('/auth/profile', payload);
            dispatch(setUser(response.data));
            Alert.alert('Success', 'Profile updated successfully');
            navigation.goBack();
        } catch (error) {
            console.error('Error updating profile:', error);
            Alert.alert('Error', 'Failed to update profile');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
            >
                <ScrollView contentContainerStyle={styles.scroll}>
                    <View style={styles.avatarSection}>
                        <TouchableOpacity onPress={handlePickImage} style={styles.avatarContainer}>
                            {avatar ? (
                                <Image source={{ uri: avatar }} style={styles.avatar} />
                            ) : (
                                <View style={styles.avatarPlaceholder}>
                                    <Ionicons name="camera-outline" size={40} color={Colors.grey} />
                                </View>
                            )}
                            <View style={styles.editBadge}>
                                <Ionicons name="pencil" size={14} color={Colors.white} />
                            </View>
                        </TouchableOpacity>
                        <Text style={styles.avatarText}>Tap to change photo</Text>
                    </View>

                    <View style={styles.form}>
                        <Text style={styles.label}>First Name</Text>
                        <TextInput
                            style={styles.input}
                            value={firstName}
                            onChangeText={setFirstName}
                            placeholder="Enter first name"
                        />

                        <Text style={styles.label}>Last Name</Text>
                        <TextInput
                            style={styles.input}
                            value={lastName}
                            onChangeText={setLastName}
                            placeholder="Enter last name"
                        />

                        <Text style={styles.label}>Email (Read only)</Text>
                        <TextInput
                            style={[styles.input, styles.disabledInput]}
                            value={user?.email}
                            editable={false}
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.saveBtn, isLoading && styles.disabledBtn]}
                        onPress={handleSave}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator color={Colors.white} />
                        ) : (
                            <Text style={styles.saveBtnText}>Save Changes</Text>
                        )}
                    </TouchableOpacity>
                </ScrollView>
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
    scroll: {
        padding: 25,
        alignItems: 'center',
    },
    avatarSection: {
        alignItems: 'center',
        marginBottom: 40,
    },
    avatarContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
    },
    avatarPlaceholder: {
        alignItems: 'center',
    },
    editBadge: {
        position: 'absolute',
        bottom: 5,
        right: 5,
        backgroundColor: Colors.primary,
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: Colors.white,
    },
    avatarText: {
        marginTop: 15,
        color: Colors.primary,
        fontWeight: '600',
        fontSize: 14,
    },
    form: {
        width: '100%',
        marginBottom: 30,
    },
    label: {
        fontSize: 14,
        color: Colors.grey,
        marginBottom: 8,
        fontWeight: '600',
        marginLeft: 5,
    },
    input: {
        backgroundColor: '#F9FAFB',
        borderRadius: 15,
        padding: 15,
        marginBottom: 20,
        fontSize: 16,
        color: Colors.primaryDark,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    disabledInput: {
        backgroundColor: '#F3F4F6',
        color: Colors.grey,
    },
    saveBtn: {
        backgroundColor: Colors.primary,
        width: '100%',
        padding: 18,
        borderRadius: 20,
        alignItems: 'center',
        elevation: 4,
    },
    disabledBtn: {
        backgroundColor: Colors.grey,
    },
    saveBtnText: {
        color: Colors.white,
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default EditProfileScreen;
