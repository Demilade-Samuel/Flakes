import { useState, useCallback } from 'react';

interface AsyncOperationState<T> {
  loading: boolean;
  error: Error | null;
  data: T | null;
}

type AsyncFunction<T, Args extends any[]> = (...args: Args) => Promise<T>;

export function useAsyncOperation<T, Args extends any[]>(
  operation: AsyncFunction<T, Args>
): AsyncOperationState<T> & { run: (...args: Args) => Promise<T | null> } {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);
  const [data, setData] = useState<T | null>(null);

  const run = useCallback(async (...args: Args): Promise<T | null> => {
    setLoading(true);
    setError(null);
    setData(null); // Clear previous data on new run
    try {
      const result = await operation(...args);
      setData(result);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
      return null;
    } finally {
      setLoading(false);
    }
  }, [operation]);

  return { loading, error, data, run };
}