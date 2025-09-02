import React, { useState, useCallback, useRef } from 'react';

interface AsyncOperationState<T> {
  loading: boolean;
  error: Error | null;
  data: T | null;
}

type AsyncFunction<T, Args extends any[]> = (...args: Args) => Promise<T>;

export function useAsyncOperation<T, Args extends any[]>(
  operation: AsyncFunction<T, Args>,
  options: { timeout?: number } = {}
): AsyncOperationState<T> & { run: (...args: Args) => Promise<T | null>; reset: () => void } {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);
  const [data, setData] = useState<T | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const reset = useCallback(() => {
    // Cancel any ongoing operation
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    setLoading(false);
    setError(null);
    setData(null);
  }, []);

  const run = useCallback(async (...args: Args): Promise<T | null> => {
    console.log('useAsyncOperation: Starting operation');
    
    // Cancel any previous operation
    reset();
    
    // Create new abort controller for this operation
    abortControllerRef.current = new AbortController();
    const currentController = abortControllerRef.current;
    
    setLoading(true);
    setError(null);
    setData(null);
    
    try {
      // Set up timeout (default 30 seconds)
      const timeoutMs = options.timeout || 30000;
      timeoutRef.current = setTimeout(() => {
        if (currentController && !currentController.signal.aborted) {
          currentController.abort();
          setError(new Error('Operation timed out. Please try again.'));
          setLoading(false);
        }
      }, timeoutMs);

      // Run the operation
      const result = await Promise.race([
        operation(...args),
        new Promise<never>((_, reject) => {
          currentController.signal.addEventListener('abort', () => {
            reject(new Error('Operation was cancelled'));
          });
        })
      ]);

      // Clear timeout on success
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      console.log('useAsyncOperation: Operation completed successfully');
      setData(result);
      return result;
    } catch (err) {
      console.log('useAsyncOperation: Operation failed', err);
      
      // Don't set error if operation was aborted (component unmounted or reset)
      if (!currentController.signal.aborted) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
      }
      return null;
    } finally {
      // Always clean up
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      
      // Only set loading false if this is still the current operation
      if (currentController === abortControllerRef.current) {
        console.log('useAsyncOperation: Setting loading to false');
        setLoading(false);
      }
    }
  }, [operation, options.timeout, reset]);

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      reset();
    };
  }, [reset]);

  return { loading, error, data, run, reset };
}