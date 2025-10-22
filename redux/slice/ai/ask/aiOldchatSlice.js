import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
};
export const AiAskSlice = createSlice({
    name: 'ai_oldchat',
    initialState: initialState,
    reducers: {
        oldChat: (state) => {
            state.isFetching = true;
        },
        
        success: (state, action) => {
            state.data = action.payload.data;
            state.isFetching = false;
        },
        failed(state, action) {
            state.message = action.payload;
            state.isFetching = false;
        },
        reset(state) {
            Object.assign(state, initialState);
        },
    }
})
export const aiOldChatActions = AiAskSlice.actions;
export const aiOldChatReducers = AiAskSlice.reducer;
