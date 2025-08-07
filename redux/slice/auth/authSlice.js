import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
};

export const AuthSlice = createSlice({
    name: 'auth',
    initialState: initialState,
    reducers: {
        login: (state) => {
            state.isFetching = true;
        },
        refresh_login: (state) => {
            state.isFetching = true;
        },
        signup: (state) => {
            state.isFetching = true;
        },
        forgot_password: (state) => { state.isFetching = true; },
        update_forgot_password: (state) => { state.isFetching = true; },
        resend_forgot_password_otp: (state) => { state.isFetching = true; },
        change_password: (state) => { state.isFetching = true; },
        verify_otp: (state) => { state.isFetching = true; },
        resend_login_otp: (state) => { state.isFetching = true; },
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
export const authActions = AuthSlice.actions;
export const authReducers = AuthSlice.reducer;
