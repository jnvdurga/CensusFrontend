import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  viewMode: {
    fundaIndicate: false,
    periIndicate: false,
    crime: false,
  },
  departmentCode: null,
};
console.log(initialState)
const globalSlice = createSlice({
  name: "global",
  initialState,
  reducers: {
    setViewMode: (state, action) => {
      state.viewMode = action.payload;
    },
    setDepartmentCode: (state, action) => {
  console.log("Before:", state.departmentCode);
  state.departmentCode = action.payload;
  console.log("After:", state.departmentCode);
    },
  },
});

export const { setViewMode, setDepartmentCode } = globalSlice.actions;
export default globalSlice.reducer;
