"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Hospital = {
  name: string;
  address: string;
  phone: string;
  dept: string;
  ykiho?: string;
};

type SearchResponse = {
  ok: boolean;
  error?: string;
  totalCount?: number;
  hospitals?: Hospital[];
};

type SearchTarget = {
  name: string;
  sidoCd: string;
  hospitalName?: string;
};

type PartnerTarget = SearchTarget & {
  hospitalName: string;
};

type Props = {
  regionName: string;
  sidoCd: string;
  viewMode?: "region" | "partners";
  onToggleFavorite?: (item: {
    id: string;
    kind: "권역 의료기관" | "협약의료기관" | "관할 보건소";
    name: string;
    subtitle: string;
    phone?: string;
  }) => void;
  isFavorite?: (id: string) => boolean;
};

type PartnerRegionFilter = "all" | "전북특별자치도" | "전라남도";

type LoadOptions = {
  viewMode?: "region" | "partners";
  partnerRegion?: PartnerRegionFilter;
};

const PAGE_SIZE = 10;
const partnerRegions: PartnerRegionFilter[] = ["전북특별자치도", "전라남도"];

const partnerHospitalRequests: PartnerTarget[] = [
  { name: "전북특별자치도", sidoCd: "350000", hospitalName: "대자인병원" },
  { name: "전북특별자치도", sidoCd: "350000", hospitalName: "새강병원" },
  { name: "전북특별자치도", sidoCd: "350000", hospitalName: "전북대학교병원" },
  { name: "전북특별자치도", sidoCd: "350000", hospitalName: "전주병원" },
  { name: "전북특별자치도", sidoCd: "350000", hospitalName: "전주신세계정형외과병원" },
  { name: "전북특별자치도", sidoCd: "350000", hospitalName: "호성전주병원" },
  { name: "전북특별자치도", sidoCd: "350000", hospitalName: "정다운병원" },
  { name: "전북특별자치도", sidoCd: "350000", hospitalName: "믿음정형외과의원" },
  { name: "전북특별자치도", sidoCd: "350000", hospitalName: "익산나은병원" },
  { name: "전북특별자치도", sidoCd: "350000", hospitalName: "익산병원" },
  { name: "전북특별자치도", sidoCd: "350000", hospitalName: "정읍한국병원" },
  { name: "전북특별자치도", sidoCd: "350000", hospitalName: "김제우석병원" },
  { name: "전북특별자치도", sidoCd: "350000", hospitalName: "고창종합병원" },
  { name: "전라남도", sidoCd: "360000", hospitalName: "목포시의료원" },
  { name: "전라남도", sidoCd: "360000", hospitalName: "박철홍정형외과" },
  { name: "전라남도", sidoCd: "360000", hospitalName: "세안종합병원" },
  { name: "전라남도", sidoCd: "360000", hospitalName: "여수애양병원" },
  { name: "전라남도", sidoCd: "360000", hospitalName: "여수중앙병원" },
  { name: "전라남도", sidoCd: "360000", hospitalName: "여수한국병원" },
  { name: "전라남도", sidoCd: "360000", hospitalName: "한마음의료재단" },
  { name: "전라남도", sidoCd: "360000", hospitalName: "여수제일병원" },
  { name: "전라남도", sidoCd: "360000", hospitalName: "순천에스병원" },
  { name: "전라남도", sidoCd: "360000", hospitalName: "녹동현대병원" },
  { name: "전라남도", sidoCd: "360000", hospitalName: "강진의료원" },
  { name: "전라남도", sidoCd: "360000", hospitalName: "영광종합병원" },
  { name: "전라남도", sidoCd: "360000", hospitalName: "해남우리종합병원" },
  { name: "전라남도", sidoCd: "360000", hospitalName: "화순중앙병원" },
];

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-4.5 w-4.5">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4.5 w-4.5">
      <path d="M5.2 4.8 8.7 8.3l-1.7 2.1a12 12 0 0 0 6.6 6.6l2.1-1.7 3.5 3.5-1.8 2.2c-1 .9-2.4 1.2-3.7.8-7.2-2-12.8-7.6-14.8-14.8-.4-1.3-.1-2.7.8-3.7Z" />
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

function HospitalBadge({ partner }: Readonly<{ partner: boolean }>) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[12px] font-semibold ${
        partner ? "bg-[#e6f4ee] text-[#2e6f5e]" : "bg-[#f1f3f2] text-[#7a8883]"
      }`}
    >
      {partner ? "협약의료기관" : "일반 의료기관"}
    </span>
  );
}

function mergeHospitals(hospitals: Hospital[]) {
  const seen = new Set<string>();
  const merged: Hospital[] = [];

  for (const hospital of hospitals) {
    const key = `${hospital.name}|${hospital.phone}|${hospital.address}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(hospital);
  }

  return merged;
}

function normalizeHospitalName(name: string) {
  return name
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/의료법인|재단법인|사회복지법인/g, "")
    .replace(/에스/g, "s")
    .replace(/[^0-9a-z가-힣]/g, "");
}

function isSameHospitalName(left: string, right: string) {
  const normalizedLeft = normalizeHospitalName(left);
  const normalizedRight = normalizeHospitalName(right);
  return Boolean(normalizedLeft && normalizedRight && (normalizedLeft.includes(normalizedRight) || normalizedRight.includes(normalizedLeft)));
}

function isPartnerHospital(hospital: Hospital, targets: PartnerTarget[]) {
  return targets.some((target) => isSameHospitalName(hospital.name, target.hospitalName));
}

function resolvePartnerTargets(regionName: string, viewMode: "region" | "partners", partnerRegion: PartnerRegionFilter) {
  if (viewMode === "partners") {
    if (partnerRegion === "all") {
      return partnerHospitalRequests;
    }

    return partnerHospitalRequests.filter((target) => target.name === partnerRegion);
  }

  return partnerHospitalRequests.filter((target) => target.name === regionName);
}

async function settleInBatches<T>(tasks: Array<() => Promise<T>>, batchSize = 6) {
  const results: PromiseSettledResult<T>[] = [];

  for (let start = 0; start < tasks.length; start += batchSize) {
    const batch = tasks.slice(start, start + batchSize).map((task) => task());
    results.push(...(await Promise.allSettled(batch)));
  }

  return results;
}

export default function HospitalSearchPanel({
  regionName,
  sidoCd,
  viewMode = "region",
  onToggleFavorite,
  isFavorite,
}: Readonly<Props>) {
  const [draftQuery, setDraftQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState<SearchResponse | null>(null);
  const [activeQuery, setActiveQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeViewMode, setActiveViewMode] = useState<"region" | "partners">(viewMode);
  const [partnerRegionFilter, setPartnerRegionFilter] = useState<PartnerRegionFilter>("all");
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const partnerTargets = useMemo(
    () => resolvePartnerTargets(regionName, activeViewMode, partnerRegionFilter),
    [activeViewMode, partnerRegionFilter, regionName],
  );

  const loadHospitals = async (query = "", requestedPage = 1, override?: LoadOptions) => {
    requestRef.current?.abort();
    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
    setStatusNotice(null);
    const controller = new AbortController();
    requestRef.current = controller;
    setLoading(true);
    setError("");

    const nextViewMode = override?.viewMode ?? activeViewMode;
    const nextPartnerRegion = override?.partnerRegion ?? partnerRegionFilter;
    const nextPartnerTargets = resolvePartnerTargets(regionName, nextViewMode, nextPartnerRegion);
    const timeout = window.setTimeout(() => controller.abort(), nextViewMode === "partners" ? 45_000 : 15_000);

    try {
      const responses =
        nextViewMode === "partners"
          ? await settleInBatches(
              nextPartnerTargets
                .filter((target) => {
                  const normalizedQuery = query.trim().replace(/[시군]$/, "");
                  return !normalizedQuery || `${target.name} ${target.hospitalName}`.includes(normalizedQuery);
                })
                .map((target) => async () => {
                  const params = new URLSearchParams({
                    pageNo: "1",
                    numOfRows: String(PAGE_SIZE),
                    sidoCd: target.sidoCd,
                    query: target.hospitalName,
                  });

                  const response = await fetch(`/api/hospitals?${params}`, {
                    signal: controller.signal,
                    cache: "no-store",
                  });
                  const json = (await response.json()) as SearchResponse;

                  if (!response.ok || !json.ok) {
                    throw new Error(json.error || "병원 정보를 불러오지 못했습니다.");
                  }

                  return { target, json };
                }),
            )
          : await Promise.allSettled([
              (async () => {
                const params = new URLSearchParams({
                  pageNo: String(requestedPage),
                  numOfRows: String(PAGE_SIZE),
                  sidoCd,
                });

                if (query.trim()) {
                  params.set("query", query.trim());
                }

                const response = await fetch(`/api/hospitals?${params}`, {
                  signal: controller.signal,
                  cache: "no-store",
                });
                const json = (await response.json()) as SearchResponse;

                if (!response.ok || !json.ok) {
                  throw new Error(json.error || "병원 정보를 불러오지 못했습니다.");
                }

                return { target: { name: regionName, sidoCd }, json };
              })(),
            ]);

      const successfulResponses: Array<{ target: SearchTarget; json: SearchResponse }> = [];
      for (const result of responses) {
        if (result.status === "fulfilled") {
          successfulResponses.push(result.value);
        }
      }

      if (successfulResponses.length === 0 && nextViewMode !== "partners") {
        throw new Error("병원 정보를 불러오지 못했습니다.");
      }

      const mergedHospitals =
        nextViewMode === "partners"
          ? mergeHospitals(
              successfulResponses.flatMap(({ target, json }) =>
                (json.hospitals ?? []).filter((hospital) => isSameHospitalName(hospital.name, target.hospitalName ?? "")),
              ),
            )
          : mergeHospitals(successfulResponses.flatMap(({ json }) => json.hospitals ?? []));
      const visibleHospitals =
        nextViewMode === "partners"
          ? mergedHospitals.filter((hospital) => isPartnerHospital(hospital, nextPartnerTargets))
          : mergedHospitals;
      const totalCount =
        nextViewMode === "partners"
          ? visibleHospitals.length
          : successfulResponses.reduce((sum, { json }) => sum + (json.totalCount ?? 0), 0);

      setData({
        ok: true,
        error: undefined,
        totalCount,
        hospitals: visibleHospitals,
      });
      setStatusNotice(
        nextViewMode === "partners"
          ? "지역별 협약의료기관 조회가 완료되었어요"
          : "지역별 병원 조회가 완료되었어요",
      );
    } catch (caught) {
      if (controller.signal.aborted && requestRef.current !== controller) return;
      setData(null);
      setError(caught instanceof Error ? caught.message : "병원 정보를 불러오지 못했습니다.");
    } finally {
      window.clearTimeout(timeout);
      if (requestRef.current === controller) setLoading(false);
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current);
      }
      noticeTimerRef.current = window.setTimeout(() => {
        setStatusNotice(null);
        noticeTimerRef.current = null;
      }, 1800);
    }
  };

  useEffect(() => {
    setActiveViewMode(viewMode);
    setPartnerRegionFilter("all");
    setDraftQuery("");
    setActiveQuery("");
    setCurrentPage(1);
    void loadHospitals("", 1, { viewMode, partnerRegion: "all" });
    return () => {
      requestRef.current?.abort();
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
    // The active area changes whenever the selected region or sidebar mode changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sidoCd, regionName, viewMode]);

  const hospitals = data?.hospitals ?? [];
  const totalHospitals = activeViewMode === "partners" ? hospitals.length : data?.totalCount ?? hospitals.length;
  const totalPages = Math.max(1, Math.ceil(totalHospitals / PAGE_SIZE));
  const pagedHospitals = activeViewMode === "partners" ? hospitals.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE) : hospitals;

  const title =
    activeViewMode === "partners"
      ? partnerRegionFilter === "all"
        ? "협약의료기관만 모아보기"
        : `${partnerRegionFilter} 협약의료기관 모아보기`
      : `${regionName} 권역 의료기관 검색`;
  const description =
    activeViewMode === "partners"
      ? partnerRegionFilter === "all"
        ? "전북특별자치도와 전라남도의 협약의료기관만 따로 모아 보여드립니다."
        : `${partnerRegionFilter} 협약의료기관만 따로 모아 보여드립니다.`
      : "";
  const placeholder = activeViewMode === "partners" ? "협약의료기관명 또는 시 이름 검색" : `${regionName} 내 병원명 또는 시 이름 검색`;

  const submitSearch = () => {
    const query = draftQuery.trim();
    setActiveQuery(query);
    setCurrentPage(1);
    void loadHospitals(query, 1);
  };

  const movePage = (page: number) => {
    const nextPage = Math.min(Math.max(1, page), totalPages);
    setCurrentPage(nextPage);
    if (activeViewMode === "region") {
      void loadHospitals(activeQuery, nextPage);
    }
  };

  const openPartnerRegion = (nextRegion: "전북특별자치도" | "전라남도") => {
    setActiveViewMode("partners");
    setPartnerRegionFilter(nextRegion);
    setCurrentPage(1);
    void loadHospitals(activeQuery, 1, { viewMode: "partners", partnerRegion: nextRegion });
  };

  const selectPartnerRegion = (nextRegion: PartnerRegionFilter) => {
    setActiveViewMode("partners");
    setPartnerRegionFilter(nextRegion);
    setCurrentPage(1);
    void loadHospitals(activeQuery, 1, { viewMode: "partners", partnerRegion: nextRegion });
  };

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[28px] border border-white/70 bg-white/78 shadow-[0_18px_60px_rgba(26,31,28,0.08)] backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-[#e2e8e4] bg-[#f4f7f5] px-5 py-4">
          <div className="flex items-center gap-2 text-[#2e6f5e]">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-[#e8f4ef]">
              <SearchIcon />
            </span>
            <span className="text-[15px] font-bold">{title}</span>
          </div>
          <span className="rounded-full bg-[#e8f4ef] px-3 py-1 text-[11px] font-bold tracking-[0.16em] text-[#2e6f5e]">
            {activeViewMode === "partners" ? "PARTNER" : "HIRA API"}
          </span>
        </div>

        <div className="p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={draftQuery}
              onChange={(event) => setDraftQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  submitSearch();
                }
              }}
              placeholder={placeholder}
              className="h-14 w-full rounded-[22px] border-2 border-[#dbe2de] bg-[#fbfcfb] px-5 text-[17px] text-[#17322d] outline-none transition focus:border-[#2e6f5e] focus:bg-white"
            />
            <button
              type="button"
              onClick={submitSearch}
              disabled={loading}
              className="flex h-14 items-center justify-center gap-2 rounded-[22px] bg-[#2e6f5e] px-5 text-[15px] font-semibold text-white shadow-[0_12px_26px_rgba(46,111,94,0.28)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 sm:w-36"
            >
              <SearchIcon />
              검색
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-[#f7faf8] px-4 py-3">
            {description ? <p className="text-[13px] leading-6 text-[#5f6c68]">{description}</p> : <span className="sr-only">{regionName} 협약의료기관 필터</span>}
            <div className="flex flex-wrap items-center gap-2">
              {activeViewMode === "partners" ? (
                <>
                  <button
                    type="button"
                    onClick={() => selectPartnerRegion("all")}
                    className={`rounded-full px-4 py-2 text-[12px] font-semibold tracking-tight transition shadow-sm ${
                      partnerRegionFilter === "all"
                        ? "bg-[#173f35] text-white shadow-[0_10px_18px_rgba(23,63,53,0.18)]"
                        : "bg-white text-[#37534b] ring-1 ring-[#cfdad5] hover:bg-[#eef5f1]"
                    }`}
                  >
                    전체
                  </button>
                  {partnerRegions.map((region) => (
                    <button
                      key={region}
                      type="button"
                      onClick={() => selectPartnerRegion(region)}
                      className={`rounded-full px-4 py-2 text-[12px] font-semibold tracking-tight transition shadow-sm ${
                        partnerRegionFilter === region
                          ? "bg-[#2e6f5e] text-white shadow-[0_10px_18px_rgba(46,111,94,0.18)]"
                          : "bg-white text-[#37534b] ring-1 ring-[#cfdad5] hover:bg-[#eef5f1]"
                      }`}
                    >
                      {region === "전북특별자치도" ? "전북만" : "전남만"}
                    </button>
                  ))}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => openPartnerRegion(regionName as "전북특별자치도" | "전라남도")}
                  className="rounded-full bg-[#2e6f5e] px-4 py-2 text-[12px] font-semibold tracking-tight text-white shadow-[0_10px_18px_rgba(46,111,94,0.22)] transition hover:-translate-y-0.5 hover:bg-[#255f50]"
                >
                  {regionName === "전북특별자치도" ? "전북 협약만" : "전남 협약만"}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="divide-y divide-[#e8ece9]">
          {loading ? (
            <div className="px-5 py-6">
              <div className="flex items-center gap-3">
                <LoaderIcon />
                <div>
                  <p className="text-[14px] font-semibold text-[#6a7773]">병원 정보를 불러오는 중...</p>
                  <p className="mt-1 text-[13px] leading-6 text-[#7c8783]">의료기관 목록을 준비하고 있습니다.</p>
                </div>
              </div>
            </div>
          ) : statusNotice ? (
            <div className="px-5 py-6">
              <section className="rounded-[28px] border border-[#dce5e1] bg-white/80 p-5 shadow-sm backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f1f6f3] text-[#6a7974]">
                    <SearchIcon />
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold text-[#6a7773]">{statusNotice}</p>
                    <p className="mt-1 text-[13px] leading-6 text-[#7c8783]">잠시 후 병원 목록으로 이어서 보여드릴게요.</p>
                  </div>
                </div>
              </section>
            </div>
          ) : error ? (
            <div className="px-5 py-6">
              <p className="text-[14px] font-semibold text-[#6a7773]">조회에 실패했습니다.</p>
              <p className="mt-1 text-[13px] leading-6 text-[#c66a47]">{error}</p>
            </div>
          ) : pagedHospitals.length > 0 ? (
            pagedHospitals.map((hospital) => (
              <div key={`${hospital.name}-${hospital.phone}-${hospital.address}`} className="flex items-start justify-between gap-4 px-5 py-4 transition-colors hover:bg-[#f7faf8]">
                <div className="min-w-0">
                  <div className="mb-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onToggleFavorite?.({
                          id: `${isPartnerHospital(hospital, partnerTargets) ? "partner" : "region"}:${hospital.name}:${hospital.phone}`,
                          kind: isPartnerHospital(hospital, partnerTargets) ? "협약의료기관" : "권역 의료기관",
                          name: hospital.name,
                          subtitle: hospital.address,
                          phone: hospital.phone,
                        })
                      }
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
                        isFavorite?.(`${isPartnerHospital(hospital, partnerTargets) ? "partner" : "region"}:${hospital.name}:${hospital.phone}`)
                          ? "border-[#f2c14d] bg-[#fff7df] text-[#d89b1d]"
                          : "border-[#d9e2dd] bg-white text-[#8a9691] hover:border-[#c7d6cf] hover:text-[#2e6f5e]"
                      }`}
                      aria-label={`${hospital.name} 즐겨찾기`}
                    >
                      <StarIcon active={Boolean(isFavorite?.(`${isPartnerHospital(hospital, partnerTargets) ? "partner" : "region"}:${hospital.name}:${hospital.phone}`))} />
                    </button>
                    <HospitalBadge partner={isPartnerHospital(hospital, partnerTargets)} />
                  </div>
                  <h3 className="text-[16px] font-bold text-[#17322d]">{hospital.name}</h3>
                  <p className="mt-1 text-[14px] text-[#5f6c68]">{hospital.address}</p>
                  <p className="mt-1 text-[13px] text-[#2e6f5e]">{hospital.dept}</p>
                  <div className="mt-2 flex items-center gap-2 text-[13px] font-medium text-[#2e6f5e]">
                    <PhoneIcon />
                    {hospital.phone}
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <a
                    href={`tel:${hospital.phone.replace(/[^0-9+]/g, "")}`}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#d5e1dc] bg-white text-[#2e6f5e] shadow-sm"
                    aria-label={`${hospital.name} 전화 연결`}
                  >
                    <PhoneIcon />
                  </a>
                </div>
              </div>
            ))
          ) : (
            <div className="px-5 py-6">
              <p className="text-[14px] font-semibold text-[#6a7773]">검색 결과가 없습니다.</p>
              <p className="mt-1 text-[13px] leading-6 text-[#7c8783]">병원명이나 시 이름을 조금 더 구체적으로 입력해 보세요.</p>
            </div>
          )}
        </div>

        {!loading && !error && totalPages > 1 ? (
          <div className="flex items-center justify-between gap-3 border-t border-[#e8ece9] bg-[#fbfcfb] px-5 py-3">
            <button
              type="button"
              onClick={() => movePage(currentPage - 1)}
              disabled={currentPage === 1}
              className="rounded-xl border border-[#dbe2de] bg-white px-3 py-2 text-[13px] font-semibold text-[#42524d] disabled:cursor-not-allowed disabled:opacity-40"
            >
              이전
            </button>
            <span className="text-[13px] font-medium text-[#5f6c68]">
              {currentPage} / {totalPages} 페이지
            </span>
            <button
              type="button"
              onClick={() => movePage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="rounded-xl border border-[#dbe2de] bg-white px-3 py-2 text-[13px] font-semibold text-[#42524d] disabled:cursor-not-allowed disabled:opacity-40"
            >
              다음
            </button>
          </div>
        ) : null}
      </section>

    </div>
  );
}
