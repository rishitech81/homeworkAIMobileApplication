import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
};

export const ChapterSlice = createSlice({
    name: 'chapter',
    initialState: initialState,
    reducers: {
        getAllChapters: (state) => { state.isFetching = true; },
        createChapter: (state) => { state.isFetching = true; },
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
export const chapterActions = ChapterSlice.actions;
export const chapterReducers = ChapterSlice.reducer;
