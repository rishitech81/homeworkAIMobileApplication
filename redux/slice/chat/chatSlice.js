import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
};
const chatSlice = createSlice({
    name: 'chat',
    initialState: initialState,
    reducers: {
        save: (state) => {
            state.isFetching = true;
        },
        recentChats:(state)=>{
            state.isFetching = true;
        },
        recentChatsBySubject:(state)=>{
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
    },
});
export const chatActions = chatSlice.actions;
export const chatReducers = chatSlice.reducer;
