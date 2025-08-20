import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isFetching: false,
    data: {},
};
export const SubscriptionSlice = createSlice({
    name: 'subscription',
    initialState: initialState,
    reducers: {
        getAll: (state) => {
            state.isFetching = true;
        },
        getOne: (state) => {
            state.isFetching = true;
        },
        activePlan: (state) => {
            state.isFetching = true;
        },
        purchase:(state)=>{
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
export const subscriptionActions = SubscriptionSlice.actions;
export const subscriptionReducers = SubscriptionSlice.reducer;
