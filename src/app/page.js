"use client";

import { useMemo, useState } from "react";

import giftRecords from "@/data/gift-records.json";

function normalizeText(value) {
  return String(value ?? "").trim();
}

function parseAmount(value) {
  const parsed = Number(String(value).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

function normalizeRecord(record, fallbackId) {
  const name = normalizeText(record.name ?? record.Name ?? record.NAME);
  const village = normalizeText(record.village ?? record.Village ?? record.VLG ?? record.vlg);
  const amount = parseAmount(record.amount ?? record.Amount ?? record.AMOUNT);
  const numericId = Number(record.id ?? record.ID ?? record.Id);
  const type = normalizeText(record.type ?? record.Type ?? record.TYPE).toLowerCase() || "money";

  return {
    id: Number.isFinite(numericId) ? numericId : fallbackId,
    name,
    village,
    amount,
    type: type === "gold" ? "gold" : "money",
  };
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

function getInitials(name) {
  const parts = normalizeText(name).split(/\s+/).filter(Boolean).slice(0, 2);

  if (!parts.length) {
    return "?";
  }

  return parts.map((part) => part[0]).join("").toUpperCase();
}

function formatTotalByType(type, amount) {
  if (type === "gold") {
    return `${Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })} g total`;
  }

  return `${formatCurrency(amount)} total`;
}

export default function Home() {
  const records = useMemo(
    () => giftRecords.map((record) => normalizeRecord(record, record.id)),
    [],
  );
  const [query, setQuery] = useState("");
  const [activeType, setActiveType] = useState("money");

  const typeTabs = [
    { key: "money", label: "Money" },
    { key: "gold", label: "Gold" },
  ];

  const filteredRecords = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return [...records]
      .filter((record) => record.type === activeType)
      .filter((record) => !searchTerm || record.name.toLowerCase().includes(searchTerm))
      .sort((left, right) =>
        left.name.localeCompare(right.name, "en", { sensitivity: "base" }),
      );
  }, [activeType, query, records]);

  const totalAmount = useMemo(
    () => filteredRecords.reduce((sum, record) => sum + record.amount, 0),
    [filteredRecords],
  );

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Wedding Gift Records
          </h1>
          <p className="mt-2 text-sm text-slate-600">Search the gift records by name.</p>

          <div className="mt-6">
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-700">Search by name</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Type a name..."
                className="h-12 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 text-base outline-none transition focus:border-slate-900 focus:bg-white"
              />
            </label>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-4 flex flex-wrap gap-2">
            {typeTabs.map((tab) => {
              const isActive = tab.key === activeType;

              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveType(tab.key)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-slate-900 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">{activeType === "gold" ? "Gold Records" : "Money Records"}</h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-900">
                {formatTotalByType(activeType, totalAmount)}
              </div>
              <div className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
                {filteredRecords.length} record{filteredRecords.length === 1 ? "" : "s"}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {filteredRecords.length ? (
              filteredRecords.map((record) => (
                <article
                  key={record.id}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:bg-slate-100 sm:flex-row sm:items-center"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-sm font-semibold text-white">
                    {getInitials(record.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold leading-snug text-slate-950 sm:truncate">
                      {record.name}
                    </h3>
                    <p className="text-sm text-slate-600 sm:truncate">
                      {record.village || "Not specified"}
                    </p>
                  </div>
                  <div className="shrink-0 text-left sm:text-right">
                    <div className="text-xs uppercase tracking-[0.18em] text-slate-500">
                      Amount
                    </div>
                    <div className="text-lg font-semibold text-slate-950">
                      {formatCurrency(record.amount)}
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-10 text-center text-slate-500">
                No matching records found.
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
