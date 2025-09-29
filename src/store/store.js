import { configureStore } from "@reduxjs/toolkit";
import globalReducer from "./Slices/globalSlice";
import primeryIndicatorReducer from "./Slices/PrimeryIndicatorSlice";
import FundamentalReducer from "./Slices/FundamentalIndicaotrSlice" ;
import CrimeReducer from "./Slices/CrimeSlice"
import municipalityReducer from "./Slices/MunicipalitySlice"
import crimeMonthsReducer from "./Slices/MonthCrimeSlice"; // ✅ import your slice


const store = configureStore({
  reducer: {
    global: globalReducer,
    primeryIndicator: primeryIndicatorReducer,
    fundamentlIndicator : FundamentalReducer,
    crime:CrimeReducer,
    municipality:municipalityReducer,
    crimeByMonths:crimeMonthsReducer
  },
});

export default store;
