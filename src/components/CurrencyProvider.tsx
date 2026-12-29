"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { formatCurrency, type Currency } from "@/lib/pricing";

type CurrencyContextValue = {
  currency: Currency;
  exchangeRate: number | null;
  usdExchangeRate: number | null;
  rateUpdatedAt: string | null;
  rateError: string | null;
  setCurrency: (currency: Currency) => void;
  formatAmount: (amount: number) => string;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("EUR");
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  const [usdExchangeRate, setUsdExchangeRate] = useState<number | null>(null);
  const [rateUpdatedAt, setRateUpdatedAt] = useState<string | null>(null);
  const [rateError, setRateError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function refreshRate() {
      try {
        const response = await fetch("/api/exchange-rate", { cache: "no-store" });
        const payload = (await response.json()) as {
          rate?: number;
          usdRate?: number;
          updatedAt?: string;
          error?: string;
        };
        if (!response.ok || !payload.rate || !payload.usdRate || !payload.updatedAt) {
          throw new Error(payload.error ?? "Les taux de change sont indisponibles.");
        }
        if (!active) return;

        setExchangeRate(payload.rate);
        setUsdExchangeRate(payload.usdRate);
        setRateUpdatedAt(payload.updatedAt);
        setRateError(null);

        try {
          const savedCurrency = window.localStorage.getItem("nautilus-currency");
          if (savedCurrency === "TND" || savedCurrency === "USD") {
            setCurrencyState(savedCurrency);
          }
        } catch (error) {
          console.error("Unable to read the saved currency preference", error);
        }
      } catch (error) {
        if (!active) return;
        const message =
          error instanceof Error ? error.message : "Les taux de change sont indisponibles.";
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
      if (
        (nextCurrency === "TND" && exchangeRate === null) ||
        (nextCurrency === "USD" && usdExchangeRate === null)
      ) {
        return;
      }
      setCurrencyState(nextCurrency);
      try {
        window.localStorage.setItem("nautilus-currency", nextCurrency);
      } catch (error) {
        console.error("Unable to save the currency preference", error);
      }
    },
    [exchangeRate, usdExchangeRate],
  );

  const formatAmount = useCallback(
    (amount: number) =>
      formatCurrency(
        amount,
        currency,
        currency === "TND"
          ? (exchangeRate ?? Number.NaN)
          : currency === "USD"
            ? (usdExchangeRate ?? Number.NaN)
            : 1,
      ),
    [currency, exchangeRate, usdExchangeRate],
  );

  const value = useMemo(
    () => ({
      currency,
      exchangeRate,
      usdExchangeRate,
      rateUpdatedAt,
      rateError,
      setCurrency,
      formatAmount,
    }),
    [currency, exchangeRate, usdExchangeRate, rateUpdatedAt, rateError, setCurrency, formatAmount],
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
