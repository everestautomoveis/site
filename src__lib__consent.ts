'use client';

import { useEffect, useState } from 'react';
import { CONSENT_VERSION } from '@/config/tracking';

/**
 * Preferências de cookies do visitante.
 * - necessary: sempre ativo (preferências do próprio banner, sessão do painel).
 * - functional: conteúdo de terceiros incorporado (Google Maps e YouTube).
 * - analytics / marketing: só existem se alguma ferramenta estiver configurada.
 * Guardado no localStorage do navegador (não é enviado ao servidor).
 */
export interface Consent {
  version: string;
  date: string;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}

const KEY = 'everest_cookie_consent';
export const CONSENT_EVENT = 'everest:consent';
export const OPEN_PREFS_EVENT = 'everest:open-cookie-preferences';

export function readConsent(): Consent | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as Consent;
    return c.version === CONSENT_VERSION ? c : null;
  } catch {
    return null;
  }
}

export function saveConsent(c: Omit<Consent, 'version' | 'date'>) {
  const full: Consent = { ...c, version: CONSENT_VERSION, date: new Date().toISOString() };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(full));
  } catch {
    /* navegação privada sem storage: vale só para esta visita */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: full }));
  return full;
}

export function openCookiePreferences() {
  window.dispatchEvent(new Event(OPEN_PREFS_EVENT));
}

/** Hook: indica se uma categoria está autorizada, atualizando em tempo real. */
export function useConsent(category: 'functional' | 'analytics' | 'marketing') {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    setAllowed(Boolean(readConsent()?.[category]));
    const on = (e: Event) => setAllowed(Boolean((e as CustomEvent<Consent>).detail?.[category]));
    window.addEventListener(CONSENT_EVENT, on);
    return () => window.removeEventListener(CONSENT_EVENT, on);
  }, [category]);
  return allowed;
}

/** Autoriza apenas conteúdo de terceiros, preservando as demais escolhas. */
export function allowFunctional() {
  const c = readConsent();
  saveConsent({ functional: true, analytics: c?.analytics ?? false, marketing: c?.marketing ?? false });
}
