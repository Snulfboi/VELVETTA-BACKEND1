import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { parseWithLogging } from "@/lib/api";

export function useCreateOrder() {
  return useMutation({
    mutationFn: async (input: typeof api.orders.create.input._type) => {
      const validated = api.orders.create.input.parse(input);
      const res = await fetch(api.orders.create.path, {
        method: api.orders.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      
      if (!res.ok) throw new Error("Failed to create order");
      const data = await res.json();
      return parseWithLogging(api.orders.create.responses[201], data, "orders.create");
    }
  });
}
