import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertPayment } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useCreatePayment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertPayment) => {
      const validated = api.payments.create.input.parse(data);
      const res = await fetch(api.payments.create.path, {
        method: api.payments.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      if (!res.ok) throw new Error("Failed to record payment");
      return api.payments.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      // Invalidate relevant queries to update balances
      queryClient.invalidateQueries({ queryKey: [api.clients.list.path] });
      // Would also ideally invalidate specific client detail if we knew the ID here easily without extra context
      toast({ title: "Pago Registrado", description: "El abono se ha guardado correctamente" });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });
}
