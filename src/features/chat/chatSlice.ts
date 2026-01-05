import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Message {
    id: string;
    senderId: string;
    receiverId: string;
    content: string;
    createdAt: string;
}

interface ChatState {
    messages: Message[];
    isLoading: boolean;
    error: string | null;
}

const initialState: ChatState = {
    messages: [],
    isLoading: false,
    error: null,
};

const chatSlice = createSlice({
    name: 'chat',
    initialState,
    reducers: {
        setMessages: (state, action: PayloadAction<Message[]>) => {
            state.messages = action.payload;
            state.isLoading = false;
        },
        addMessage: (state, action: PayloadAction<Message>) => {
            const exists = state.messages.find(m => m.id === action.payload.id);
            if (!exists) {
                state.messages.push(action.payload);
            }
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.isLoading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
            state.isLoading = false;
        },
        clearChat: (state) => {
            state.messages = [];
        },
    },
});

export const { setMessages, addMessage, setLoading, setError, clearChat } = chatSlice.actions;
export default chatSlice.reducer;
