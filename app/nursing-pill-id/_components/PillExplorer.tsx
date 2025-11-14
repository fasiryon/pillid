"use client";

import React, { useMemo, useRef } from "react";
import type { Pill } from "../page";

type PillExplorerProps = {
  pills: Pill[];
};

type PillCategoryKey =
  | "cardio"
  | "anticoagulants"
  | "diabetes"
  | "lipids"
  | "respiratory"
  | "gi"
  | "antibiotics"
  | "other";

const CATEGORY_LABELS: Record<PillCategoryKey, string> = {
  cardio: "Cardiology & Blood Pressure",
  anticoagulants: "Anticoagulants & Blood Thinners",
  diabetes: "Diabetes & Endocrine",
  lipids: "Cholesterol & Lipids",
  respiratory: "Respiratory & Asthma",
  gi: "GI, Pain & Nausea",
  antibiotics: "Antibiotics & Infection",
  other: "Other High-Yield Meds",
};

function getCategory(pill: Pill): PillCategoryKey {
  const name = (pill.name + " " + pill.generic).toLowerCase();

  // Cardio / BP
  if (
    name.includes("lisinopril") ||
    name.includes("losartan") ||
    name.includes("amlodipine") ||
    name.includes("metoprolol") ||
    name.includes("atenolol") ||
    name.includes("carvedilol") ||
    name.includes("furosemide") ||
    name.includes("hydrochlorothiazide") ||
    name.includes("spironolactone")
  ) {
    return "cardio";
  }

  // Anticoagulants
  if (
    name.includes("warfarin") ||
    name.includes("heparin") ||
    name.includes("apixaban") ||
    name.includes("rivaroxaban") ||
    name.includes("clopidogrel")
  ) {
    return "anticoagulants";
  }

  // Diabetes
  if (name.includes("metformin") || name.includes("insulin")) {
    return "diabetes";
  }

  // Lipids
  if (
    name.includes("atorvastatin") ||
    name.includes("simvastatin") ||
    name.includes("rosuvastatin")
  ) {
    return "lipids";
  }

  // Respiratory
  if (
    name.includes("albuterol") ||
    name.includes("fluticasone") ||
    name.includes("montelukast")
  ) {
    return "respiratory";
  }

  // GI / pain (include ibuprofen here so your current data looks good)
  if (
    name.includes("omeprazole") ||
    name.includes("pantoprazole") ||
    name.includes("ondansetron") ||
    name.includes("ibuprofen")
  ) {
    return "gi";
  }

  // Antibiotics
  if (
    name.includes("amoxicillin") ||
    name.includes("azithromycin") ||
    name.includes("ceftriaxone") ||
    name.includes("ciprofloxacin")
  ) {
    return "antibiotics";
  }

  return "other";
}

function CategoryRow({
  title,
  pills,
}: {
  title: string;
  pills: Pill[];
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const scrollBy = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = dir === "left" ? -320 : 320;
    scrollRef.current.scrollBy({ left: amount, behavior: "smooth" });
  };

  if (pills.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-slate-100">{title}</h3>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400">
            {pills.length} pill{pills.length !== 1 ? "s" : ""}
          </span>
          <div className="hidden gap-1 sm:flex">
            <button
              type="button"
              onClick={() => scrollBy("left")}
              className="rounded-full border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
            >
              ◀
            </button>
            <button
              type="button"
              onClick={() => scrollBy("right")}
              className="rounded-full border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
            >
              ▶
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal slides */}
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto pb-2 pt-1 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900"
      >
        {pills.map((pill) => (
          <article
            key={pill.id}
            className="min-w-[210px] max-w-[230px] flex-shrink-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-sm shadow-slate-900/40"
          >
            <div className="mb-2 flex items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-slate-50">
                  {pill.name}
                </h4>
                <p className="text-[11px] text-slate-400">
                  {pill.generic}
                </p>
              </div>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] uppercase tracking-wide text-slate-300">
                {pill.imprint || "N/A"}
              </span>
            </div>

            {pill.imageUrl && (
              <div className="mb-3 overflow-hidden rounded-xl border border-slate-800 bg-slate-950/60">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={pill.imageUrl}
                  alt={pill.name}
                  className="h-20 w-full object-contain bg-slate-950"
                />
              </div>
            )}

            <dl className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Color</span>
                <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-200">
                  {pill.color || "Unknown"}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Shape</span>
                <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-200">
                  {pill.shape || "Unknown"}
                </span>
              </div>
            </dl>

            <div className="mt-3">
              <p className="text-[11px] font-medium text-slate-300">
                Key Uses
              </p>
              <ul className="mt-1 space-y-1 text-[11px] text-slate-400">
                {pill.useCases.slice(0, 3).map((use, idx) => (
                  <li key={idx} className="line-clamp-2">
                    • {use}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-3 flex flex-wrap gap-1">
              {pill.semesterFocus.map((track) => (
                <span
                  key={track}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    track === "Pre-Nursing"
                      ? "bg-sky-500/15 text-sky-300 border border-sky-500/40"
                      : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40"
                  }`}
                >
                  {track}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

const PillExplorer: React.FC<PillExplorerProps> = ({ pills }) => {
  const categorized = useMemo(() => {
    const buckets: Record<PillCategoryKey, Pill[]> = {
      cardio: [],
      anticoagulants: [],
      diabetes: [],
      lipids: [],
      respiratory: [],
      gi: [],
      antibiotics: [],
      other: [],
    };

    pills.forEach((pill) => {
      const cat = getCategory(pill);
      buckets[cat].push(pill);
    });

    return buckets;
  }, [pills]);

  const total = pills.length;

  // Only keep categories that actually have pills
  const nonEmptyCategories = (Object.keys(CATEGORY_LABELS) as PillCategoryKey[]).filter(
    (key) => categorized[key].length > 0
  );

  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
            Pill Catalog
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            High-yield meds grouped by system. Scroll each row horizontally like slides.
          </p>
        </div>
        <span className="text-xs text-slate-400">
          Showing{" "}
          <span className="font-semibold text-slate-100">{total}</span>{" "}
          pill{total !== 1 ? "s" : ""}
        </span>
      </div>

      {total === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-6 text-center text-sm text-slate-400">
          No pills available. Check your Supabase connection or re-run the ingestion
          script.
        </div>
      ) : (
        // 🔑 This caps the height so the page doesn’t run super long
        <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
          {nonEmptyCategories.map((key) => (
            <CategoryRow
              key={key}
              title={CATEGORY_LABELS[key]}
              pills={categorized[key]}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default PillExplorer;
