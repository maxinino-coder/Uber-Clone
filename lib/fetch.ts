import { useCallback, useEffect, useState } from "react";

const BASE_URL = process.env.EXPO_PUBLIC_BASE_URL ?? 'http://localhost:8081';

export const fetchAPI = async (url: string, options?: RequestInit) => {
  const fullUrl = url.startsWith('http') ? url : `${BASE_URL}${url}`;
  console.log('Fetching:', fullUrl);
  
  try {
    const response = await fetch(fullUrl, options);
    const text = await response.text();
    console.log('Raw response:', text.substring(0, 300));
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return JSON.parse(text);
  } catch (error) {
    console.error("Fetch error:", error);
    throw error;
  }
};

export const useFetch = <T>(url: string, options?: RequestInit) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAPI(url, options);
      setData(result.data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [url, options]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};