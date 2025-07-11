import { useState, useCallback, useEffect } from "react";
import { apiGetAllProducts, apiGetAllServices } from "../services/api";
import { mapDataToView } from "../utils/mappers";

const PAGE_SIZE = 10;

export const useShopData = (
  activeFilter,
  sortOption,
  searchQuery,
  location
) => {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefiltering, setIsRefiltering] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(
    async (currentPage, isRefresh = false) => {
      if (isLoadingMore && !isRefresh) return;

      if (isRefresh) setIsRefreshing(true);
      else if (currentPage === 0) setIsLoading(true);
      else setIsLoadingMore(true);

      if (currentPage === 0 && !isRefresh && items.length > 0) {
        setIsRefiltering(true);
      }

      setError(null);

      let sortByField = sortOption.split("_")[0];
      const direction = sortOption.split("_")[1];
      if (sortByField === "price" && activeFilter === "Services") {
        sortByField = "basePrice";
      }

      const params = { page: currentPage, size: PAGE_SIZE };
      if (sortByField !== "distance") {
        params.sortBy = sortByField;
        params.direction = direction;
      }
      if (location) {
        params.userLat = location.coords.latitude;
        params.userLon = location.coords.longitude;
      }
      if (searchQuery) params.name = searchQuery;

      try {
        let productsResponse = { content: [], last: true };
        let servicesResponse = { content: [], last: true };

        if (activeFilter === "All" || activeFilter === "Products") {
          const productParams = { ...params };
          if (productParams.sortBy === "basePrice")
            productParams.sortBy = "price";
          productsResponse = await apiGetAllProducts(productParams);
        }
        if (activeFilter === "All" || activeFilter === "Services") {
          const serviceParams = { ...params };
          if (serviceParams.sortBy === "price")
            serviceParams.sortBy = "basePrice";
          servicesResponse = await apiGetAllServices(serviceParams);
        }

        const newProducts = (productsResponse.content || []).map(mapDataToView);
        const newServices = (servicesResponse.content || []).map(mapDataToView);

        const combinedNewItems = Array.from(
          new Map(
            [...newProducts, ...newServices].map((item) => [item.id, item])
          ).values()
        );

        const newHasMore = combinedNewItems.length >= PAGE_SIZE;
        setHasMore(newHasMore);

        setItems((prevItems) =>
          currentPage === 0
            ? combinedNewItems
            : [...prevItems, ...combinedNewItems]
        );
        setPage(currentPage);
      } catch (e) {
        setError(e.message || "Failed to fetch data. Please try again.");
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
        setIsRefreshing(false);
        setIsRefiltering(false);
      }
    },
    [
      activeFilter,
      sortOption,
      location,
      searchQuery,
      isLoadingMore,
      items.length,
    ]
  );

  useEffect(() => {
    setItems([]);
    setPage(0);
    setHasMore(true);
    fetchData(0);
  }, [activeFilter, sortOption, searchQuery]);

  const handleRefresh = useCallback(() => {
    setPage(0);
    setHasMore(true);
    fetchData(0, true);
  }, [fetchData]);

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore) {
      fetchData(page + 1);
    }
  };

  return {
    items,
    isLoading,
    isRefreshing,
    isRefiltering,
    isLoadingMore,
    hasMore,
    error,
    handleRefresh,
    handleLoadMore,
  };
};
