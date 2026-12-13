"use client";
import { supabase } from "@/lib/supabase";
import { useCore, useToday } from "@/lib/store";
import { Card, Row, Screen } from "@/components/ui";
import { Icon } from "@/components/icons";
import { forecast } from "@/lib/calc";
import { nf, shortDate } from "@/lib/format";

export default function Mais() {
  const { profile, pantry, weights, session } = useCore();
  const t = useToday();
  if (!profile || !t) return null;
  const eta = forecast(profile, t.weight, weights);
  return (
    <Screen title="Mais">
      <Card className="!py-1">
        <Row href="/metabolismo" icon="gauge" title="Metabolismo" sub="BMR, TDEE e balanço calórico" />
        <Row href="/objetivos" icon="target" title="Objetivos e cronograma" sub={profile.target_weight ? `Meta ${nf(profile.target_weight, 1)} kg${eta ? ` · previsão ${shortDate(eta.date)}` : ""}` : "Define um peso alvo"} />
        <Row href="/lembretes" icon="clock" title="Lembretes" sub="Refeições, água, pesagem e treino" />
        <Row href="/habitos" icon="drop" iconBg="#E3EBF6" iconColor="#2A5DA3" title="Hábitos" sub="Água, sono, passos" />
      </Card>
      <Card className="!py-1">
        <Row href="/despensa" icon="box" iconBg="#FBE8DB" iconColor="#B4501A" title="O que tenho em casa" sub={`${pantry.length} ingredientes`} />
        <Row href="/compras" icon="cart" iconBg="#FBE8DB" iconColor="#B4501A" title="Lista de compras" sub="Gerada a partir do plano" />
        <Row href="/receitas" icon="fork" iconBg="#FBE8DB" iconColor="#B4501A" title="Receitas" sub="Sugestões que cabem no plano" />
      </Card>
      <Card className="!py-1">
        <Row href="/equipamento" icon="dumbbell" title="Equipamento e dias de treino" sub={`${profile.equipment.length} itens · ${profile.training_days.length} dias por semana`} />
        <Row href="/perfil" icon="user" title="Perfil e objetivo" sub="Altura, peso, ritmo, atividade" />
      </Card>
      <button onClick={() => supabase.auth.signOut()} className="flex min-h-[52px] items-center justify-center gap-2 text-sm font-semibold text-muted">
        <Icon name="logout" size={18} />Sair ({session?.user.email})
      </button>
    </Screen>
  );
}
