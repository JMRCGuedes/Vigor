import { supabase } from "./supabase";

export const VAPID_PUBLIC = "BL-Dx-EdPhrkoQIChDenW_c9qn8T0AkgJIkKGty6yVgmW8Zur358ZzYyX2olCuKtJEM2Esg71xLzw1iM80ob1ts";

function urlB64ToUint8Array(base64: string) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export function pushSupport() {
  if (typeof window === "undefined") return { supported: false, standalone: false, ios: false };
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
  const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  return { supported, standalone, ios };
}

export async function registerSW() {
  if (!("serviceWorker" in navigator)) return null;
  return navigator.serviceWorker.register("/sw.js");
}

export async function currentSubscription() {
  if (!("serviceWorker" in navigator)) return null;
  const reg = await navigator.serviceWorker.getRegistration();
  return reg ? reg.pushManager.getSubscription() : null;
}

/** Pede permissão, subscreve e guarda a subscrição no Supabase. */
export async function enablePush() {
  const perm = await Notification.requestPermission();
  if (perm !== "granted") throw new Error("Permissão de notificações recusada.");
  const reg = (await navigator.serviceWorker.getRegistration()) ?? (await registerSW());
  if (!reg) throw new Error("Este browser não suporta notificações.");
  await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64ToUint8Array(VAPID_PUBLIC) }));
  const j = sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
  // RPC: se este aparelho já estava ligado a outra conta, passa a ser desta.
  const { error } = await supabase.rpc("claim_push_subscription", {
    p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_user_agent: navigator.userAgent.slice(0, 200),
  });
  if (error) throw new Error(error.message);
  return sub;
}

export async function disablePush() {
  const sub = await currentSubscription();
  if (!sub) return;
  await supabase.from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
  await sub.unsubscribe();
}

/** Sair da conta: este aparelho deixa de receber os lembretes desta pessoa e limpa o que é local. */
export async function signOut() {
  try {
    const sub = await currentSubscription();
    if (sub) await supabase.from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
  } catch {}
  for (const k of Object.keys(localStorage)) if (k.startsWith("vigor:plan:")) localStorage.removeItem(k);
  await supabase.auth.signOut();
}

export async function sendTest() {
  const { data, error } = await supabase.functions.invoke("send-reminders", { body: { test: true } });
  if (error) throw new Error(error.message);
  return (data as { sent: number }).sent;
}
