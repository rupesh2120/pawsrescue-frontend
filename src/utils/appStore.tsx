import { configureStore } from '@reduxjs/toolkit'
import userReducer from './userSlice'
import animalsReducer from './animalsSlice'

const appStore = configureStore({
  reducer: {
    user: userReducer,
    animals: animalsReducer,
  },
})

export default appStore

export type RootState = ReturnType<typeof appStore.getState>
export type AppDispatch = typeof appStore.dispatch