// src/utils/labelUtils.js
import React from "react";

// Default label (current logic)
export const DefaultLabel = ({ x, y, width, height, value }) => {
  if (value == null) return null;

  const MIN_HEIGHT = 25;
  const displayHeight = Math.max(height, MIN_HEIGHT);
  const offsetY = height < MIN_HEIGHT ? y - (MIN_HEIGHT - height) : y;
  const isTall = displayHeight > 28;

  return (
    <text
      x={x + width / 2}
      y={isTall ? offsetY + displayHeight / 2 : offsetY + 16 }
      textAnchor="middle"
      dominantBaseline="top"
      fontSize={12}
      fontWeight="600"
      fill={isTall ? "#fff" : "#333"}
    >
      {value.toLocaleString()}
    </text>
  );
};

// Compact label (always above the bar, smaller font)
export const CompactLabel = ({ x, y, width, height, value }) => {
  if (value == null) return null;

  const MIN_HEIGHT = 25;
  const displayHeight = Math.max(height, MIN_HEIGHT);
  const offsetY = height < MIN_HEIGHT ? y - (MIN_HEIGHT - height) : y;
  const isTall = displayHeight > 28;

  return (
    <text
      x={x + width /2}
      y={isTall ? offsetY + displayHeight / 2 : offsetY -40}
      textAnchor="middle"
      dominantBaseline="bottom"
      fontSize={12}
      fontWeight="600"
      gap="5"
    
      fill={isTall ? "#fff" : "#333"}
    >
      {value.toLocaleString()}
    </text>
  );
};

// Percentage label (for proportions)
export const PercentageLabel = ({ x, y, width, height, value, total }) => {
  if (!total || value == null) return null;

  const percentage = ((value / total) * 100).toFixed(1) + "%";

  return (
    <text
      x={x + width / 2}
      y={y + height / 2}
      textAnchor="middle"
      dominantBaseline="middle"
      fontSize={11}
      fontWeight="600"
      fill="#fff"
    >
      {percentage}
    </text>
  );
};
