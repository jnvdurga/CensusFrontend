import React, { useState, useMemo, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import "./Crimepage.scss";
import FundamentalDropdown from "../../components/FundamentalDropdown/FundamentalDropdown";
import ColombiaMap from "../../components/ColombiaMap/ColombiaMap";
import * as d3 from "d3";
import ReusableStackedBarChart, {
  transformBreakdownData,
  transformDataforDepartment,
} from "../../components/BarChart/BarChart";
import { fetchCrimeByYears, fetchCrimeByDepartment } from "../../store/Slices/CrimeSlice";
import { fetchCrimeByMonths } from "../../store/Slices/MonthCrimeSlice";

// Optimized LazyChart
const LazyChart = ({ children }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef();

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ minHeight: "400px" }}>
      {isVisible ? children : <div style={{ height: "400px", display: "flex", justifyContent: "center", alignItems: "center" }}>Loading chart...</div>}
    </div>
  );
};

function CrimePage() {
  const dispatch = useDispatch();
  const { crimeByYears, crimeByDepartment } = useSelector((state) => state.crime);
  const { data: crimeByMonths } = useSelector((state) => state.crimeByMonths);

  const [active, setActive] = useState("Fundamental");
  const [showContent, setShowContent] = useState("chart");

  // Per-chart year/month toggle state
  const [yearViewState, setYearViewState] = useState({
    gender: true,
    ageGroup: true,
    weapons: true,
  });

  // Fetch initial data
  useEffect(() => {
    dispatch(fetchCrimeByYears());
    dispatch(fetchCrimeByDepartment());
  }, [dispatch]);

  // Memoized chart data
  const GenderchartData = useMemo(
    () =>
      transformBreakdownData(crimeByYears?.gender, "gender", [
        "MASCULINO",
        "FEMENINO",
        "NO REPORTADO",
      ]),
    [crimeByYears.gender]
  );

  const GenderByMonthchartData = useMemo(
    () =>
      transformBreakdownData(crimeByMonths, "gender", [
        "MASCULINO",
        "FEMENINO",
        "NO REPORTADO",
      ]),
    [crimeByMonths]
  );

  const AgeGroupchartData = useMemo(
    () =>
      transformBreakdownData(crimeByYears?.age_group, "age_group", [
        "ADOLESCENTES",
        "ADULTOS",
        "MENORES",
        "NO REPORTADO",
      ]),
    [crimeByYears.age_group]
  );

  const WeaponsByYearData = useMemo(
    () =>
      transformBreakdownData(crimeByYears?.weapon_type, "weapons_types", [
        "blunt_object",
        "fire_arm",
        "no_weapon",
        "sharp_pointed_weapon",
      ]),
    [crimeByYears.weapon_type]
  );

  const GenderByDepartmentData = useMemo(
    () => transformDataforDepartment(crimeByDepartment?.gender, "gender"),
    [crimeByDepartment?.gender]
  );

  const AgeByDepartmentData = useMemo(
    () => transformDataforDepartment(crimeByDepartment?.age_group, "age_group"),
    [crimeByDepartment?.age_group]
  );

  const WeaponByDepartmentData = useMemo(
    () => transformDataforDepartment(crimeByDepartment?.weapon_type, "weapons_types"),
    [crimeByDepartment?.weapon_type]
  );

  // Utility to calculate max value for xAxis safely
  const getMaxDomain = (data, keys) => {
    if (!data || data.length === 0) return 0;
    return Math.max(
      ...data.map((d) => keys.reduce((sum, k) => sum + (d[k] ?? 0), 0))
    ) || 0;
  };

  return (
    <div>
      {/* Toggle & Map Button */}
      <div className="toggle-container">
        <div className="switch">
          <button
            className={active === "Fundamental" ? "toggle-btn active" : "toggle-btn"}
            onClick={() => setActive("Fundamental")}
          >
            Fundamental
          </button>
          <button
            className={active === "Primary" ? "toggle-btn active" : "toggle-btn"}
            onClick={() => setActive("Primary")}
          >
            Primary
          </button>
          <div className={`slider ${active === "Primary" ? "right" : "left"}`}></div>
        </div>
        <button
          className="data-on-map-btn"
          onClick={() => setShowContent(prev => (prev === "chart" ? "map" : "chart"))}
        >
          Data on {showContent === "chart" ? "Map" : "Chart"}
        </button>
      </div>

      {/* Filters */}
      <div className="filter-section">{active === "Fundamental" && <FundamentalDropdown />}</div>

      {/* Charts / Map */}
      <div className="chart-container">
        {showContent === "chart" ? (
          <div className="chart">
            <LazyChart>
              <ReusableStackedBarChart
                heading="Gender by year"
                colors={["#8884d8", "#82ca9d", "#ffc658"]}
                data={yearViewState.gender ? GenderchartData : GenderByMonthchartData}
                keys={["MASCULINO", "FEMENINO", "NO REPORTADO"]}
                xKey={yearViewState.gender ? "year" : "month"}
                layout="horizontal"
                variable="gender"
                btn="Back to Year"
                isYearView={yearViewState.gender}
                setIsYearView={(val) => setYearViewState(prev => ({ ...prev, gender: val }))}
                onBarClick={(year, variable) => {
                  dispatch(fetchCrimeByMonths({ year, variable }));
                }}
              />
            </LazyChart>

            <LazyChart>
              <ReusableStackedBarChart
                heading="Age Group by year"
                colors={["#8884d8", "#82ca9d", "#ffc658", "#FF0000"]}
                data={AgeGroupchartData}
                keys={["ADOLESCENTES", "ADULTOS", "MENORES", "NO REPORTADO"]}
                xKey="year"
                layout="horizontal"
                variable="age_group"
                btn="Back to Year"
                onBarClick={(year, variable) => {
                  dispatch(fetchCrimeByMonths({ year, variable }));
                }}
              />
            </LazyChart>

            <LazyChart>
              <ReusableStackedBarChart
                heading="Weapon type by year"
                colors={["#8884d8", "#82ca9d", "#ffc658", "#FF0000"]}
                data={WeaponsByYearData}
                keys={["blunt_object", "fire_arm", "no_weapon", "sharp_pointed_weapon"]}
                xKey="year"
                layout="horizontal"
                variable="weapons_types"
                btn="Back to Year"
                onBarClick={(year, variable) => {
                  dispatch(fetchCrimeByMonths({ year, variable }));
                }}
              />
            </LazyChart>

            {/* Department Charts */}
            <LazyChart>
              <ReusableStackedBarChart
                heading="Gender by Department"
                colors={["#8884d8", "#82ca9d", "#ffc658"]}
                data={GenderByDepartmentData}
                keys={["FEMENINO", "MASCULINO", "NO REPORTADO"]}
                yKey="department"
                layout="vertical"
                scrollable
                xAxisProps={{
                  type: "number",
                  scale: d3.scalePow().exponent(0.4),
                  domain: [0, getMaxDomain(GenderByDepartmentData, ["FEMENINO", "MASCULINO", "NO REPORTADO"]) + 100000],
                  tickFormatter: val => val.toLocaleString(),
                }}
                btn="Back to Department"
              />
            </LazyChart>

            <LazyChart>
              <ReusableStackedBarChart
                heading="Age Group by Department"
                colors={["#8884d8", "#82ca9d", "#ffc658", "#FF0000"]}
                data={AgeByDepartmentData}
                keys={["ADOLESCENTES", "ADULTOS", "MENORES", "NO REPORTADO"]}
                yKey="department"
                layout="vertical"
                scrollable
                xAxisProps={{
                  type: "number",
                  scale: d3.scalePow().exponent(0.4),
                  domain: [0, getMaxDomain(AgeByDepartmentData, ["ADOLESCENTES", "ADULTOS", "MENORES", "NO REPORTADO"]) + 100000],
                  tickFormatter: val => val.toLocaleString(),
                }}
                btn="Back to Department"
              />
            </LazyChart>

            <LazyChart>
              <ReusableStackedBarChart
                heading="Weapon type by Department"
                colors={["#8884d8", "#82ca9d", "#ffc658", "#FF0000"]}
                data={WeaponByDepartmentData}
                keys={["no_weapon", "sharp_pointed_weapon", "blunt_object", "fire_arm"]}
                yKey="department"
                layout="vertical"
                scrollable
                xAxisProps={{
                  type: "number",
                  scale: d3.scalePow().exponent(0.4),
                  domain: [0, getMaxDomain(WeaponByDepartmentData, ["blunt_object", "fire_arm", "no_weapon", "sharp_pointed_weapon"]) + 100000],
                  tickFormatter: val => val.toLocaleString(),
                }}
                btn="Back to Department"
              />
            </LazyChart>
          </div>
        ) : (
          <div className="map"><ColombiaMap /></div>
        )}
      </div>
    </div>
  );
}

export default CrimePage;
