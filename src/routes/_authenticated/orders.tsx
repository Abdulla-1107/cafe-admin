import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, ChevronDown, ChevronRight } from "lucide-react";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/orders")({
  component: OrdersPage,
});

type OrderItem = { product?: { name?: string } | string; quantity: number; price: number };
type Order = {
  id: string | number;
  totalPrice: number;
  createdAt: string;
  user?: { fullName?: string; phone?: string };
  items?: OrderItem[];
};

function OrdersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => (await api.get<Order[]>("/orders")).data,
  });
  const [expanded, setExpanded] = useState<Set<string | number>>(new Set());

  const toggle = (id: string | number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const orders = Array.isArray(data) ? [...data].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Buyurtmalar</h1>
        <p className="text-muted-foreground mt-1">Barcha buyurtmalar ro'yxati</p>
      </div>

      <Card className="p-0 overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : orders.length === 0 ? (
          <p className="text-center py-16 text-muted-foreground">Buyurtmalar yo'q</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-left text-muted-foreground">
                  <th className="py-3 px-4 w-10"></th>
                  <th className="py-3 px-4 font-medium">Foydalanuvchi</th>
                  <th className="py-3 px-4 font-medium">Telefon</th>
                  <th className="py-3 px-4 font-medium">Mahsulotlar</th>
                  <th className="py-3 px-4 font-medium text-right">Summa</th>
                  <th className="py-3 px-4 font-medium">Sana</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => {
                  const isOpen = expanded.has(o.id);
                  return (
                    <>
                      <tr key={o.id} className="border-b border-border/60 hover:bg-muted/40 transition-colors">
                        <td className="py-3 px-4">
                          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => toggle(o.id)}>
                            {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                          </Button>
                        </td>
                        <td className="py-3 px-4 font-medium">{o.user?.fullName || "—"}</td>
                        <td className="py-3 px-4 text-muted-foreground">{o.user?.phone || "—"}</td>
                        <td className="py-3 px-4 text-muted-foreground">{o.items?.length ?? 0} ta mahsulot</td>
                        <td className="py-3 px-4 text-right font-medium text-accent">{Number(o.totalPrice).toLocaleString()} so'm</td>
                        <td className="py-3 px-4 text-muted-foreground">{format(new Date(o.createdAt), "dd MMM yyyy, HH:mm")}</td>
                      </tr>
                      {isOpen && (
                        <tr key={`${o.id}-details`} className="bg-muted/20 border-b border-border/60">
                          <td colSpan={6} className="px-6 py-4">
                            <div className="space-y-2">
                              <p className="font-medium text-sm">Buyurtma tafsilotlari:</p>
                              {(o.items ?? []).length === 0 ? (
                                <p className="text-sm text-muted-foreground">Mahsulotlar topilmadi</p>
                              ) : (
                                <ul className="space-y-1.5">
                                  {(o.items ?? []).map((it, i) => {
                                    const name = typeof it.product === "string" ? it.product : it.product?.name ?? "Mahsulot";
                                    return (
                                      <li key={i} className="flex items-center justify-between text-sm border-b border-border/40 pb-1.5">
                                        <span>{name} <span className="text-muted-foreground">× {it.quantity}</span></span>
                                        <span className="font-medium">{(Number(it.price) * Number(it.quantity)).toLocaleString()} so'm</span>
                                      </li>
                                    );
                                  })}
                                </ul>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
