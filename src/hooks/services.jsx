import { useQuery, useMutation } from "@tanstack/react-query";

export const useApiClient = () => {
  const useQueryRequest = (queryKey, fetchFn, options = {}) => {
    return useQuery({
      queryKey,
      queryFn: async () => {
        try {
          const response = await fetchFn();
          return response.data ?? response;
        } catch (error) {
          const msg = error?.response?.data?.message || error?.message || "Error en la petición";
          throw new Error(msg);
        }
      },
      enabled: options.enabled ?? true,
      ...options,
    });
  };

  const useRequest = (mutationFn, options = {}) => {
    return useMutation({
      mutationFn: async (data) => {
        try {
          const response = await mutationFn(data);
          return response.data ?? response;
        } catch (error) {
          const msg = error?.response?.data?.message || error?.message || "Error en la petición";
          throw new Error(msg);
        }
      },
      onSuccess: (data, variables, context) => {
        options.onSuccess?.(data, variables, context);
      },
      onError: (error, variables, context) => {
        options.onError?.(error, variables, context);
      },
      retry: 1,
      ...options,
    });
  };

  return {
    useQueryRequest,
    useRequest,
  };
};
