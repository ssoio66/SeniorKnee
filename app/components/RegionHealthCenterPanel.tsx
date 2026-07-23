"use client";

import { useEffect, useMemo, useState } from "react";

type HealthCenter = {
  region: string;
  category: string;
  name: string;
  address: string;
  phone: string;
};

type ApiResponse = {
  ok: boolean;
  error?: string;
  matchedCount?: number;
  totalCount?: number;
  primaryCenter?: HealthCenter | null;
  centers?: HealthCenter[];
};

type Props = {
  onToggleFavorite?: (item: {
    id: string;
    kind: "권역 의료기관" | "협약의료기관" | "관할 보건소";
    name: string;
    subtitle: string;
    phone?: string;
  }) => void;
  isFavorite?: (id: string) => boolean;
};

const regions = [
  "전주시",
  "군산시",
  "익산시",
  "정읍시",
  "남원시",
  "김제시",
  "완주군",
  "진안군",
  "무주군",
  "장수군",
  "임실군",
  "순창군",
  "고창군",
  "부안군",
];

function LocationIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <path d="M12 21s6-5.6 6-11a6 6 0 1 0-12 0c0 5.4 6 11 6 11Z" />
      <circle cx="12" cy="10" r="2.1" />
    </svg>
  );
}

function ChevronIcon({ className = "h-4 w-4" }: Readonly<{ className?: string }>) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <path d="M5.2 4.8 8.7 8.3l-1.7 2.1a12 12 0 0 0 6.6 6.6l2.1-1.7 3.5 3.5-1.8 2.2c-1 .9-2.4 1.2-3.7.8-7.2-2-12.8-7.6-14.8-14.8-.4-1.3-.1-2.7.8-3.7Z" />
    </svg>
  );
}

function MapIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <path d="M9 18 3 21V6l6-3 6 3 6-3v15l-6 3-6-3Z" />
      <path d="M9 3v15" />
      <path d="M15 6v15" />
    </svg>
  );
}

function LoaderIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-5 w-5 animate-spin text-[#7a8883]">
      <path d="M12 3a9 9 0 1 1-6.36 2.64" />
    </svg>
  );
}

function StarIcon({ active = false }: Readonly<{ active?: boolean }>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9Z" />
    </svg>
  );
}

export default function RegionHealthCenterPanel({ onToggleFavorite, isFavorite }: Readonly<Props>) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState<ApiResponse | null>(null);
  const [selectedRegion, setSelectedRegion] = useState("전주시");
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15_000);

    async function loadCenters() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          region: "전북특별자치도",
          perPage: "1000",
          page: "1",
        });

        const response = await fetch(`/api/health-centers?${params}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        const json = (await response.json()) as ApiResponse;

        if (!response.ok || !json.ok) {
          throw new Error(json.error || "관할 보건소 정보를 불러오지 못했습니다.");
        }

        setData(json);
      } catch (caught) {
        if (controller.signal.aborted) return;
        setData(null);
        setError(caught instanceof Error ? caught.message : "관할 보건소 정보를 불러오지 못했습니다.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
        window.clearTimeout(timeout);
      }
    }

    void loadCenters();
    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, []);

  const centersByRegion = useMemo(() => {
    const map = new Map<string, HealthCenter>();
    for (const center of data?.centers ?? []) {
      if (!map.has(center.region) || center.category.includes("보건소")) {
        map.set(center.region, center);
      }
    }
    return map;
  }, [data]);

  const selectedCenters = (data?.centers ?? []).filter((center) => center.region === selectedRegion);
  const selectedCenter = centersByRegion.get(selectedRegion) ?? selectedCenters[0] ?? null;
  const favoriteId = selectedCenter ? `health-center:${selectedCenter.name}:${selectedCenter.phone}` : "";

  return (
    <div className="rounded-[24px] border border-[#dfe6e2] bg-[#f8faf7]/90 p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2 text-[#17483e]">
        <div className="flex items-center gap-2">
          <LocationIcon />
          <span className="text-[14px] font-semibold">전북특별자치도의 관할 보건소</span>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          className="rounded-full p-1.5 text-[#2e6f5e] transition hover:bg-[#e8f4ef]"
          aria-label={collapsed ? "전북특별자치도의 관할 보건소 펼치기" : "전북특별자치도의 관할 보건소 접기"}
          aria-expanded={!collapsed}
        >
          <ChevronIcon className={`h-4 w-4 transition-transform ${collapsed ? "" : "rotate-180"}`} />
        </button>
      </div>

      <div className={collapsed ? "hidden" : ""}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {regions.map((region) => {
          const active = selectedRegion === region;
          return (
            <button
              key={region}
              type="button"
              onClick={() => setSelectedRegion(region)}
              className={`min-h-11 rounded-2xl px-3 py-2 text-center text-[13px] font-medium transition sm:text-[14px] ${
                active
                  ? "border border-[#cfe1d9] bg-[#e8f4ef] font-semibold text-[#17483e] shadow-sm"
                  : "border border-[#dbe2de] bg-white text-[#42524d] hover:border-[#bfd0c8] hover:bg-white"
              }`}
            >
              {region}
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-[22px] border border-[#dce5e1] bg-white p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#6a7773]">현재 지역</p>
            <p className="mt-1 text-[16px] font-bold text-[#17322d]">{selectedRegion}</p>
            <p className="mt-1 text-[13px] text-[#65706c]">
              전북 14개 시·군 보건소, 보건지소, 보건진료소의 실제 데이터 기준으로 연결합니다.
            </p>
          </div>
          {loading ? <LoaderIcon /> : null}
        </div>

        <div className="mt-4 space-y-3">
          {loading ? (
            <p className="text-[13px] text-[#73807b]">보건소 정보를 불러오는 중입니다.</p>
          ) : error ? (
            <p className="text-[13px] leading-6 text-[#c66a47]">{error}</p>
          ) : selectedCenter ? (
            <div className="rounded-[18px] bg-[#f7faf8] p-4">
              <div className="mb-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onToggleFavorite?.({
                      id: favoriteId,
                      kind: "관할 보건소",
                      name: selectedCenter.name,
                      subtitle: `${selectedRegion} · ${selectedCenter.address}`,
                      phone: selectedCenter.phone,
                    })
                  }
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
                    isFavorite?.(favoriteId)
                      ? "border-[#f2c14d] bg-[#fff7df] text-[#d89b1d]"
                      : "border-[#d9e2dd] bg-white text-[#8a9691] hover:border-[#c7d6cf] hover:text-[#2e6f5e]"
                  }`}
                  aria-label={`${selectedCenter.name} 즐겨찾기`}
                >
                  <StarIcon active={Boolean(isFavorite?.(favoriteId))} />
                </button>
                <p className="text-[13px] font-semibold text-[#2e6f5e]">선택 보건소</p>
              </div>
              <p className="mt-1 text-[15px] font-bold text-[#17322d]">{selectedCenter.name}</p>
              <p className="mt-1 text-[13px] leading-6 text-[#5f6c68]">{selectedCenter.address}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px] font-medium text-[#2e6f5e]">
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1">
                  <PhoneIcon />
                  {selectedCenter.phone}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1">
                  <MapIcon />
                  {selectedCenter.category}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-[13px] text-[#73807b]">선택한 지역의 보건소를 찾지 못했습니다.</p>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
