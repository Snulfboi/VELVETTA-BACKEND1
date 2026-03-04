import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { apiFetch, parseWithLogging } from "@/lib/api";

type TransactionFilters = {
  status?: "PENDING" | "PAID" | "FAILED";
  paymentMethod?: "QRIS" | "VA";
  search?: string;
};

export function useTransactions(filters?: TransactionFilters) {
  return useQuery({
    queryKey: [api.transactions.list.path, filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.status) params.append("status", filters.status);
      if (filters?.paymentMethod) params.append("paymentMethod", filters.paymentMethod);
      if (filters?.search) params.append("search", filters.search);
      
      const queryString = params.toString();
      const url = `${api.transactions.list.path}${queryString ? `?${queryString}` : ''}`;
      
      const res = await apiFetch(url);
      if (!res.ok) throw new Error("Failed to fetch transactions");
      
      const data = await res.json();
      return parseWithLogging(api.transactions.list.responses[200], data, "transactions.list");
    },
  });
}

export function useUpdateTransactionStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "PENDING" | "PAID" | "FAILED" }) => {
      const url = buildUrl(api.transactions.updateStatus.path, { id });
      const validated = api.transactions.updateStatus.input.parse({ status });
      
      const res = await apiFetch(url, {
        method: api.transactions.updateStatus.method,
        body: JSON.stringify(validated),
      });
      
      if (!res.ok) throw new Error("Failed to update status");
      const data = await res.json();
      return parseWithLogging(api.transactions.updateStatus.responses[200], data, "transactions.updateStatus");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.transactions.list.path] });
    },
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const url = buildUrl(api.transactions.delete.path, { id });
      
      const res = await apiFetch(url, {
        method: api.transactions.delete.method,
      });
      
      if (!res.ok) throw new Error("Failed to delete transaction");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.transactions.list.path] });
    },
  });
}
