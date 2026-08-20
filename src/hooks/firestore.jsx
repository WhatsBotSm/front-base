import useFirestoreQuery from "./useFirestoreQuery.jsx";

const useFirestore = (config = {}) => {
  const result = useFirestoreQuery(config || {});

  return {
    rows: result.rows,
    rowsMap: result.rowsMap,
    isLoading: result.isLoading,
    fetchRows: result.fetchRows,
    reload: result.reload,
    loadMore: result.loadMore,
    lastVisible: result.lastVisible,
    hasMore: result.hasMore,
    error: result.error,
  };
};

export default useFirestore;
