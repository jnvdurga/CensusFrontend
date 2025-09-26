import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Async thunk with abort support
export const fetchPrimaryIndicator = createAsyncThunk(
  "primeryIndicator/fetchPrimaryIndicator",
  async ({ column }, { rejectWithValue, getState, signal }) => {
    const {departmentCode} = getState().global ;
    const filters = { column, department_code: departmentCode || null };

    try {
      const response = await fetch(
        "https://buddhi-group-be.onrender.com/primary_indicators/fetch_primary_indicator_data_fast_sql",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(filters),
          signal, // use RTK signal for automatic abort
        }
      );

      if (!response.ok) throw new Error(`Network response was not ok (${response.status})`);

      const data = await response.json();
      return Array.isArray(data.results) ? data.results : [];
    } catch (err) {
      if (err.name === "AbortError") return rejectWithValue("Fetch aborted");
      return rejectWithValue(err.message);
    }
  }
);

const initialState = {
  primaryIndicator: [],
  filters: { column: "population_density", department_code: null },
  loading: false,
  error: null,
};

const primeryIndicatorSlice = createSlice({
  name: "primeryIndicator",
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearPrimaryIndicator: (state) => {
      state.primaryIndicator = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPrimaryIndicator.pending, (state, action) => {
        state.loading = true;
        state.error = null;

        // Cancel previous pending thunk if exists
        if (state.currentRequest) {
          state.currentRequest.abort();
        }
        // Store the controller of this request
        state.currentRequest = action.meta.abortController;
      })
      .addCase(fetchPrimaryIndicator.fulfilled, (state, action) => {
        state.loading = false;
        state.primaryIndicator = action.payload;
        state.currentRequest = null;
      })
      .addCase(fetchPrimaryIndicator.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch data";
        state.currentRequest = null;
      });
  },
});

export const { setFilters, clearPrimaryIndicator } = primeryIndicatorSlice.actions;
export default primeryIndicatorSlice.reducer;
