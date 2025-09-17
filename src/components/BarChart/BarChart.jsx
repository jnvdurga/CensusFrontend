import React, {
  useRef,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useContext,
} from "react";
import { startTransition } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { DefaultLabel } from "../../utils/labelUtils";
import "./ReusableStackedBarChart.css";
import { downloadChartAsPDF } from "../../utils/DownloadPdf";
import { CrimeContext } from "../../contexts/CrimeContex";
// Transform functions
export const transformBreakdownData = (rawData, labelKey, allKeys = []) =>
  rawData?.map((entry) => {
    const row = entry.month ? { month: entry.month } : { year: entry.year };
    entry.breakdown.forEach((item) => {
      row[item[labelKey]] = item.total;
    });
    allKeys.forEach((key) => {
      if (row[key] == null) row[key] = 0;
    });
    return row;
  });

export const transformDataforDepartment = (data, labelKey) =>
  data?.map((entry) => {
    const obj = { department: entry.department };
    entry.breakdown.forEach((item) => (obj[item[labelKey]] = item.total));
    return obj;
  });

// Tooltip component
const CustomTooltip = React.memo(
  ({ active, payload, memoizedKeys, memoizedColors }) => {
    if (!active || !payload || !payload.length) return null;
    const rowData = payload[0].payload;

    return (
      <div
        style={{
          backgroundColor: "#fff",
          border: "1px solid #ccc",
          padding: 10,
          borderRadius: 4,
          minWidth: 200,
        }}
      >
        <p>
          <strong>{rowData.department || rowData.year || rowData.month}</strong>
        </p>
        {memoizedKeys.map((key, i) => (
          <p key={key} style={{ color: memoizedColors[i] || "#8884d8" }}>
            {key}: {rowData[key] || 0}
          </p>
        ))}
      </div>
    );
  }
);

const ReusableStackedBarChart = ({
  data,
  keys,
  heading,
  colors,
  xKey,
  yKey = null,
  layout = "horizontal",
  height = 400,
  barSize = 40,
  scrollable = false,
  xAxisProps = {},
  btn,
  isYearView,
  setIsYearView,
  
}) => {
  const chartContainerRef = useRef();
  const clickTimeoutRef = useRef(null);
  const [showBtn, setShowBtn] = useState(false);
  const [isScrollable, setIsScrollable] = useState(false);
  const { setSelectedFilter } = useContext(CrimeContext);

  const transformedData = useMemo(() => {
    if (!data || !keys) return [];
    return data.map((item, index) => ({ ...item, index }));
  }, [data, keys]);

  const memoizedKeys = useMemo(() => keys || [], [keys]);
  const memoizedColors = useMemo(() => colors || [], [colors]);

  // Scroll detection (no throttle needed)
  useEffect(() => {
    const checkScrollable = () => {
      if (chartContainerRef.current) {
        setIsScrollable(
          chartContainerRef.current.scrollWidth >
            chartContainerRef.current.clientWidth
        );
      }
    };
    checkScrollable();
    const resizeObserver = new ResizeObserver(checkScrollable);
    if (chartContainerRef.current)
      resizeObserver.observe(chartContainerRef.current);
    return () => resizeObserver.disconnect();
  }, [transformedData]);

  const handleClick = useCallback(
    (data) => {
      if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
      requestAnimationFrame(() => {
        setShowBtn(true);

        // Only call if provided
        if (typeof setIsYearView === "function") {
          startTransition(() => setIsYearView(false));
        }

        if (setSelectedFilter) {
          setSelectedFilter((prev) => ({
            ...prev,
            year: data.year, // ✅ Correct way to get year
          }));
        }
      });
    },
    [setIsYearView, setSelectedFilter]
  );

  if (!transformedData.length)
    return (
      <div
        style={{
          width: "100%",
          height,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          border: "1px solid #e0e0e0",
          borderRadius: 4,
        }}
      >
        <div>Loading chart data...</div>
      </div>
    );

  return (
    <>
      <div
        style={{
          marginBottom: 0,
          display: "flex",
          justifyContent: "space-around",
          alignItems: "center",
        }}
      >
        {showBtn && (
          <button
            style={{
              padding: "10px 16px",
              backgroundColor: "#236bb5",
              color: "#fff",
              border: "none",
              borderRadius: 4,
              cursor: "pointer",
              fontSize: 14,
            }}
            onClick={() => {
              setShowBtn(false);
              if (typeof setIsYearView === "function") {
                setIsYearView(true);
              }
            }}
          >
            {btn || "Back"}
          </button>
        )}
        <h3>{heading}</h3>
        <button
          className="download-btn"
          onClick={() => downloadChartAsPDF(chartContainerRef, heading)}
        >
          📥 Download PDF
        </button>
      </div>

      <div
        ref={chartContainerRef}
        style={{
          width: "100%",
          height,
          overflowX: isScrollable ? "auto" : "hidden",
          overflowY: scrollable && layout === "vertical" ? "scroll" : "visible",
          position: "relative",
          border: "1px solid #e0e0e0",
          borderRadius: 4,
          padding: 10,
        }}
      >
        <ResponsiveContainer
          height={
            scrollable && layout === "vertical"
              ? transformedData.length * barSize * 1.2
              : "100%"
          }
          width={isScrollable ? transformedData.length * barSize * 1.5 : "100%"}
        >
          <BarChart
            data={transformedData}
            layout={layout}
            margin={{ top: 20, right: 30, left: 20, bottom: 40 }}
            barGap={3}
          >
            <CartesianGrid strokeDasharray="3 3" />
            {layout === "horizontal" ? (
              <>
                <XAxis
                  dataKey={xKey}
                  tick={{ fontSize: 16 }}
                  interval={0}
                  angle={isScrollable ? -45 : 0}
                  textAnchor={isScrollable ? "end" : "middle"}
                  height={isScrollable ? 80 : 20}
                />
                <YAxis domain={[0, "dataMax + 10"]} tick={{ fontSize: 16 }} />
              </>
            ) : (
              <>
                <YAxis
                  type="category"
                  dataKey={yKey}
                  barSize={barSize}
                  tick={{ fontSize: 14 }}
                  width={80}
                />
                <XAxis
                  type="number"
                  domain={[0, "dataMax + 10"]}
                  tick={{ fontSize: 16 }}
                  {...xAxisProps}
                />
              </>
            )}

            <Tooltip
              content={
                <CustomTooltip
                  memoizedKeys={memoizedKeys}
                  memoizedColors={memoizedColors}
                />
              }
            />
            <Legend />

            {memoizedKeys.map((key, i) => (
              <Bar
                key={key}
                dataKey={key}
                stackId="a"
                fill={memoizedColors[i] || "#8884d8"}
                onClick={(barData) => handleClick(barData)}
              >
                {/* <LabelList
                  dataKey={key}
                  content={(props) =>
                    labelConfig ? labelConfig({ ...props }) : DefaultLabel({ ...props })
                  }
                  fill={memoizedColors[i] || "#8884d8"}
                /> */}
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
};

export default React.memo(ReusableStackedBarChart);
