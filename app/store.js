// store.js
import { configureStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga'; // ensure this is not undefined
import { rootReducer } from './rootReducer';
import { rootSagas } from './rootSaga';

// const sagaMiddleware = createSagaMiddleware();

export const store = configureStore({
  reducer: rootReducer,
  // middleware: (getDefaultMiddleware) =>
  //   getDefaultMiddleware({ serializableCheck: false }).concat(sagaMiddleware),
});

// sagaMiddleware.run(rootSagas);
