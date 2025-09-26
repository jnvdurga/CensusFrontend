import { createSlice , createAsyncThunk } from "@reduxjs/toolkit";

export const fetchMuncipalityCrime = createAsyncThunk(
    "municipalitycrime/fetchCrimeByMunicipality",
    async({ departmentCode, variable = "gender" } , {rejectWithValue , getState})=>{
        try {
            const {crime_type} = getState().crime
            const responce =await fetch("https://buddhi-group-be.onrender.com/crime_type_by_municipalities",
                {
                    method:"POST",
                    headers:{"Content-Type":"application/json"},
                    body:JSON.stringify(filters)
                }
            )
            if(!responce.ok) throw new Error("Failed to fetch Municipality data")

           const data = await responce.json()
           return data
        } catch (error) {
          return rejectWithValue(error.message);        }
    }
)

const initialState = {
          crime_type: "HURTO_PERSONAS",
          variable: "gender",
          department_code: "05",
        }

const municipalitySlice = createSlice({
    name:"municipalitycrime",
    initialState,
    reducers:{
         
    }
})