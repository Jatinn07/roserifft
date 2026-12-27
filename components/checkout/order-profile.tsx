"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { apiRequest } from "@/lib/client-api";
import type { AccountData, AddressInput, DeliveryAddress, OrderProfile } from "@/lib/account-types";

export type { DeliveryAddress, OrderProfile } from "@/lib/account-types";

type ProfileContext = {
  profile: OrderProfile | null;
  addresses: DeliveryAddress[];
  selectedAddress: DeliveryAddress | null;
  loading: boolean;
  saving: boolean;
  error: string;
  refresh: () => Promise<void>;
  saveProfile: (profile: OrderProfile) => Promise<void>;
  saveAddress: (address: AddressInput, id?: string) => Promise<void>;
  removeAddress: (id: string) => Promise<void>;
  selectAddress: (id: string) => void;
};

const Context = createContext<ProfileContext | null>(null);

function emptyAccount(userId: string | null) {
  return { userId, session: {}, data: null as AccountData | null, selectedId: "", loading: Boolean(userId), saving: false, error: "" };
}

export function OrderProfileProvider({ children, userId = null }: { children: React.ReactNode; userId?: string | null }) {
  const [account, setAccount] = useState(() => emptyAccount(userId));
  const pending = useRef<{ session: object; controllers: Set<AbortController> } | null>(null);

  // Account boundary
  if (account.userId !== userId) setAccount(emptyAccount(userId));

  const { session, data, selectedId, loading, saving, error } = account;
  const update = useCallback((change: (current: typeof account) => typeof account) => {
    setAccount((current) => current.session === session ? change(current) : current);
  }, [session]);

  const request = useCallback(async <T,>(url: string, init?: RequestInit): Promise<T> => {
    const group = pending.current;
    if (!group || group.session !== session) throw new Error("Your session has changed. Please try again.");
    const controller = new AbortController();
    group.controllers.add(controller);
    try {
      const result = await apiRequest<T>(url, { ...init, signal: controller.signal });
      controller.signal.throwIfAborted();
      return result;
    } finally { group.controllers.delete(controller); }
  }, [session]);

  const apply = useCallback((next: AccountData, savedAddressId?: string) => {
    let stored = "";
    try { stored = sessionStorage.getItem(`rose-rift-address-${userId}`) ?? ""; } catch {}
    update((current) => {
      const preferred = savedAddressId || current.selectedId || stored;
      const selectedId = next.addresses.find((address) => address.id === preferred)?.id ?? next.addresses.find((address) => address.isDefault)?.id ?? next.addresses[0]?.id ?? "";
      return { ...current, data: next, error: "", selectedId };
    });
    if (savedAddressId) {
      try { sessionStorage.setItem(`rose-rift-address-${userId}`, savedAddressId); } catch {}
    }
  }, [userId, update]);

  useEffect(() => {
    const group = { session, controllers: new Set<AbortController>() };
    pending.current = group;
    let active = true;
    if (userId) {
      request<AccountData>("/api/account").then((next) => {
        if (active) apply(next);
      }).catch((failure) => {
        if (active) update((current) => ({ ...current, error: failure.message }));
      }).finally(() => { if (active) update((current) => ({ ...current, loading: false })); });
    }
    return () => {
      active = false;
      group.controllers.forEach((controller) => controller.abort());
      if (pending.current === group) pending.current = null;
    };
  }, [userId, session, request, apply, update]);

  async function refresh() {
    if (!userId) return;
    update((current) => ({ ...current, loading: true }));
    try { apply(await request<AccountData>("/api/account")); }
    catch (failure) { update((current) => ({ ...current, error: (failure as Error).message })); }
    finally { update((current) => ({ ...current, loading: false })); }
  }

  async function mutate(url: string, method: string, body?: unknown) {
    if (!userId) throw new Error("Sign in to save your details.");
    update((current) => ({ ...current, saving: true }));
    try {
      const next = await request<AccountData & { savedAddressId?: string }>(url, { method, body: body === undefined ? undefined : JSON.stringify(body) });
      apply(next, next.savedAddressId);
    } finally { update((current) => ({ ...current, saving: false })); }
  }

  function selectAddress(id: string) {
    update((current) => ({ ...current, selectedId: id }));
    try { sessionStorage.setItem(`rose-rift-address-${userId}`, id); } catch {}
  }

  return (
    <Context.Provider value={{ profile: data?.profile ?? null, addresses: data?.addresses ?? [], selectedAddress: data?.addresses.find((address) => address.id === selectedId) ?? null, loading, saving, error, refresh,
      saveProfile: (profile) => mutate("/api/account", "PATCH", { name: profile.name, phone: profile.phone }),
      saveAddress: (address, id) => mutate(`/api/account/addresses${id ? `/${id}` : ""}`, id ? "PATCH" : "POST", address),
      removeAddress: (id) => mutate(`/api/account/addresses/${id}`, "DELETE"), selectAddress }}>
      {children}
    </Context.Provider>
  );
}

export function useOrderProfile() {
  const context = useContext(Context);
  if (!context) throw new Error("OrderProfileProvider is required");
  return context;
}
