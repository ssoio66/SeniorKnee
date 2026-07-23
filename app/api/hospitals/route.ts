import { NextRequest, NextResponse } from "next/server";

type HiraHospital = {
  name: string;
  address: string;
  phone: string;
  dept: string;
  ykiho?: string;
};

const HIRA_TIMEOUT_MS = 12_000;

function asArray<T>(value: T | T[] | undefined | null): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function normalizeHospital(item: Record<string, unknown>): HiraHospital {
  const get = (...keys: string[]) => {
    for (const key of keys) {
      const value = item[key];
      if (typeof value === "string" && value.trim()) return value.trim();
    }
    return "";
  };

  return {
    name: get("yadmNm", "yadm_name", "name", "hospNm") || "병원명 정보 없음",
    address: get("addr", "address", "roadNmAddr", "addr1") || "주소 정보 없음",
    phone: get("telno", "telNo", "phone", "tel") || "전화번호 정보 없음",
    dept: get("clCdNm", "dgsbjt", "dept", "spclTreatDept", "clCd") || "진료 정보 없음",
    ykiho: get("ykiho", "yadmCd", "medicalCode") || undefined,
  };
}

export async function GET(request: NextRequest) {
  const serviceKey = process.env.HIRA_API_KEY;
  if (!serviceKey) {
    return NextResponse.json(
      { ok: false, error: "HIRA_API_KEY가 설정되지 않았습니다.", hospitals: [] },
      { status: 500 },
    );
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query")?.trim() ?? "";
  const pageNo = Math.max(1, Number(searchParams.get("pageNo") ?? "1") || 1);
  const numOfRows = Math.min(100, Math.max(1, Number(searchParams.get("numOfRows") ?? "100") || 100));
  const sidoCd = searchParams.get("sidoCd")?.trim() ?? "";

  const url = new URL("https://apis.data.go.kr/B551182/hospInfoServicev2/getHospBasisList");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), HIRA_TIMEOUT_MS);

  try {
    const fetchPage = async (targetPage: number, targetQuery = query) => {
      const targetUrl = new URL(url);
      targetUrl.searchParams.set("serviceKey", serviceKey);
      targetUrl.searchParams.set("pageNo", String(targetPage));
      targetUrl.searchParams.set("numOfRows", String(numOfRows));
      targetUrl.searchParams.set("_type", "json");
      if (sidoCd) targetUrl.searchParams.set("sidoCd", sidoCd);
      if (targetQuery) targetUrl.searchParams.set("yadmNm", targetQuery);

      const response = await fetch(targetUrl, {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: controller.signal,
      });
      const raw = await response.text();

      if (!response.ok) {
        throw new Error(`HIRA API 응답 오류: ${response.status}`);
      }

      let data: {
        response?: {
          header?: { resultCode?: string; resultMsg?: string };
          body?: { totalCount?: number | string; items?: { item?: Record<string, unknown> | Record<string, unknown>[] } };
        };
      };

      try {
        data = JSON.parse(raw) as typeof data;
      } catch {
        throw new Error("HIRA API가 JSON 형식의 응답을 반환하지 않았습니다.");
      }

      return {
        header: data.response?.header,
        totalCount: Number(data.response?.body?.totalCount ?? 0),
        hospitals: asArray(data.response?.body?.items?.item).map(normalizeHospital),
      };
    };

    const firstPage = await fetchPage(pageNo, query);
    let hospitals = firstPage.hospitals;
    let totalCount = firstPage.totalCount;

    if (query && hospitals.length === 0) {
      const fallbackPage = await fetchPage(pageNo, "");
      totalCount = fallbackPage.totalCount;
      hospitals = fallbackPage.hospitals.filter((hospital) => {
        const haystack = `${hospital.name} ${hospital.address} ${hospital.dept} ${hospital.phone}`.toLowerCase();
        return haystack.includes(query.toLowerCase());
      });
    }

    return NextResponse.json({
      ok: true,
      error: undefined,
      query,
      pageNo,
      numOfRows,
      totalCount,
      hospitals,
      source: { provider: "건강보험심사평가원", endpoint: "https://apis.data.go.kr/B551182/hospInfoServicev2", api: "getHospBasisList" },
      message: firstPage.header?.resultMsg ?? "NORMAL_SERVICE",
    });
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === "AbortError";
    return NextResponse.json(
      {
        ok: false,
        error: isTimeout
          ? "병원 조회 시간이 초과되었습니다. 잠시 후 다시 시도해 주세요."
          : "병원 정보 서비스에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.",
        hospitals: [],
      },
      { status: 504 },
    );
  } finally {
    clearTimeout(timeout);
  }
}
