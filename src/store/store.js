import { configureStore } from "@reduxjs/toolkit";
import globalReducer from "./Slices/globalSlice";
import primeryIndicatorReducer from "./Slices/PrimeryIndicatorSlice";
import FundamentalReducer from "./Slices/FundamentalIndicaotrSlice" ;
import CrimeReducer from "./Slices/CrimeSlice"

const store = configureStore({
  reducer: {
    global: globalReducer,
    primeryIndicator: primeryIndicatorReducer,
    fundamentlIndicator : FundamentalReducer,
    crime:CrimeReducer
  },
});

export default store;
