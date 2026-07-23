import { NextRequest, NextResponse } from "next/server";

type HealthCenter = {
  region: string;
  category: string;
  name: string;
  address: string;
  phone: string;
};

type HealthCenterApiResponse = {
  data?: Record<string, unknown>[];
  currentCount?: number;
  matchCount?: number;
  totalCount?: number;
  response?: {
    body?: {
      items?: {
        item?: Record<string, unknown> | Record<string, unknown>[];
      };
    };
  };
};

// "전북특별자치도 보건소 현황" 공공데이터포털 데이터셋
const API_URL = "https://api.odcloud.kr/api/3081361/v1/uddi:4427f2b7-773c-446a-9ba4-ddc474a66d0b_201704041045";
const DEFAULT_PAGE_SIZE = 1000;
const TIMEOUT_MS = 12_000;
const JEONBUK_SIGUNS = new Set([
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
]);

function normalizeText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function asArray<T>(value: T | T[] | undefined | null): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function getHealthCenterApiConfig(configuredValue: string) {
  const value = configuredValue.trim();

  // Accept either the service key itself or the full public-data URL supplied in .env.
  if (value.startsWith("http://") || value.startsWith("https://")) {
    const configuredUrl = new URL(value);
    const serviceKey = configuredUrl.searchParams.get("serviceKey")?.trim() ?? "";

    return {
      apiUrl: `${configuredUrl.origin}${configuredUrl.pathname}`,
      serviceKey,
    };
  }

  return { apiUrl: API_URL, serviceKey: value };
}

function findRegion(...values: unknown[]) {
  const searchable = values.map(normalizeText).join(" ");
  return [...JEONBUK_SIGUNS].find((sigun) => searchable.includes(sigun)) ?? "";
}

function normalizeCenter(item: Record<string, unknown>): HealthCenter {
  const name = normalizeText(item["보건소명"] ?? item["기관명"] ?? item["name"] ?? item["centerNm"]);
  const address = normalizeText(item["도로명주소"] ?? item["주소"] ?? item["address"] ?? item["roadAddr"]);
  // 이 데이터셋은 시군명 열을 제공하지 않아 보건소명/주소에서 시군을 판별한다.
  const region = normalizeText(item["시군명"] ?? item["sigunNm"] ?? item["sigun_name"]) || findRegion(name, address);
  const category =
    normalizeText(item["분류"] ?? item["category"] ?? item["type"]) ||
    (name.includes("보건의료원") ? "보건의료원" : "보건소");
  const phone = normalizeText(item["전화번호"] ?? item["연락처"] ?? item["phone"] ?? item["telNo"]);

  return {
    region,
    category,
    name,
    address,
    phone,
  };
}

export async function GET(request: NextRequest) {
  const configuredValue = process.env.JEONBUK_HEALTH_CENTER_API_KEY;
  const config = configuredValue ? getHealthCenterApiConfig(configuredValue) : null;
  const serviceKey = config?.serviceKey;
  if (!serviceKey) {
    return NextResponse.json(
      { ok: false, error: "JEONBUK_HEALTH_CENTER_API_KEY가 설정되지 않았습니다.", centers: [] },
      { status: 500 },
    );
  }

  const { searchParams } = new URL(request.url);
  const region = searchParams.get("region")?.trim() ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const perPage = Math.min(1000, Math.max(1, Number(searchParams.get("perPage") ?? String(DEFAULT_PAGE_SIZE)) || DEFAULT_PAGE_SIZE));
  const debug = searchParams.get("debug") === "1";
  const regionFilter = JEONBUK_SIGUNS.has(region) ? region : "";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    let rawItems: Record<string, unknown>[] = [];
    let data: HealthCenterApiResponse | null = null;
    const requestVariants = [{ page, perPage }];

    for (const params of requestVariants) {
      const url = new URL(config?.apiUrl ?? API_URL);
      url.searchParams.set("serviceKey", serviceKey);
      url.searchParams.set("page", String(params.page));
      url.searchParams.set("perPage", String(params.perPage));

      const response = await fetch(url, {
        cache: "no-store",
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      const raw = await response.text();

      if (!response.ok) {
        continue;
      }

      try {
        data = JSON.parse(raw) as HealthCenterApiResponse;
      } catch {
        continue;
      }

      const rootItems = asArray(data?.data);
      const nestedItems = asArray(data?.response?.body?.items?.item);
      rawItems = rootItems.length ? rootItems : nestedItems;
      if (rawItems.length > 0) break;
    }

    const rootKeys = Object.keys(data ?? {});
    if (rawItems.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error: "JEONBUK_HEALTH_CENTER_API_KEY로 보건소 데이터를 불러오지 못했습니다.",
          centers: [],
        },
        { status: 502 },
      );
    }

    const apiData = data ?? {};
    const allCenters = rawItems.map(normalizeCenter).filter((item) => item.region && item.name);
    const filtered = regionFilter ? allCenters.filter((item) => item.region === regionFilter) : allCenters;

    const primaryCenter =
      filtered.find((item) => item.category.includes("보건소")) ??
      filtered[0] ??
      null;

    return NextResponse.json({
      ok: true,
      region,
      totalCount: Number(apiData.totalCount ?? apiData.matchCount ?? allCenters.length),
      matchedCount: filtered.length,
      currentCount: Number(apiData.currentCount ?? filtered.length),
      primaryCenter,
      centers: filtered,
      source: {
        provider: "전북특별자치도",
        dataset: "전북특별자치도_보건소 현황",
        endpoint: API_URL,
        mode: "api",
        fallback: false,
      },
      request: {
        page,
        pageNo: page,
        perPage,
      },
      ...(debug
        ? {
            debug: {
              rootKeys,
              rawCount: rawItems.length,
              sampleKeys: rawItems[0] ? Object.keys(rawItems[0]).slice(0, 20) : [],
              sampleItem: rawItems[0] ?? null,
              sourceMode: "api",
            },
          }
        : null),
    });
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === "AbortError";
    return NextResponse.json(
      {
        ok: false,
        error: isTimeout
          ? "전북 보건소 조회가 시간 초과되었습니다. 잠시 후 다시 시도해 주세요."
          : "전북 보건소 데이터에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.",
        centers: [],
      },
      { status: 504 },
    );
  } finally {
    clearTimeout(timeout);
  }
}
