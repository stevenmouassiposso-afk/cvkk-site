import { queryOptions } from "@tanstack/react-query";
import { getPublications, getEditorial } from "./publications.functions";
export const publicationsQuery = queryOptions({
  queryKey: ["publications"],
  queryFn: () => getPublications(),
});
export const editorialQuery = queryOptions({
  queryKey: ["editorial"],
  queryFn: () => getEditorial(),
});
