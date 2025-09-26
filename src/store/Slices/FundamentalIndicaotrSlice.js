import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

let lastController = null; // 🔑 Keep track of last controller globally

export const fetchFundamentalIndicator = createAsyncThunk(
  "fundamentalIndicator/fetchFundamentalIndicator",
  async ({ column, departmentCode }, { rejectWithValue, signal }) => {
    const filters = { column, department_code: departmentCode || null };

    try {
      const response = await fetch(
        "https://buddhi-group-be.onrender.com/fundamental_indicators/fetch_fundamental_indicator_data_fast_sql",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(filters),
          signal, // ✅ uses AbortController from RTK
        }
      );

      if (!response.ok) {
        throw new Error(`Network response was not ok (${response.status})`);
      }

      const data = await response.json();
      return Array.isArray(data.results) ? data.results : [];
    } catch (error) {
      if (error.name === "AbortError") {
        return rejectWithValue("Fetch aborted");
      }
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  fundamentalIndicator: [],
  filters: { column: "total_person", department_code: null },
  loading: false,
  error: null,
};

const FundamentalIndicatorSlice = createSlice({
  name: "fundamentalIndicator",
  initialState,
  reducers: {
    setFundamentalFilters: (state, action) => {
      state.filters = action.payload;
    },
    clearFundamentalIndicator: (state) => {
      state.fundamentalIndicator = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFundamentalIndicator.pending, (state, action) => {
        state.loading = true;
        state.error = null;

        // 🔑 Abort previous request if still running
        if (lastController) {
          lastController.abort();
        }

        // Store new controller
        lastController = action.meta.abortController;
      })
      .addCase(fetchFundamentalIndicator.fulfilled, (state, action) => {
        state.loading = false;
        state.fundamentalIndicator = action.payload || [];
        lastController = null; // clear after success
      })
      .addCase(fetchFundamentalIndicator.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch data";
        lastController = null; // clear after failure
      });
  },
});

export const { setFundamentalFilters, clearFundamentalIndicator } =
  FundamentalIndicatorSlice.actions;
export default FundamentalIndicatorSlice.reducer;
