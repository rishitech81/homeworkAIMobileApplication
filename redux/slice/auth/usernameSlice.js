import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
};

const UsernameSlice = createSlice({
    name: 'auth_username',
    initialState: initialState,
    reducers: {
        verify: (state) => {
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
export const usernameActions = UsernameSlice.actions;
export const usernameReducers = UsernameSlice.reducer;
