import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { Pet } from "../containers/Home/FeaturedPetsSection";
import { fetchAnimalFeed } from "./animalFeed";

interface FeedLocation {
  lat: number | string;
  lng: number | string;
}

interface FetchAnimalsArgs {
  limit: number;
  location?: FeedLocation;
}

interface AnimalsState {
  animals: Pet[];
  interestedAnimals: Pet[];
  isLoading: boolean;
  error: string | null;
}

const initialState: AnimalsState = {
  animals: [],
  interestedAnimals: [],
  isLoading: false,
  error: null,
};

export const fetchAnimals = createAsyncThunk(
  "animals/fetchAnimals",
  async ({ limit, location }: FetchAnimalsArgs) => fetchAnimalFeed(limit, location),
);

const animalsSlice = createSlice({
  name: "animals",
  initialState,
  reducers: {
    clearAnimals(state) {
      state.animals = [];
      state.error = null;
    },
    toggleInterested(state, action: { payload: Pet }) {
      const exists = state.interestedAnimals.some((pet) => pet.id === action.payload.id);
      state.interestedAnimals = exists
        ? state.interestedAnimals.filter((pet) => pet.id !== action.payload.id)
        : [...state.interestedAnimals, action.payload];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnimals.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAnimals.fulfilled, (state, action) => {
        state.isLoading = false;
        state.animals = action.payload;
      })
      .addCase(fetchAnimals.rejected, (state) => {
        state.isLoading = false;
        state.error = "The live animal feed is unavailable right now.";
      });
  },
});

export const { clearAnimals, toggleInterested } = animalsSlice.actions;
export default animalsSlice.reducer;
