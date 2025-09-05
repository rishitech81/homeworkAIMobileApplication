import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
    message:{},
};

export const AccountSlice = createSlice({
    name: 'account',
    initialState: initialState,
    reducers: {
        change_password: (state) => { state.isFetching = true; },
        updateDetails: (state) => { state.isFetching = true; },
        updateProfilePic: (state) => { state.isFetching = true; },
        userDelete: (state) => { state.isFetching = true; },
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
export const accountActions = AccountSlice.actions;
export const accountReducers = AccountSlice.reducer;
