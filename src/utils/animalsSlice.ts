import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { setUser, clearUser } from "./userSlice";
import type { Pet } from "../containers/Home/FeaturedPetsSection";
import { fetchAnimalFeed, fetchInterestedAnimals } from "./animalFeed";

interface FeedLocation {
  lat: number | string;
  lng: number | string;
}

interface FetchAnimalsArgs {
  limit: number;
  location?: FeedLocation;
}

interface AnimalsState {
  ownerId: unknown;
  feedRequestId?: string;
  animals: Pet[];
  interestedAnimals: Pet[];
  isLoading: boolean;
  error: string | null;
}

const initialState: AnimalsState = {
  ownerId: null,
  animals: [],
  interestedAnimals: [],
  isLoading: false,
  error: null,
};

export const fetchAnimals = createAsyncThunk(
  "animals/fetchAnimals",
  async ({ limit, location }: FetchAnimalsArgs) => fetchAnimalFeed(limit, location),
);

export const loadInterestedAnimals = createAsyncThunk(
  "animals/loadInterestedAnimals",
  async (_userId: unknown) => fetchInterestedAnimals(),
);

const animalsSlice = createSlice({
  name: "animals",
  initialState,
  reducers: {
    clearAnimals(state) {
      state.animals = [];
      state.error = null;
    },
    markAnimalContacted(state, action: { payload: Pet }) {
      const pet = action.payload;
      state.animals = state.animals.filter((animal) => animal.id !== pet.id);
      state.interestedAnimals = [pet, ...state.interestedAnimals.filter((animal) => animal.id !== pet.id)];
    },
    toggleInterested(state, action: { payload: Pet }) {
      // A contacted animal stays here even if its heart is clicked again.
      if (state.interestedAnimals.some((pet) => pet.id === action.payload.id && pet.contactRequestId)) return;
      const exists = state.interestedAnimals.some((pet) => pet.id === action.payload.id);
      state.interestedAnimals = exists
        ? state.interestedAnimals.filter((pet) => pet.id !== action.payload.id)
        : [...state.interestedAnimals, action.payload];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(setUser, (state, action) => {
        if (state.ownerId !== action.payload._id) {
          Object.assign(state, initialState, { ownerId: action.payload._id, feedRequestId: undefined });
        }
      })
      .addCase(clearUser, () => ({ ...initialState }))
      .addCase(loadInterestedAnimals.fulfilled, (state, action) => {
        if (state.ownerId !== action.meta.arg) return;
        const contacted = action.payload;
        // Preserve local hearts while restoring the server's contacted animals.
        state.interestedAnimals = [
          ...contacted,
          ...state.interestedAnimals.filter((pet) => !contacted.some((animal) => animal.id === pet.id)),
        ];
        state.animals = state.animals.filter((pet) => !state.interestedAnimals.some((animal) => animal.id === pet.id && animal.contactRequestId));
      })
      .addCase(fetchAnimals.pending, (state, action) => {
        state.feedRequestId = action.meta.requestId;
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAnimals.fulfilled, (state, action) => {
        if (state.feedRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.animals = action.payload.filter((pet) => !state.interestedAnimals.some((animal) => animal.id === pet.id && animal.contactRequestId));
      })
      .addCase(fetchAnimals.rejected, (state, action) => {
        if (state.feedRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.error = "The live animal feed is unavailable right now.";
      });
  },
});

export const { clearAnimals, toggleInterested, markAnimalContacted } = animalsSlice.actions;
export default animalsSlice.reducer;
