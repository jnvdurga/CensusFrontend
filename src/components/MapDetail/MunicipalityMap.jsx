import React, { useEffect, useMemo, useState, useContext } from "react";
import { MapContainer, TileLayer, GeoJSON, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useViewMode } from "../../contexts/ViewMode";
import { MunicipalityContext } from "../../contexts/MunicipalityContext";
import { PrimaryIndicatorContext } from "../../contexts/PrimaryIndicatorContext";
import { useDispatch, useSelector } from "react-redux";
import { fetchMuncipalityCrime } from "../../store/Slices/municipalitySlice";
import { setDepartmentCode } from "../../store/Slices/globalSlice";

// 🔹 Normalize municipality codes
const normalizeCode = (code) => {
  if (!code) return "";
  return parseInt(code.toString().trim(), 10);
};

// 🔹 Heatmap colors
const getCrimeColor = (count) => {
  if (count == null) return "#FFFFFF";
  if (count > 1000) return "#FF0000";
  if (count > 500) return "#FF7F00";
  if (count > 50) return "#FFB84D";
  if (count > 10) return "#FFFF99";
  return "#FFFFFF";
};

const getIndicatorColor = (count) => {
  if (count == null) return "#FFFFFF";
  if (count > 200000) return "#084081";
  if (count > 100000) return "#0868AC";
  if (count > 50000) return "#2B8CBE";
  if (count > 20000) return "#4EB3D3";
  if (count > 10000) return "#7BCCC4";
  return "#BAE4BC";
};

const getPrimaryColor = (value) => {
  if (value === null) return "#FFFFFF";
  if (value > 150) return "#67001f";
  if (value > 80) return "#b2182b";
  if (value > 50) return "#d6604d";
  if (value > 10) return "#f4a582";
  return "#fddbc7";
};

// 🔸 Legend Component
const Legend = ({ type }) => {
  const map = useMap();
  useEffect(() => {
    const legend = L.control({ position: "bottomright" });
    legend.onAdd = () => {
      const div = L.DomUtil.create("div", "info legend");
      let ranges = [];

      if (type === "indicator") {
        ranges = [
          { color: "#084081", label: "> 200,000" },
          { color: "#0868AC", label: "100,000 - 200,000" },
          { color: "#2B8CBE", label: "50,000 - 100,000" },
          { color: "#4EB3D3", label: "20,000 - 50,000" },
          { color: "#7BCCC4", label: "10,000 - 20,000" },
          { color: "#BAE4BC", label: "0 - 10,000" },
        ];
      } else if (type === "primary") {
        ranges = [
          { color: "#67001f", label: "> 150" },
          { color: "#b2182b", label: "80 - 150" },
          { color: "#d6604d", label: "50 - 80" },
          { color: "#f4a582", label: "10 - 50" },
          { color: "#fddbc7", label: "0 - 10" },
        ];
      } else if (type === "crime") {
        ranges = [
          { color: "#FF0000", label: "> 1,000" },
          { color: "#FF7F00", label: "500 - 1,000" },
          { color: "#FFB84D", label: "50 - 500" },
          { color: "#FFFF99", label: "10 - 50" },
          { color: "#FFFFFF", label: "0 - 10" },
        ];
      }

      div.style.background = "white";
      div.style.padding = "10px";
      div.style.borderRadius = "5px";
      div.style.fontSize = "14px";
      div.style.boxShadow = "0 0 6px rgba(0,0,0,0.3)";
      ranges.forEach((r) => {
        div.innerHTML += `<div><i style="background:${r.color};width:18px;height:18px;display:inline-block;margin-right:8px;border:1px solid #000;"></i>${r.label}</div>`;
      });
      return div;
    };

    legend.addTo(map);
    return () => map.removeControl(legend);
  }, [map, type]);
  return null;
};

// 🔸 Auto-fit map to features
function MapRecenter({ features }) {
  const map = useMap();
  useEffect(() => {
    if (features?.length > 0) {
      const bounds = L.geoJSON(features).getBounds();
      map.fitBounds(bounds, { padding: [20, 20] });
    }
  }, [features, map]);
  return null;
}

function MunicipalityMap({ departmentCode, onSelect, onBack }) {
  const dispatch = useDispatch();
  const { viewMode } = useViewMode();
  const { selectedMunicipalities } = useContext(MunicipalityContext);

  // Redux: Fundamental and Primary indicators
  const { primaryIndicator } = useSelector((state) => state.primeryIndicator);
  const { fundamentalIndicator, loading: fundamentalLoading, error: fundamentalError } =
    useSelector((state) => state.fundamentlIndicator);

  // Redux: Municipality Crime Data
  const {
    data: municipalityCrimeData,
    loading: crimeLoading,
    error: crimeError,
  } = useSelector((state) => state.municipality);

  // Local State
    const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 🔸 Fetch municipality boundaries
  useEffect(() => {
    if (!departmentCode) return;
    setLoading(true);
    setError(null);

    fetch(`https://cencusbackend.onrender.com/api/municipalities/${departmentCode}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.features)) {
          setFeatures(data.features);
        } else {
          console.warn("No municipality features returned.");
          setFeatures([]);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Failed to load municipalities");
        setLoading(false);
      });
  }, [departmentCode]);

  // 🔸 Fetch municipality crime data from Redux when department changes
  useEffect(() => {
    if (departmentCode) {
      dispatch(fetchMuncipalityCrime({ variable: "gender" }));
    }
  }, [departmentCode, dispatch]);

  // 🔸 Get Municipality Name
  const getMunicipalityName = (featureCode) => {
    if (!selectedMunicipalities || selectedMunicipalities.length === 0)
      return "Unknown";

    const departmentObj = selectedMunicipalities[0];
    if (!departmentObj?.municipalities) return "Unknown";

    const municipality = departmentObj.municipalities.find(
      (m) => normalizeCode(m.code) === normalizeCode(featureCode)
    );

    return municipality ? municipality.name : "Unknown";
  };

  // 🔸 Value map for coloring
  const valueMap = useMemo(() => {
    const map = new Map();
    let data;

    switch (viewMode) {
      case "crime":
        data = municipalityCrimeData;
        break;
      case "indicator":
        data = fundamentalIndicator;
        break;
      case "primary":
        data = primaryIndicator;
        break;
      default:
        data = [];
    }

    if (Array.isArray(data)) {
      data.forEach((entry) => {
        const code = normalizeCode(
          entry.muncipality_code ??
          entry.code ??
          entry.MPIO_CCDGO ??
          entry.municipality_code
        );
        if (code) {
          map.set(code, entry.total ?? entry.value ?? 0);
        }
      });
    }
    return map;
  }, [viewMode, municipalityCrimeData, fundamentalIndicator, primaryIndicator]);

  // 🔸 Feature styling
  const style = (feature) => {
    const code = normalizeCode(feature.properties.MPIO_CCDGO);
    const value = valueMap.get(code);

    const fillColor =
      viewMode === "crime"
        ? getCrimeColor(value)
        : viewMode === "indicator"
        ? getIndicatorColor(value)
        : getPrimaryColor(value);

    return {
      fillColor,
      weight: 1,
      color: "#000",
      fillOpacity: 0.7,
    };
  };

  const handleSelect = (feature) => {
    if (onSelect) onSelect(feature.properties.MPIO_CCDGO);
  };

  const handleBackToDepartment = () => {
    onBack();
    dispatch(setDepartmentCode(null));
  };

  // 🔸 UI states
  if (!departmentCode) return <p>Please select a department first.</p>;
  if (loading || fundamentalLoading || crimeLoading) return <p>Loading map data...</p>;
  if (error || fundamentalError || crimeError)
    return <p style={{ color: "red" }}>
      Error: {error || fundamentalError || crimeError}
    </p>;
  if (!features.length) return <p>No municipalities found.</p>;

  return (
    <div>
      <button onClick={handleBackToDepartment} style={{ marginBottom: "10px" }}>
        Back to Departments
      </button>

      <MapContainer
        style={{ height: "500px", width: "100%" }}
        zoom={16}
        center={[4.5, -74]}
        zoomControl={false}
        doubleClickZoom={false}
        scrollWheelZoom={false}
        dragging
        touchZoom={false}
        boxZoom={false}
        keyboard={false}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapRecenter features={features} />
        <Legend type={viewMode} />

        {features.map((feature, idx) => {
          const code = normalizeCode(feature.properties.MPIO_CDPMP);
          const codeForName = normalizeCode(feature.properties.MPIO_CDPMP);
          const total = valueMap.get(
            normalizeCode(feature.properties.MPIO_CCDGO)
          );

          return (
            <GeoJSON
              key={`${feature.properties.DPTO_CCDGO}-${code}-${idx}`}
              data={feature}
              style={() => style(feature)}
            >
              <Popup>
                <div style={{ minWidth: "200px" }}>
                  <strong>{getMunicipalityName(codeForName)}</strong>
                  <br />
                  {total != null ? (
                    <p>Total: {total.toLocaleString()}</p>
                  ) : (
                    <p>No data</p>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelect(feature);
                    }}
                    style={{ marginTop: "5px", padding: "6px 12px" }}
                  >
                    Select Municipality
                  </button>
                </div>
              </Popup>
            </GeoJSON>
          );
        })}
      </MapContainer>
    </div>
  );
}

export default MunicipalityMap;
