import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// ✅ Thunk — receives variable & year directly from the component
export const fetchCrimeByMonths = createAsyncThunk(
  "crimeMonths/fetchCrimeByMonths",
  async ({ variable, year }, { rejectWithValue, getState }) => {
    try {
      const { crime_typ } = getState().crime; // ✅ from crime slice

      const response = await fetch(
        "https://buddhi-group-be.onrender.com/crime_type_by_months",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            crime_type: crime_type,
            variable: variable,
            year: year,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status}`);
      }

      const data = await response.json();
      return data.data || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const crimeMonthsSlice = createSlice({
  name: "crimeMonths",
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearCrimeMonthsData: (state) => {
      state.data = [];
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCrimeByMonths.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCrimeByMonths.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchCrimeByMonths.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Something went wrong";
      });
  },
});

export const { clearCrimeMonthsData } = crimeMonthsSlice.actions;
export default crimeMonthsSlice.reducer;
