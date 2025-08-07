import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
};
export const StaticSlice = createSlice({
    name: 'static',
    initialState: initialState,
    reducers: {
        faq:(state)=>{
            state.isFetching = true;
        },
        help:(state)=>{
            state.isFetching = true;
        },
        terms:(state)=>{
            state.isFetching = true;
        },
        policy:(state)=>{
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
export const staticActions = StaticSlice.actions;
export const staticReducers = StaticSlice.reducer;
