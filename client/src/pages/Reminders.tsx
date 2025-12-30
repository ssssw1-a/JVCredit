import { useState } from "react";
import { useReminders, useCreateReminder, useDeleteReminder } from "@/hooks/use-reminders";
import { useClients } from "@/hooks/use-clients";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { Textarea } from "@/components/ui/textarea";
import { Bell, Plus, Calendar, Trash2, CheckCircle2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertReminderSchema } from "@shared/schema";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function Reminders() {
  const { data: reminders, isLoading } = useReminders();
  const { data: clients } = useClients();
  const createReminder = useCreateReminder();
  const deleteReminder = useDeleteReminder();
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(insertReminderSchema),
    defaultValues: {
      clientId: 0,
      date: new Date().toISOString().split('T')[0],
      type: "Pago Mensual",
      message: "",
    },
  });

  const onSubmit = async (data: any) => {
    await createReminder.mutateAsync(data);
    setIsOpen(false);
    form.reset();
  };

  const handleDelete = async (id: number) => {
    if (confirm("¿Eliminar recordatorio?")) {
      await deleteReminder.mutateAsync(id);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Recordatorios</h1>
          <p className="text-muted-foreground mt-1">Programa alertas de cobro para tus clientes.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="shadow-lg shadow-primary/25">
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Recordatorio
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Crear Recordatorio</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="clientId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cliente</FormLabel>
                      <Select 
                        onValueChange={(val) => field.onChange(parseInt(val))}
                        defaultValue={field.value ? field.value.toString() : undefined}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar cliente" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {clients?.map((client) => (
                            <SelectItem key={client.id} value={client.id.toString()}>
                              {client.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fecha</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Tipo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Pago Mensual">Pago Mensual</SelectItem>
                          <SelectItem value="Cobro Jurídico">Cobro Jurídico</SelectItem>
                          <SelectItem value="Vencimiento">Vencimiento Próximo</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mensaje (Opcional)</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Mensaje personalizado..." {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={createReminder.isPending}>
                  Crear Recordatorio
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          <p className="col-span-3 text-center py-10 text-muted-foreground">Cargando recordatorios...</p>
        ) : reminders?.length === 0 ? (
          <div className="col-span-3 flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-border rounded-xl bg-muted/10">
            <Bell className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-medium">No hay recordatorios pendientes</h3>
            <p className="text-muted-foreground">Crea uno nuevo para comenzar el seguimiento.</p>
          </div>
        ) : (
          reminders?.map((reminder) => {
            const client = clients?.find(c => c.id === reminder.clientId);
            return (
              <Card key={reminder.id} className="group hover:shadow-md transition-shadow border-l-4 border-l-primary">
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <div className="bg-primary/10 text-primary px-2 py-1 rounded text-xs font-semibold">
                      {reminder.type}
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 text-muted-foreground hover:text-red-600"
                      onClick={() => handleDelete(reminder.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <h3 className="font-bold text-lg mb-1">{client?.name || "Cliente Desconocido"}</h3>
                  <div className="flex items-center text-sm text-muted-foreground mb-3">
                    <Calendar className="w-4 h-4 mr-1.5" />
                    {format(new Date(reminder.date), "dd 'de' MMMM, yyyy", { locale: es })}
                  </div>
                  {reminder.message && (
                    <p className="text-sm bg-muted/50 p-2 rounded italic text-muted-foreground mb-3">
                      "{reminder.message}"
                    </p>
                  )}
                  <div className="flex items-center justify-between pt-2 border-t border-border/50">
                    <span className={`text-xs flex items-center ${reminder.isSent ? 'text-green-600' : 'text-orange-500'}`}>
                      {reminder.isSent ? (
                        <><CheckCircle2 className="w-3 h-3 mr-1" /> Enviado</>
                      ) : (
                        <><Bell className="w-3 h-3 mr-1" /> Pendiente</>
                      )}
                    </span>
                    <Button variant="outline" size="sm" className="h-7 text-xs">
                      Marcar Enviado
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
