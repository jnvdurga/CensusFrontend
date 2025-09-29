import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { crimeTypes } from "../../data/data";
import { setCrimeType, fetchCrimeByYears, fetchCrimeByDepartment } from "../../store/Slices/CrimeSlice";
import "./Fundamental.scss";

function FundamentalDropdown() {
  const dispatch = useDispatch();

  // ✅ Get current crime type from Redux store
  const crimeType = useSelector((state) => state.crime.crimeType);
  const [selectedCrimeType, setSelectedCrimeType] = useState(crimeType);

  // Sync local state when Redux state changes
  useEffect(() => {
    setSelectedCrimeType(crimeType);
  }, [crimeType]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    // ✅ Update Redux state
    dispatch(setCrimeType(selectedCrimeType));
    // ✅ Fetch updated data for years and departments
    dispatch(fetchCrimeByYears());
    dispatch(fetchCrimeByDepartment());
  };

  return (
    <div className="fd-container">
      <div className="dropdown-container">
        <div className="fd-crime-type">
          <label className="fd-label">Crime-Type</label>
          <select
            className="fd-select"
            value={selectedCrimeType}
            onChange={(e) => setSelectedCrimeType(e.target.value)}
          >
            {crimeTypes.map((crime) => (
              <option key={crime.crimeCode} value={crime.crimeType}>
                {crime.crimeTypeEnglish}
              </option>
            ))}
          </select>
        </div>

        <button onClick={handleFilterSubmit} className="filter-button">
          Apply Filter
        </button>
      </div>
    </div>
  );
}

export default FundamentalDropdown;
