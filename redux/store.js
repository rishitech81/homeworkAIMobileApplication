import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from './slice/rootReducer';
import rootSaga from './saga/rootSaga';
const createSagaMiddleware = require('redux-saga').default;

const sagaMiddleware = createSagaMiddleware();
export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({serializableCheck:false}).concat(sagaMiddleware)
});

sagaMiddleware.run(rootSaga);