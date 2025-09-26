import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// ✅ Cache & in-flight trackers
const cache = {};
const inFlightRequests = {};

// 🔹 Generic fetch with cache + deduplication
const fetchWithCache = async (url, payload) => {
  const key = `${url}-${JSON.stringify(payload)}`;

  if (cache[key]) return cache[key];
  if (inFlightRequests[key]) return inFlightRequests[key];

  const requestPromise = fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
    .then(async (res) => {
      if (!res.ok) throw new Error(`Failed request: ${url}`);
      const data = await res.json();
      cache[key] = data;
      return data;
    })
    .finally(() => {
      delete inFlightRequests[key];
    });

  inFlightRequests[key] = requestPromise;
  return requestPromise;
};

// 🔹 Async thunk to fetch crime by years
export const fetchCrimeByYears = createAsyncThunk(
  "crime/fetchCrimeByYears",
  async (_, { rejectWithValue, getState }) => {
    try {
      const { crimeType } = getState().crime;
      const variables = ["gender", "age_group", "weapons_types"];

      const promises = variables.map((variable) =>
        fetchWithCache("https://buddhi-group-be.onrender.com/crime_type_by_years", {
          crime_type: crimeType,
          variable,
        })
      );

      const results = await Promise.all(promises);

      return {
        gender: results[0]?.data || [],
        age_group: results[1]?.data || [],
        weapon_type: results[2]?.data || [],
      };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// 🔹 Async thunk to fetch crime by department
export const fetchCrimeByDepartment = createAsyncThunk(
  "crime/fetchCrimeByDepartment",
  async (_, { rejectWithValue, getState }) => {
    try {
      const { crimeType } = getState().crime;
      const variables = ["gender", "age_group", "weapons_types"];

      const promises = variables.map((variable) =>
        fetchWithCache("https://buddhi-group-be.onrender.com/crime_type_by_department", {
          crime_type: crimeType,
          variable,
        })
      );

      const results = await Promise.all(promises);

      return {
        gender: results[0]?.data || [],
        age_group: results[1]?.data || [],
        weapon_type: results[2]?.data || [],
      };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// 🔹 Initial State
const initialState = {
  crimeByYears: { gender: [], age_group: [], weapon_type: [] },
  crimeByDepartment: { gender: [], age_group: [], weapon_type: [] },
  loading: false,
  error: null,
  crimeType: "HURTO_PERSONAS", // ✅ simplified
  municiCode: null,
};

// 🔹 Crime Slice
const crimeSlice = createSlice({
  name: "crime",
  initialState,
  reducers: {
    setCrimeType: (state, action) => {
      state.crimeType = action.payload;
    },
    setMuniciCode: (state, action) => {
      state.municiCode = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch crime by years
      .addCase(fetchCrimeByYears.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCrimeByYears.fulfilled, (state, action) => {
        state.loading = false;
        state.crimeByYears = action.payload;
      })
      .addCase(fetchCrimeByYears.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch crime by department
      .addCase(fetchCrimeByDepartment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCrimeByDepartment.fulfilled, (state, action) => {
        state.loading = false;
        state.crimeByDepartment = action.payload;
      })
      .addCase(fetchCrimeByDepartment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setCrimeType, setMuniciCode } = crimeSlice.actions;
export default crimeSlice.reducer;
