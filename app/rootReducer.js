import { combineReducers } from '@reduxjs/toolkit';
import { authReducers } from '../redux/slice/authSlice';
export const rootReducer = combineReducers({
    auth:authReducers,
});
