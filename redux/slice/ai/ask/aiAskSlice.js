import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
};
export const AiAskSlice = createSlice({
    name: 'ai_ask',
    initialState: initialState,
    reducers: {
        ask: (state) => {
            state.isFetching = true;
        },
        continue: (state) => {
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
export const aiAskActions = AiAskSlice.actions;
export const aiAskReducers = AiAskSlice.reducer;
