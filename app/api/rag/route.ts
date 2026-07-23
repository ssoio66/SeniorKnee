import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

type Hospital = {
  name: string;
  address: string;
  phone: string;
  dept: string;
  partner?: boolean;
};

type CriteriaMatches = {
  age: { matched: boolean | null; detected: string };
  income: { matched: boolean | null; detected: string };
  disease: { matched: boolean | null; detected: string };
  limit: { matched: boolean | null; detected: string };
};

const REGION_CODES: Record<string, string> = {
  전북특별자치도: "350000",
  전라남도: "360000",
  전라북도: "350000",
  전북: "350000",
  전남: "360000",
};

const CITY_REGIONS: Record<string, { name: string; code: string }> = {
  전주: { name: "전북특별자치도", code: "350000" },
  군산: { name: "전북특별자치도", code: "350000" },
  익산: { name: "전북특별자치도", code: "350000" },
  정읍: { name: "전북특별자치도", code: "350000" },
  김제: { name: "전북특별자치도", code: "350000" },
  고창: { name: "전북특별자치도", code: "350000" },
  목포: { name: "전라남도", code: "360000" },
  여수: { name: "전라남도", code: "360000" },
  순천: { name: "전라남도", code: "360000" },
  고흥: { name: "전라남도", code: "360000" },
  강진: { name: "전라남도", code: "360000" },
  영광: { name: "전라남도", code: "360000" },
  해남: { name: "전라남도", code: "360000" },
  화순: { name: "전라남도", code: "360000" },
};

const PARTNER_NAMES = [
  "대자인병원",
  "새강병원",
  "전북대학교병원",
  "전주병원",
  "전주신세계정형외과병원",
  "호성전주병원",
  "정다운병원",
  "믿음정형외과의원",
  "익산나은병원",
  "익산병원",
  "정읍한국병원",
  "김제우석병원",
  "고창종합병원",
  "목포시의료원",
  "박철홍정형외과",
  "세안종합병원",
  "여수애양병원",
  "여수중앙병원",
  "여수한국병원",
  "한마음의료재단",
  "여수제일병원",
  "순천에스병원",
  "녹동현대병원",
  "강진의료원",
  "영광종합병원",
  "해남우리종합병원",
  "화순중앙병원",
];

// 사업 안내 원문은 화면에 그대로 노출하지 않고, 질문 판별과 Gemini 근거 문맥으로만 사용한다.
const SUPPORT_POLICY_CONTEXT = `
[내부 판별 기준: 노인 무릎인공관절 수술지원사업]
- 대상: 만 60세 이상 저소득층 노인. 소득 범위는 국민기초생활보장법상 수급자·차상위계층 및 한부모가족지원법상 지원대상자.
- 대상 질환: 건강보험급여 인공관절치환술(슬관절) 인정기준에 준하는 질환.
- 적용 판단 참고: 3개월 이상 보존적 요법에도 통증·기능저하가 지속되고, 영상검사에서 관절연골 소실이 확인되는 골관절염 등 의학적 수술 필요성이 있는 경우를 포함한다. 연령대별 Kellgren-Lawrence 등급, 인대손상에 따른 불안정성, 고도 강직, 다발성 관절염, 골괴사 등은 의료진 판단 자료다.
- 제한 참고: 활동성 감염증, 성장기 아동, 수술 후 보행·재활이 어려울 것으로 예상되는 경우는 지원 판단에서 제외될 수 있다.
- 지원 범위: 본인부담금에 해당하는 검사비·진료비·수술비. 한쪽 무릎 기준 120만원 한도 실비 지원.
- 지원 제외 참고: 간병비, 상급병실료, 선택진료비, 보호자 식대, 제증명료, 수술과 무관한 비용, 대상자 선정 전 발생 비용, 동반치료비 등.
- 중복지원: 실손보험 또는 다른 기관 의료비 지원과 중복되면 선정 취소, 참여 제한, 지원금 환수 등의 조치가 있을 수 있다.
- 신청: 수술 전 전국 보건소에 연중 수시 신청하며 방문 또는 우편 제출이 가능하다. 본인·가족·관계인·담당 공무원 등이 신청할 수 있고 예산 소진 시 조기 마감될 수 있다.
- 구비서류: 무릎관절증 의료지원 신청서, 개인정보 수집·이용 및 제공 동의서, 수술명 기재 진단서(소견서), 최근 1개월 이내 수급자·차상위·한부모 증명서, 행정정보 공동이용 사전동의서.
- 최종 대상 여부와 수술 필요성은 관할 보건소 및 의료기관 확인이 필요하다.
`;

function asArray<T>(value: T | T[] | undefined | null): T[] {
  return value ? (Array.isArray(value) ? value : [value]) : [];
}

function text(item: Record<string, unknown>, ...keys: string[]) {
  for (const key of keys) {
    const value = item[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "정보 없음";
}

function normalizeHospital(item: Record<string, unknown>): Hospital {
  return {
    name: text(item, "yadmNm", "yadm_name", "name", "hospNm"),
    address: text(item, "addr", "address", "roadNmAddr", "addr1"),
    phone: text(item, "telno", "telNo", "phone", "tel"),
    dept: text(item, "clCdNm", "dgsbjt", "dept", "spclTreatDept", "clCd"),
  };
}

function findRegion(question: string) {
  const entry = Object.entries(REGION_CODES).find(([name]) => question.includes(name));
  if (entry) return { name: entry[0], code: entry[1] };

  const city = Object.entries(CITY_REGIONS).find(([name]) => question.includes(name));
  return city ? city[1] : null;
}

function findAge(question: string) {
  const exactAgeMatch = question.match(/(?:만\s*)?(\d{2,3})\s*(?:세|살)/);
  if (exactAgeMatch) return Number(exactAgeMatch[1]);

  const decadeMatch = question.match(/(\d{2})\s*대/);
  if (decadeMatch) return Number(decadeMatch[1]);

  const koreanAgeEntries: Array<[RegExp, number]> = [
    [/육십\s*대|예순\s*대|육십/, 60],
    [/칠십\s*대|일흔\s*대|칠십/, 70],
    [/팔십\s*대|여든\s*대|팔십/, 80],
    [/구십\s*대|아흔\s*대|구십/, 90],
  ];
  const koreanAge = koreanAgeEntries.find(([pattern]) => pattern.test(question));
  return koreanAge ? koreanAge[1] : null;
}

function findIncludedTerms(question: string, terms: string[]) {
  return terms.filter((term) => question.includes(term));
}

function detectCriteriaMatches(question: string, age: number | null): CriteriaMatches {
  const incomeTerms = findIncludedTerms(question, [
    "기초생활수급자",
    "기초수급",
    "수급자",
    "차상위",
    "한부모",
    "저소득",
    "의료급여",
  ]);
  const diseaseTerms = findIncludedTerms(question, [
    "무릎",
    "인공관절",
    "슬관절",
    "관절염",
    "골관절염",
    "퇴행성",
    "류마티스",
    "류마토이드",
    "통증",
    "기능저하",
    "치환술",
  ]);
  const limitTerms = findIncludedTerms(question, ["지원금", "수술비", "진료비", "검사비", "비용", "한도", "120만원", "실비"]);

  return {
    age: {
      matched: age === null ? null : age >= 60,
      detected: age === null ? "" : `만 ${age}세`,
    },
    income: {
      matched: incomeTerms.length > 0 ? true : null,
      detected: incomeTerms.join(", "),
    },
    disease: {
      matched: diseaseTerms.length > 0 ? true : null,
      detected: diseaseTerms.join(", "),
    },
    limit: {
      matched: limitTerms.length > 0 ? true : null,
      detected: limitTerms.join(", "),
    },
  };
}

function buildFallbackAnswer(question: string, age: number | null) {
  if (question.includes("신청") || question.includes("서류") || question.includes("접수")) {
    return "수술 전 전국 보건소에 방문 또는 우편으로 신청할 수 있습니다. 신청서, 수술명 기재 진단서(소견서), 자격 증명서와 동의서 등이 필요하며, 최종 접수 가능 여부는 관할 보건소에 확인해 주세요.";
  }

  if (question.includes("지원금") || question.includes("수술비") || question.includes("한도") || question.includes("비용")) {
    return "지원 범위는 본인부담금에 해당하는 검사비·진료비·수술비이며, 한쪽 무릎 기준 120만원 한도 실비 지원입니다. 간병비와 상급병실료 등 제외 항목 및 다른 지원과의 중복 여부를 함께 확인해야 합니다.";
  }

  if (age === null) {
    return "지원 대상은 만 60세 이상 저소득층 노인입니다. 질문에 연령과 소득 유형, 무릎 질환 상태를 함께 적으면 기준을 더 정확히 확인할 수 있습니다.";
  }

  return age >= 60
    ? `입력하신 만 ${age}세는 연령 기준(만 60세 이상)에 해당합니다. 소득 기준과 건강보험급여 인공관절치환술(슬관절) 인정기준, 중복지원 여부는 관할 보건소와 의료기관에서 함께 확인해야 합니다.`
    : `입력하신 만 ${age}세는 현재 안내 기준인 만 60세 이상에 해당하지 않습니다. 최종 판단은 관할 보건소에서 확인해 주세요.`;
}

function isPartner(name: string) {
  return PARTNER_NAMES.some((partner) => name.includes(partner) || partner.includes(name));
}

async function generateGeminiAnswer({
  question,
  criteria,
  criteriaMatches,
  hospitals,
  fallbackAnswer,
}: {
  question: string;
  criteria: { age: string; income: string; disease: string; limit: string };
  criteriaMatches: CriteriaMatches;
  hospitals: Hospital[];
  fallbackAnswer: string;
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fallbackAnswer;

  const ai = new GoogleGenAI({ apiKey });
  const prompt = `
사용자 질문:
${question}

확인된 지원 기준:
- 연령: ${criteria.age}
- 소득: ${criteria.income}
- 질환: ${criteria.disease}
- 지원한도: ${criteria.limit}

내부 사업 기준 문맥(원문 전체를 사용자 화면에 출력하지 말고 답변 근거로만 사용):
${SUPPORT_POLICY_CONTEXT}

사용자 질문에서 감지된 조건 단서:
${JSON.stringify(criteriaMatches, null, 2)}

확인된 병원정보:
${JSON.stringify(hospitals, null, 2)}

규칙:
- 제공된 자료에 없는 내용은 추측하지 마세요.
- 병원명, 주소, 전화번호는 원본 그대로 유지하세요.
- 지원 가능 여부는 최종 확정이 아닌 가능성으로 표현하세요.
- 관할 보건소 확인이 필요하다는 안내를 포함하세요.
- 답변은 한국어로 작성하고, 사용자가 바로 이해할 수 있게 짧은 문단으로 정리하세요.
`;

  try {
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
      contents: prompt,
    });
    return response.text?.trim() || fallbackAnswer;
  } catch {
    return fallbackAnswer;
  }
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { question?: unknown } | null;
  const question = typeof body?.question === "string" ? body.question.trim() : "";

  if (!question) {
    return NextResponse.json({ ok: false, error: "질문을 입력해 주세요." }, { status: 400 });
  }

  const region = findRegion(question);
  const age = findAge(question);
  const serviceKey = process.env.HIRA_API_KEY;
  let hospitals: Hospital[] = [];
  let hospitalError = "";

  if (region && serviceKey) {
    const url = new URL("https://apis.data.go.kr/B551182/hospInfoServicev2/getHospBasisList");
    url.searchParams.set("serviceKey", serviceKey);
    url.searchParams.set("pageNo", "1");
    url.searchParams.set("numOfRows", "10");
    url.searchParams.set("_type", "json");
    url.searchParams.set("sidoCd", region.code);

    const city = question.match(/([가-힣]+시|[가-힣]+군)/)?.[1];
    if (city) url.searchParams.set("yadmNm", city);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(url, { cache: "no-store", signal: controller.signal });
      if (!response.ok) throw new Error(String(response.status));
      const data = (await response.json()) as {
        response?: { body?: { items?: { item?: Record<string, unknown> | Record<string, unknown>[] } } };
      };
      hospitals = asArray(data.response?.body?.items?.item)
        .map(normalizeHospital)
        .map((hospital) => ({ ...hospital, partner: isPartner(hospital.name) }));
    } catch {
      hospitalError = "HIRA 병원정보서비스를 잠시 불러오지 못했습니다.";
    } finally {
      clearTimeout(timeout);
    }
  } else if (region && !serviceKey) {
    hospitalError = "HIRA_API_KEY가 설정되지 않았습니다.";
  }

  const supportAnswer = buildFallbackAnswer(question, age);
  const criteria = {
    age: "만 60세 이상 저소득층 노인",
    income: "기초생활수급자, 차상위계층, 한부모가족지원법 대상자",
    disease: "건강보험급여 인공관절치환술(슬관절) 인정기준에 준하는 질환",
    limit: "한쪽 무릎 기준 120만원 한도 실비 지원",
  };
  const criteriaMatches = detectCriteriaMatches(question, age);
  const answer = await generateGeminiAnswer({
    question,
    criteria,
    criteriaMatches,
    hospitals,
    fallbackAnswer: supportAnswer,
  });

  return NextResponse.json({
    ok: true,
    question,
    region: region ? { name: region.name, code: region.code } : null,
    age,
    answer,
    criteria,
    criteriaMatches,
    hospitals,
    hospitalError,
    partnerHospitals: hospitals.filter((hospital) => isPartner(hospital.name)),
    source: "2026 노인보건복지사업안내 및 HIRA 병원정보서비스",
  });
}
