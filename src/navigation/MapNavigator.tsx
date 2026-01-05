import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import MapScreen from '../features/map/MapScreen';
import CafeteriaDetailScreen from '../features/map/CafeteriaDetailScreen';
import ChatScreen from '../features/chat/ChatScreen';
import { Colors } from '../theme';

const Stack = createStackNavigator();

const MapNavigator = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                headerTintColor: Colors.primary,
                headerTitleStyle: { fontWeight: 'bold' },
                headerShown: false,
            }}
        >
            <Stack.Screen
                name="MapMain"
                component={MapScreen}
            />
            <Stack.Screen
                name="CafeteriaDetail"
                component={CafeteriaDetailScreen}
            />
            <Stack.Screen
                name="Chat"
                component={ChatScreen}
            />
        </Stack.Navigator>
    );
};

export default MapNavigator;
