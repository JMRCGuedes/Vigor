"use client";
import { ProfileForm } from "@/components/profile-form";
export default function Perfil() {
  return <ProfileForm mode="editar" steps={["perfil", "objetivo", "resumo"]} />;
}
