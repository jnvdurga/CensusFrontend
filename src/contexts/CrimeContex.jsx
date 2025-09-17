import { createContext, useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const CrimeContext = createContext();

const DEFAULT_FILTERS = {
  crime_type: "HURTO_PERSONAS",
  year: null,
  department_code: null,
  variable:"gender"
};

const CrimeProvider = ({ children }) => {
  const location = useLocation();
  const [crimeByYears, setCrimeByYears] = useState([]);
  const [crimeByDepartment, setCrimeByDepartment] = useState([]);
  const [crimeByMonths, setCrimeByMonths] = useState([]);
  const [crimeByMunicipalities, setCrimeByMunicipalities] = useState([]);
  const [isYearView, setIsYearView] = useState(true);
  const [isDepartmentView, setIsDepartmentView] = useState(true);
  const [municiCode, SetMuniciCode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState(DEFAULT_FILTERS);
  const abortControllerRef = useRef(null);
  const cacheRef = useRef({}); // ✅ Cache all responses here
  const inFlightRequestsRef = useRef({}); // ✅ Track in-progress requests

  // 🔹 Generic fetch with cache + deduplication (no per-request abort now)
  const fetchWithCache = async (url, payload) => {
    const cacheKey = `${url}-${JSON.stringify(payload)}`;

    // 1. If response already cached → return it
    if (cacheRef.current[cacheKey]) {
      return cacheRef.current[cacheKey];
    }

    // 2. If request already in-flight → reuse its promise
    if (inFlightRequestsRef.current[cacheKey]) {
      return inFlightRequestsRef.current[cacheKey];
    }

    // 3. Otherwise, make a new request (no AbortController here)
    const requestPromise = fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`Failed request: ${url}`);
        const data = await res.json();
        cacheRef.current[cacheKey] = data; // ✅ Save in cache
        return data;
      })
      .catch((err) => {
        console.error("❌ Fetch error:", err);
        throw err;
      })
      .finally(() => {
        delete inFlightRequestsRef.current[cacheKey]; // cleanup
      });

    inFlightRequestsRef.current[cacheKey] = requestPromise;
    return requestPromise;
  };

  // 🔹 Fetch initial years & department data
  const fetchInitialData = async () => {
    if (abortControllerRef.current) abortControllerRef.current.abort();
    abortControllerRef.current = new AbortController();

    setLoading(true);
    setError(null);

    if (selectedFilter.year) return;

    try {
      const variables = ["gender", "age_group", "weapons_types"];

      const YearsPromise = variables.map((variable) =>
        fetchWithCache(
          "https://buddhi-group-be.onrender.com/crime_type_by_years",
          {
            crime_type: selectedFilter.crime_type,
            variable,
          }
        )
      );

      const DepartmentPromise = variables.map((variable) =>
        fetchWithCache(
          "https://buddhi-group-be.onrender.com/crime_type_by_department",
          {
            crime_type: selectedFilter.crime_type,
            variable,
          }
        )
      );

      const [yearResult, departmentResult] = await Promise.all([
        Promise.all(YearsPromise),
        Promise.all(DepartmentPromise),
      ]);

      setCrimeByYears({
        gender: yearResult[0]?.data || [],
        age_group: yearResult[1]?.data || [],
        weapon_type: yearResult[2]?.data || [],
      });

      setCrimeByDepartment({
        gender: departmentResult[0]?.data || [],
        age_group: departmentResult[1]?.data || [],
        weapon_type: departmentResult[2]?.data || [],
      });
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Fetch months
  const fetchMonths = async (filter) => {
    if (!filter.year) return;
    try {
      setLoading(true);
      const data = await fetchWithCache(
        "https://buddhi-group-be.onrender.com/crime_type_by_months",
        {
          crime_type: filter.crime_type,
          variable: filter.variable,
          year: filter.year,
        }
      );
      setCrimeByMonths(data?.data || []);
    } catch (err) {
      console.error("❌ Fetch months error:", err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Fetch municipalities
  const fetchMunicipalities = async (departmentCode) => {
    if (!departmentCode) return;
    try {
      setLoading(true);
      const data = await fetchWithCache(
        "https://buddhi-group-be.onrender.com/crime_type_by_municipalities",
        {
          crime_type: selectedFilter.crime_type,
          variable: selectedFilter.variable,
          department_code: departmentCode,
        }
      );
      setCrimeByMunicipalities(data?.data || []);
    } catch (err) {
      console.error("❌ Fetch municipalities error:", err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Effect: fetch municipalities when municiCode changes
  useEffect(() => {
    if (location.pathname === "/crime" && municiCode) {
      fetchMunicipalities(municiCode);
    }
  }, [municiCode, location.pathname]);

  // 🔹 Effect: fetch initial data when /crime route
  useEffect(() => {
    if (location.pathname === "/crime") {
      fetchInitialData();
    } else {
      if (abortControllerRef.current) abortControllerRef.current.abort();
      setCrimeByYears([]);
      setCrimeByDepartment([]);
      setCrimeByMonths([]);
      setCrimeByMunicipalities([]);
    }
  }, [selectedFilter, location.pathname]);

  // 🔹 Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  // 🔹 Effect: fetch months when year is selected
  useEffect(() => {
    if (selectedFilter.year && location.pathname === "/crime") {
      fetchMonths(selectedFilter);
    }
  }, [
    selectedFilter.crime_type,
    selectedFilter.year,
    selectedFilter.variable,
    location.pathname,
  ]);

  return (
    <CrimeContext.Provider
      value={{
        crimeByYears,
        crimeByDepartment,
        crimeByMonths,
        crimeByMunicipalities,
        loading,
        error,
        fetchMonths,
        SetMuniciCode,
        setLoading,
        selectedFilter,
        setSelectedFilter,
        isYearView,
        setIsYearView,
        isDepartmentView,
        setIsDepartmentView,
      }}
    >
      {children}
    </CrimeContext.Provider>
  );
};

export { CrimeContext, CrimeProvider };
