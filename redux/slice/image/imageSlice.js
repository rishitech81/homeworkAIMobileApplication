import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
};

export const ImageSlice = createSlice({
    name: 'gen_image',
    initialState: initialState,
    reducers: {
        genImage: (state) => { state.isFetching = true; },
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
export const genImageActions = ImageSlice.actions;
export const genImageReducers = ImageSlice.reducer;
