"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { formatCurrency, type Currency } from "@/lib/pricing";

type CurrencyContextValue = {
  currency: Currency;
  exchangeRate: number | null;
  rateUpdatedAt: string | null;
  rateError: string | null;
  setCurrency: (currency: Currency) => void;
  formatAmount: (amount: number) => string;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("EUR");
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  const [rateUpdatedAt, setRateUpdatedAt] = useState<string | null>(null);
  const [rateError, setRateError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function refreshRate() {
      try {
        const response = await fetch("/api/exchange-rate", { cache: "no-store" });
        const payload = (await response.json()) as {
          rate?: number;
          updatedAt?: string;
          error?: string;
        };
        if (!response.ok || !payload.rate || !payload.updatedAt) {
          throw new Error(payload.error ?? "Le taux EUR/TND est indisponible.");
        }
        if (!active) return;

        setExchangeRate(payload.rate);
        setRateUpdatedAt(payload.updatedAt);
        setRateError(null);

        try {
          if (window.localStorage.getItem("nautilus-currency") === "TND") {
            setCurrencyState("TND");
          }
        } catch (error) {
          console.error("Unable to read the saved currency preference", error);
        }
      } catch (error) {
        if (!active) return;
        const message =
          error instanceof Error ? error.message : "Le taux EUR/TND est indisponible.";
        setRateError(message);
        console.error("Unable to load the EUR/TND exchange rate", error);
      }
    }

    void refreshRate();
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void refreshRate();
    }, 60 * 60 * 1000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const setCurrency = useCallback(
    (nextCurrency: Currency) => {
      if (nextCurrency === "TND" && exchangeRate === null) return;
      setCurrencyState(nextCurrency);
      try {
        window.localStorage.setItem("nautilus-currency", nextCurrency);
      } catch (error) {
        console.error("Unable to save the currency preference", error);
      }
    },
    [exchangeRate],
  );

  const formatAmount = useCallback(
    (amount: number) =>
      formatCurrency(amount, currency, currency === "EUR" ? 1 : (exchangeRate ?? Number.NaN)),
    [currency, exchangeRate],
  );

  const value = useMemo(
    () => ({ currency, exchangeRate, rateUpdatedAt, rateError, setCurrency, formatAmount }),
    [currency, exchangeRate, rateUpdatedAt, rateError, setCurrency, formatAmount],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrency must be used inside a CurrencyProvider.");
  }
  return context;
}
