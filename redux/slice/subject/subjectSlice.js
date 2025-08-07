import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
};

export const SubjectSlice = createSlice({
    name: 'subject',
    initialState: initialState,
    reducers: {
        getAllSubjects: (state) => { state.isFetching = true; },
        createSubject: (state) => { state.isFetching = true; },
        getAllSubjectsImage: (state) => { state.isFetching = true; },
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
export const subjectActions = SubjectSlice.actions;
export const subjectReducers = SubjectSlice.reducer;
