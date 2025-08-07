import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
};

export const AccountSlice = createSlice({
    name: 'get_account',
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
export const getAccountActions = AccountSlice.actions;
export const getAccountReducers = AccountSlice.reducer;
