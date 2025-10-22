export const URLS = {
    auth: {
        SIGN_IN: '/user/user-login',
        REFRESH_LOGIN: '/user/refresh-login',
        SIGN_UP: '/user/registration',
        FORGOT_PASSWORD: '/user/forget-user-password',
        RESEND_FORGOT_PASSWORD_OTP: '/user/resend-forget-password-otp',
        UPDATE_PASSWORD: '/user/change-password',
        VERIFY_OTP: '/user/verify-login-otp',
        RESEND_LOGIN_OTP: '/user/resend-login-otp',
        USERNAME_VERIFY: '/user/name',
    },
    account: {
        CHANGE_PASSWORD: '/user/update-password',
        GET_DETAILS: '/user/details',
        UPDATE_DETAILS: '/user/update',
        UPDATE_PROFILE_PIC: '/user/update-profile-picture',
        DELETE: '/user/delete',
        COMPLETION:'/user/profile-completion',
    },
    ai: {
        AI_ASK: '/ai/ask',
        AI_CONTINUE_ASK: '/ai/continue',
        OLD_CHAT:'/ai/get'
    },
    subject: {
        GET_ALL: '/subject/get-all-subjects',
        CREATE: '/subject/add-subject',
        GEN_IMAGE: '/ai/generate-image',
        GET_ALL_IMAGE: '/subject/get-all-subjects-list',
        GET_ALL_ADMIN_SUBJECTS: '/subject/get-all',
    },
    chapter: {
        CREATE: '/subject/add-chapter',
        GET_ALL: '/subject/get-all-chapters',
    },
    notes: {
        GET_ALL: '/subject/get-all-notes',
        UPDATE: '/subject/update-note/',
        BOOKMARK: '/subject/update-book-mark',
        DELETE: '/subject/delete-note',
    },
    chat: {
        SAVE: '/ai/save/chat',
        RECENT_CHAT: '/ai/get-all-save-chat',
        RECENT_CHAT_BY_SUBJECT: '/ai/get-all-subject-save-chat',
    },
    static: {
        FAQ: '/dynamic-content/get-all',
        HELP: '/dynamic-content/get-all',
        POLICY: '/dynamic-content/get-all',
        TERMS: '/dynamic-content/get-all',
    },
    intro: {
        GET_ALL: '/dynamic-content/get-all',
    },
    subscription: {
        GET_ALL: '/subscription/get-all',
        SINGLE_GET: '/subscription/get/',
        ACTIVE_PLAN: '/user-subscription/get-purchase-subscription',
        PURCHASE:'/user-subscription/purchase',
        COINS:'/user-subscription/get-coins',
    },
};
