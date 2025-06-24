import { combineReducers } from 'redux';
import { authReducers } from './auth/authSlice';
import { aiAskReducers } from './ai/ask/aiAskSlice';
import { usernameReducers } from './auth/usernameSlice';
import { ThemeReducer } from './theme/themeSlice';
export const rootReducer = combineReducers({
    auth:authReducers,
    ai_ask:aiAskReducers,
    auth_username:usernameReducers,
    theme:ThemeReducer,
});
