import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { UtensilsCrossed, Package, Users, DollarSign, Loader2 } from "lucide-react";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/")({
  component: Dashboard,
});

type Order = {
  id: string | number;
  totalPrice: number;
  createdAt: string;
  user?: { fullName?: string; phone?: string };
  items?: { product?: { name?: string } | string; quantity: number; price: number }[];
};

function Dashboard() {
  const products = useQuery({ queryKey: ["products"], queryFn: async () => (await api.get("/products")).data });
  const orders = useQuery({ queryKey: ["orders"], queryFn: async () => (await api.get<Order[]>("/orders")).data });
  const users = useQuery({
    queryKey: ["users", { page: 1, limit: 1 }],
    queryFn: async () => (await api.get("/users", { params: { page: 1, limit: 1 } })).data,
  });

  const productCount = Array.isArray(products.data) ? products.data.length : products.data?.data?.length ?? 0;
  const orderList: Order[] = Array.isArray(orders.data) ? orders.data : [];
  const orderCount = orderList.length;
  const revenue = orderList.reduce((s, o) => s + (Number(o.totalPrice) || 0), 0);
  const userCount = users.data?.meta?.total ?? (Array.isArray(users.data?.data) ? users.data.data.length : 0);

  const stats = [
    { label: "Taomlar", value: productCount, icon: UtensilsCrossed, color: "text-accent" },
    { label: "Buyurtmalar", value: orderCount, icon: Package, color: "text-primary" },
    { label: "Foydalanuvchilar", value: userCount, icon: Users, color: "text-accent" },
    {
      label: "Umumiy daromad",
      value: `${revenue.toLocaleString()} so'm`,
      icon: DollarSign,
      color: "text-primary",
    },
  ];

  const recent = [...orderList]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Kafe statistikasi</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{s.label}</p>
                  <p className="text-2xl font-bold mt-2">{s.value}</p>
                </div>
                <div className={`p-2 rounded-lg bg-muted ${s.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">So'nggi buyurtmalar</h2>
          <Link to="/orders" className="text-sm text-primary hover:underline">
            Hammasini ko'rish
          </Link>
        </div>

        {orders.isLoading ? (
          <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : recent.length === 0 ? (
          <p className="text-center py-10 text-muted-foreground">Buyurtmalar yo'q</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-2 px-3 font-medium">Foydalanuvchi</th>
                  <th className="py-2 px-3 font-medium">Telefon</th>
                  <th className="py-2 px-3 font-medium">Mahsulotlar</th>
                  <th className="py-2 px-3 font-medium text-right">Summa</th>
                  <th className="py-2 px-3 font-medium">Sana</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((o) => (
                  <tr key={o.id} className="border-b border-border/60 hover:bg-muted/40">
                    <td className="py-3 px-3 font-medium">{o.user?.fullName || "—"}</td>
                    <td className="py-3 px-3 text-muted-foreground">{o.user?.phone || "—"}</td>
                    <td className="py-3 px-3 text-muted-foreground">{o.items?.length ?? 0} ta</td>
                    <td className="py-3 px-3 text-right font-medium text-accent">
                      {Number(o.totalPrice).toLocaleString()} so'm
                    </td>
                    <td className="py-3 px-3 text-muted-foreground">
                      {format(new Date(o.createdAt), "dd MMM, HH:mm")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
