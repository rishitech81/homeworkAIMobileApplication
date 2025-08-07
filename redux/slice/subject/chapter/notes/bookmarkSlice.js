import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
};

export const BookmarkSlice = createSlice({
    name: 'bookmark',
    initialState: initialState,
    reducers: {
        bookmark: (state) => { state.isFetching = true; },
        delete: (state) => { state.isFetching = true; },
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
export const bookmarkActions = BookmarkSlice.actions;
export const bookmarkReducers = BookmarkSlice.reducer;
