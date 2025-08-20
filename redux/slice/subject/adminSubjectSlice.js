import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
};

export const AdminSubjectSlice = createSlice({
    name: 'admin_subject',
    initialState: initialState,
    reducers: {
        getAllSubjects: (state) => { state.isFetching = true; },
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
export const adminSubjectActions = AdminSubjectSlice.actions;
export const adminSubjectReducers = AdminSubjectSlice.reducer;
