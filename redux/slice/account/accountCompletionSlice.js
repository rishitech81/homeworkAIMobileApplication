import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
};

export const AccountCompletionSlice = createSlice({
    name: 'account_completion',
    initialState: initialState,
    reducers: {
        getDetails: (state) => { state.isFetching = true; },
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
export const accountCompletionActions = AccountCompletionSlice.actions;
export const accountCompletionReducers = AccountCompletionSlice.reducer;
