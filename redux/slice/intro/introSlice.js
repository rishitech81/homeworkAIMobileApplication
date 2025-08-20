import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
};
export const IntroSlice = createSlice({
    name: 'intro',
    initialState: initialState,
    reducers: {
        getAll:(state)=>{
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
export const introActions = IntroSlice.actions;
export const introReducers = IntroSlice.reducer;
