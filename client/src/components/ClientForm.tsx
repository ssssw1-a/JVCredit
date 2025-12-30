import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertClientSchema } from "@shared/schema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useCreateClient, useUpdateClient } from "@/hooks/use-clients";
import { DialogFooter } from "@/components/ui/dialog";

const formSchema = insertClientSchema.extend({
  // Add product fields for initial creation if needed, though simpler to keep separate
  initialProduct: z.object({
    name: z.string().min(1, "Nombre del producto requerido"),
    price: z.string().min(1, "Precio requerido"),
    saldo: z.string().min(1, "Saldo inicial requerido"),
  }).optional(),
});

type FormData = z.infer<typeof formSchema>;

interface ClientFormProps {
  client?: FormData & { id: number };
  onSuccess: () => void;
}

export function ClientForm({ client, onSuccess }: ClientFormProps) {
  const createMutation = useCreateClient();
  const updateMutation = useUpdateClient();
  const isEditing = !!client;

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: client || {
      name: "",
      phone: "",
      address: "",
      email: "",
      startDate: new Date().toISOString().split('T')[0],
      totalDebt: "0",
      totalPaid: "0",
      status: "pendiente",
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      if (isEditing && client) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { initialProduct, ...updateData } = data;
        await updateMutation.mutateAsync({ id: client.id, ...updateData });
      } else {
        await createMutation.mutateAsync(data);
      }
      onSuccess();
    } catch (error) {
      console.error(error);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre Completo</FormLabel>
                <FormControl>
                  <Input placeholder="Juan Pérez" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Teléfono</FormLabel>
                <FormControl>
                  <Input placeholder="300 123 4567" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Correo Electrónico</FormLabel>
              <FormControl>
                <Input placeholder="juan@ejemplo.com" {...field} value={field.value || ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Dirección</FormLabel>
              <FormControl>
                <Input placeholder="Calle 123 # 45-67" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="startDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Fecha de Inicio</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Only show initial product fields on creation */}
        {!isEditing && (
          <div className="p-4 bg-muted/50 rounded-lg border border-border/50 space-y-4 mt-2">
            <h4 className="font-semibold text-sm text-primary">Primer Producto / Deuda (Opcional)</h4>
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="initialProduct.name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Producto</FormLabel>
                    <FormControl>
                      <Input className="h-9" placeholder="Ej: Préstamo Personal" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="initialProduct.price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Valor Total</FormLabel>
                    <FormControl>
                      <Input className="h-9" type="number" placeholder="1000000" {...field} 
                        onChange={(e) => {
                          field.onChange(e);
                          form.setValue("initialProduct.saldo", e.target.value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        )}

        <DialogFooter className="pt-4">
          <Button type="submit" disabled={isPending} className="w-full md:w-auto">
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? "Actualizar Cliente" : "Registrar Cliente"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}
