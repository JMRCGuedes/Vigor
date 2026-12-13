"use client";
import { ProfileForm } from "@/components/profile-form";
export default function Onboarding() {
  return <ProfileForm mode="onboarding" steps={["perfil", "objetivo", "equipamento", "resumo"]} />;
}
