import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/query-keys";
import { createStaff, listStaff } from "@/services/staff.service";

export function useStaff() {
  return useQuery({
    queryKey: QUERY_KEYS.staff,
    queryFn: ({ signal }) => listStaff(signal),
  });
}

export function useCreateStaff() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: createStaff,
    onSuccess: () => client.invalidateQueries({ queryKey: QUERY_KEYS.staff }),
  });
}
