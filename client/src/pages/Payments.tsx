import { useState } from "react";
import { useCreatePayment } from "@/hooks/use-payments";
import { useClients } from "@/hooks/use-clients";
import { useSettings } from "@/hooks/use-settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { insertPaymentSchema } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, DollarSign, Calendar, CreditCard, Search } from "lucide-react";

// Helper to make amount string -> number for display but keep string for API if needed
const formSchema = insertPaymentSchema.extend({
  amount: z.string().min(1, "Monto requerido"),
  clientId: z.coerce.number().min(1, "Cliente requerido"),
});

export default function Payments() {
  const [selectedClient, setSelectedClient] = useState<string>("");
  const { data: clients } = useClients();
  const { data: settings } = useSettings();
  const createPayment = useCreatePayment();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      type: "Abono",
      method: "Efectivo",
      note: "",
      amount: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      await createPayment.mutateAsync(data);
      form.reset({
        date: new Date().toISOString().split('T')[0],
        type: "Abono",
        method: "Efectivo",
        note: "",
        amount: "",
      });
      setSelectedClient("");
    } catch (error) {
      console.error(error);
    }
  };

  // Find selected client info for display
  const clientInfo = clients?.find(c => c.id === Number(selectedClient));
  const currency = settings?.currency || "COP";
  const formatMoney = (val: string) => 
    new Intl.NumberFormat('es-CO', { style: 'currency', currency }).format(Number(val));

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">Registrar Pagos</h1>
        <p className="text-muted-foreground mt-1">Ingresa los abonos o pagos totales de tus clientes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <CardTitle>Detalles del Pago</CardTitle>
              <CardDescription>Completa la información para registrar la transacción.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="clientId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cliente</FormLabel>
                        <Select 
                          onValueChange={(val) => {
                            field.onChange(val);
                            setSelectedClient(val);
                          }} 
                          value={field.value?.toString()}
                        >
                          <FormControl>
                            <SelectTrigger className="h-12">
                              <SelectValue placeholder="Seleccionar cliente..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <div className="p-2">
                              <div className="relative">
                                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="Filtrar..." className="pl-8 h-9" />
                              </div>
                            </div>
                            {clients?.map((client) => (
                              <SelectItem key={client.id} value={client.id.toString()}>
                                {client.name} - {formatMoney(client.totalDebt)} deuda
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="amount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Monto a Pagar</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input 
                                type="number" 
                                className="pl-9 h-12 text-lg font-medium" 
                                placeholder="0.00" 
                                {...field} 
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Fecha del Pago</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input type="date" className="pl-9 h-12" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tipo</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Tipo de pago" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Abono">Abono Parcial</SelectItem>
                              <SelectItem value="Liquidacion">Cancelación Total</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="method"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Método</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Método de pago" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Efectivo">Efectivo</SelectItem>
                              <SelectItem value="Transferencia">Transferencia Bancaria</SelectItem>
                              <SelectItem value="Nequi">Nequi / Daviplata</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="note"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notas Adicionales (Opcional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Ej: Pago adelantado..." {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" size="lg" className="w-full font-semibold shadow-lg shadow-primary/20" disabled={createPayment.isPending}>
                    {createPayment.isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <CreditCard className="mr-2 h-5 w-5" />}
                    Registrar Pago
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          {clientInfo ? (
            <Card className="bg-primary/5 border-primary/20 sticky top-8">
              <CardHeader>
                <CardTitle className="text-primary">Resumen del Cliente</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Nombre</p>
                  <p className="font-semibold text-lg">{clientInfo.name}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Deuda Total</p>
                    <p className="font-bold text-xl text-red-600 dark:text-red-400">{formatMoney(clientInfo.totalDebt)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Pagado</p>
                    <p className="font-bold text-xl text-green-600 dark:text-green-400">{formatMoney(clientInfo.totalPaid)}</p>
                  </div>
                </div>
                <div className="pt-4 border-t border-primary/10">
                  <p className="text-sm font-medium mb-2">Estado</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    clientInfo.status === 'atrasado' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {clientInfo.status === 'atrasado' ? 'En Mora' : 'Al Día'}
                  </span>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center border-2 border-dashed border-border rounded-xl bg-muted/20">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-lg text-foreground">Selecciona un Cliente</h3>
              <p className="text-muted-foreground text-sm mt-2">
                Selecciona un cliente del formulario para ver su estado de cuenta actual y calcular el saldo restante.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
