import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api, TOKEN_KEY } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/login")({
  ssr: false,
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEY)) navigate({ to: "/" });
  }, [navigate]);

  const mutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.post<{ token: string }>("/auth/login", { phone, password });
      return data;
    },
    onSuccess: (data) => {
      localStorage.setItem(TOKEN_KEY, data.token);
      toast.success("Xush kelibsiz!");
      navigate({ to: "/" });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Login xato. Telefon yoki parolni tekshiring.");
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md p-8 space-y-6 border-border">
        <div className="text-center space-y-2">
          <div className="mx-auto h-14 w-14 rounded-xl bg-primary flex items-center justify-center text-primary-foreground text-2xl font-bold shadow-lg">
            M
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Mustafo Kafe</h1>
          <p className="text-sm text-muted-foreground">Admin paneliga kirish</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="phone">Telefon raqami</Label>
            <Input
              id="phone"
              type="tel"
              required
              placeholder="+998901234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Parol</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          <Button type="submit" className="w-full" disabled={mutation.isPending}>
            {mutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Kirish
          </Button>
        </form>
      </Card>
    </div>
  );
}
