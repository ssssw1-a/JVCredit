import { useClients } from "@/hooks/use-clients";
import { useSettings } from "@/hooks/use-settings";
import { StatCard } from "@/components/StatCard";
import { Users, DollarSign, AlertCircle, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export default function Dashboard() {
  const { data: clients, isLoading: loadingClients } = useClients();
  const { data: settings } = useSettings();

  const totalDebt = clients?.reduce((acc, client) => acc + Number(client.totalDebt), 0) || 0;
  const totalPaid = clients?.reduce((acc, client) => acc + Number(client.totalPaid), 0) || 0;
  const overdueClients = clients?.filter(c => c.status === 'atrasado').length || 0;
  const activeClients = clients?.length || 0;

  // Mock data for charts
  const data = [
    { name: 'Ene', recaudado: 4000, meta: 2400 },
    { name: 'Feb', recaudado: 3000, meta: 1398 },
    { name: 'Mar', recaudado: 2000, meta: 9800 },
    { name: 'Abr', recaudado: 2780, meta: 3908 },
    { name: 'May', recaudado: 1890, meta: 4800 },
    { name: 'Jun', recaudado: 2390, meta: 3800 },
  ];

  if (loadingClients) {
    return (
      <div className="p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-40 rounded-xl" />)}
        </div>
        <Skeleton className="h-[400px] rounded-xl" />
      </div>
    );
  }

  const currency = settings?.currency || "COP";
  const formatMoney = (val: number) => 
    new Intl.NumberFormat('es-CO', { style: 'currency', currency }).format(val);

  return (
    <motion.div 
      className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto"
      variants={container}
      initial="hidden"
      animate="show"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-foreground">
            Panel Principal
          </h1>
          <p className="text-muted-foreground mt-1">
            Bienvenido de nuevo. Aquí está el resumen de hoy.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm bg-background border px-3 py-1 rounded-full shadow-sm">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          Sistema Operativo
        </div>
      </div>

      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        variants={container}
      >
        <motion.div variants={item}>
          <StatCard
            title="Total por Cobrar"
            value={formatMoney(totalDebt)}
            icon={DollarSign}
            variant="primary"
            trend="+12.5%"
            trendUp={true}
          />
        </motion.div>
        <motion.div variants={item}>
          <StatCard
            title="Total Recaudado"
            value={formatMoney(totalPaid)}
            icon={TrendingUp}
            variant="default"
            trend="+5.2%"
            trendUp={true}
          />
        </motion.div>
        <motion.div variants={item}>
          <StatCard
            title="Clientes Activos"
            value={activeClients}
            icon={Users}
            variant="default"
            className="border-l-4 border-l-blue-500"
          />
        </motion.div>
        <motion.div variants={item}>
          <StatCard
            title="En Mora"
            value={overdueClients}
            icon={AlertCircle}
            variant="default"
            className="border-l-4 border-l-red-500"
            trend={overdueClients > 0 ? "Atención requerida" : "Todo al día"}
            trendUp={false}
          />
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div variants={item} className="lg:col-span-2">
          <div className="bg-card rounded-2xl shadow-sm border border-border/50 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-bold text-lg">Resumen de Recaudo</h3>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorRecaudado" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="recaudado" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorRecaudado)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>

        <motion.div variants={item} className="lg:col-span-1">
          <div className="bg-card rounded-2xl shadow-sm border border-border/50 p-6 h-full">
            <h3 className="font-display font-bold text-lg mb-6">Actividad Reciente</h3>
            <div className="space-y-6">
              {[1, 2, 3, 4].map((_, i) => (
                <div key={i} className="flex gap-4 items-start group cursor-pointer hover:bg-muted/50 p-2 rounded-lg transition-colors -mx-2">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                    <DollarSign className="w-5 h-5 text-primary group-hover:text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Pago recibido de Cliente #{100+i}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Hace {i*15 + 5} minutos • $150.000</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
