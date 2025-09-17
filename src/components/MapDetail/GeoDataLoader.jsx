import { useState, useEffect } from "react";

// Global cache (in-memory)
const geoCache = new Map();

export function useGeoDataLoader(url) {
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) return;

    // ✅ If cached, return immediately
    if (geoCache.has(url)) {
      setFeatures(geoCache.get(url));
      setLoading(false);
      return;
    }

    // Otherwise fetch
    setLoading(true);
    fetch(url)
      .then((res) => res.json())
      .then((geojson) => {
        const feats = geojson.features || [];
        geoCache.set(url, feats); // ✅ cache it
        setFeatures(feats);
        setLoading(false);
      })
      .catch((err) => {
        console.error("GeoJSON fetch error:", err);
        setError(err);
        setLoading(false);
      });
  }, [url]);

  return { features, loading, error };
}
