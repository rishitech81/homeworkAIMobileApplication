import { combineReducers } from 'redux';
import { authReducers } from './auth/authSlice';
import { aiAskReducers } from './ai/ask/aiAskSlice';
import { usernameReducers } from './auth/usernameSlice';
import { ThemeReducer } from './theme/themeSlice';
import { accountReducers } from './account/accountSlice';
import { getAccountReducers } from './account/getAccountSlice';
import { subjectReducers } from './subject/subjectSlice';
import { genImageReducers } from './image/imageSlice';
import { chapterReducers } from './subject/chapter/chapterSlice';
import { chatReducers } from './chat/chatSlice';
import { noteReducers } from './subject/chapter/notes/noteSlice';
import { bookmarkReducers } from './subject/chapter/notes/bookmarkSlice';
import { staticReducers } from './static/staticSlice';
import { adminSubjectReducers } from './subject/adminSubjectSlice';
import { introReducers } from './intro/introSlice';
import { subscriptionReducers } from './subscription/subscriptionSlice';
import { coinReducers } from './coins/coinSlice';
import { accountCompletionReducers } from './account/accountCompletionSlice';
import { aiOldChatReducers } from './ai/ask/aiOldchatSlice';
export const rootReducer = combineReducers({
    auth:authReducers,
    ai_ask:aiAskReducers,
    auth_username:usernameReducers,
    theme:ThemeReducer,
    account:accountReducers,
    get_account:getAccountReducers,
    subject:subjectReducers,
    gen_image:genImageReducers,
    chapter:chapterReducers,
    chat:chatReducers,
    note:noteReducers,
    bookmark:bookmarkReducers,
    static:staticReducers,
    admin_subject:adminSubjectReducers,
    intro:introReducers,
    subscription:subscriptionReducers,
    coins:coinReducers,
    account_completion:accountCompletionReducers,
    ai_oldchat:aiOldChatReducers
});
