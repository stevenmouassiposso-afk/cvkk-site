import { queryOptions } from "@tanstack/react-query";
import { getInstitutional } from "./institutional.functions";
export const institutionalQuery = queryOptions({
  queryKey: ["institutional"],
  queryFn: () => getInstitutional(),
});
