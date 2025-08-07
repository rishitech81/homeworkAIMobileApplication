import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
};

export const NoteSlice = createSlice({
    name: 'note',
    initialState: initialState,
    reducers: {
        getAll: (state) => { state.isFetching = true; },
        update: (state) => { state.isFetching = true; },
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
export const noteActions = NoteSlice.actions;
export const noteReducers = NoteSlice.reducer;
