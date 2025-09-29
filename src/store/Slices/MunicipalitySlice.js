import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// ✅ Async thunk to fetch municipality crime data
export const fetchMuncipalityCrime = createAsyncThunk(
  "municipalitycrime/fetchCrimeByMunicipality",
  async ({ variable }, { rejectWithValue, getState }) => {
    try {
      const { crime_type } = getState().crime;
      const { departmentCode = "HURTO_PERSONAS" } = getState().global;

      const response = await fetch(
        "https://buddhi-group-be.onrender.com/crime_type_by_municipalities",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            crime_type : crime_type,
            variable,
            department_code: departmentCode,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch Municipality data");
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ✅ Municipality Slice
const municipalitySlice = createSlice({
  name: "municipalitycrime",
  initialState: {
    variable: "gender",
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMuncipalityCrime.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMuncipalityCrime.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchMuncipalityCrime.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default municipalitySlice.reducer;
