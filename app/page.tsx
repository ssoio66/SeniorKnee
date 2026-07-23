"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

import HospitalSearchPanel from "./components/HospitalSearchPanel";
import RegionHealthCenterPanel from "./components/RegionHealthCenterPanel";

type RegionOption = {
  name: string;
  sidoCd: string;
};

type HospitalViewMode = "region" | "partners";
type AccessibilitySettings = {
  largeText: boolean;
  highContrast: boolean;
};

const ACCESSIBILITY_STORAGE_KEY = "senior-knee-accessibility";
const APPLICATION_FORM_DOWNLOAD_PATH = "/downloads/knee-medical-support-application-2026.hwp";

const regionOptions: RegionOption[] = [
  { name: "전북특별자치도", sidoCd: "350000" },
  { name: "전라남도", sidoCd: "360000" },
];

type IconProps = {
  className?: string;
};

function Icon({
  children,
  className = "h-5 w-5",
}: Readonly<{ children: React.ReactNode } & IconProps>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

function MenuIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </Icon>
  );
}

function PlusIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </Icon>
  );
}

function HistoryIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
      <path d="M12 7v5l3 2" />
    </Icon>
  );
}

function MapPinIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 21s6-5.6 6-11a6 6 0 1 0-12 0c0 5.4 6 11 6 11Z" />
      <circle cx="12" cy="10" r="2.2" />
    </Icon>
  );
}

function SettingsIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 8.7a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6Z" />
      <path d="M19.4 15a8.8 8.8 0 0 0 .1-6l-2 .4a7.4 7.4 0 0 0-1.4-1.4l.4-2a8.8 8.8 0 0 0-6-.1l-.4 2a7.4 7.4 0 0 0-1.4 1.4l-2-.4a8.8 8.8 0 0 0-.1 6l2-.4a7.4 7.4 0 0 0 1.4 1.4l-.4 2a8.8 8.8 0 0 0 6 .1l.4-2a7.4 7.4 0 0 0 1.4-1.4Z" />
    </Icon>
  );
}

function GavelIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M14.5 3.5 20.5 9.5" />
      <path d="M13 5 19 11" />
      <path d="M3.5 20.5 8 16" />
      <path d="M7.5 16.5 12 12" />
      <path d="M10.5 9.5 14.5 5.5 18.5 9.5 14.5 13.5Z" />
      <path d="M8 16h5" />
    </Icon>
  );
}

function TextIncreaseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 5h8" />
      <path d="M8 5v14" />
      <path d="M6 19h4" />
      <path d="M14 9h6" />
      <path d="M17 6v6" />
    </Icon>
  );
}

function ContrastIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a9 9 0 0 1 0 18Z" />
    </Icon>
  );
}

function StethoscopeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 4v6a6 6 0 0 0 12 0V4" />
      <path d="M6 10v2a6 6 0 0 0 12 0v-2" />
      <circle cx="18" cy="18" r="2.2" />
      <circle cx="6" cy="18" r="2.2" />
    </Icon>
  );
}

function DocumentIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7 3h7l5 5v13H7z" />
      <path d="M14 3v5h5" />
      <path d="M9 12h6" />
      <path d="M9 16h6" />
    </Icon>
  );
}

function DownloadIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 4v10" />
      <path d="m8 10 4 4 4-4" />
      <path d="M5 20h14" />
    </Icon>
  );
}

function HospitalIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 21h16" />
      <path d="M8 21V7l4-3 4 3v14" />
      <path d="M10 14h4" />
      <path d="M12 12v4" />
    </Icon>
  );
}

function InfoIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 10.5v5" />
      <path d="M12 7.5h.01" />
    </Icon>
  );
}

function CheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m20 6-11 11-5-5" />
    </Icon>
  );
}

function AlertIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 4 2.5 20h19L12 4Z" />
      <path d="M12 9v4" />
      <path d="M12 16h.01" />
    </Icon>
  );
}

function PhoneIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5.2 4.8 8.7 8.3l-1.7 2.1a12 12 0 0 0 6.6 6.6l2.1-1.7 3.5 3.5-1.8 2.2c-1 .9-2.4 1.2-3.7.8-7.2-2-12.8-7.6-14.8-14.8-.4-1.3-.1-2.7.8-3.7Z" />
    </Icon>
  );
}

function ArrowUpIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m6 12 6-6 6 6" />
      <path d="M12 18V6" />
    </Icon>
  );
}

function ChevronRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m9 6 6 6-6 6" />
    </Icon>
  );
}

function CloseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m7 7 10 10" />
      <path d="m17 7-10 10" />
    </Icon>
  );
}

function StarIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9Z" />
    </Icon>
  );
}

function KneeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 3.5h2.2c2.6 0 4.7 1.8 5.1 4.4l.3 2" />
      <circle cx="14.8" cy="11.9" r="2" />
      <path d="M15.7 13.7c-.7 1.1-1.8 1.9-3.1 2.1l-2.2.4" />
      <path d="m10.4 16.2-1.7 4.3" />
      <path d="m13.2 15.5 3 5" />
    </Icon>
  );
}

type QuickQuestionKey = "eligibility" | "process" | "limit";

type QuickQuestion = {
  key: QuickQuestionKey;
  label: string;
};

type QuickAnswerContent = {
  title: string;
  subtitle: string;
  badgeLabel?: string;
  badgeValue?: string;
  reference?: string;
};

type SummaryCard = {
  title: string;
  desc: string;
  accent: string;
};

type DetailSection = {
  label: string;
  lines: string[];
};

type RagResult = {
  question: string;
  region: { name: string; code: string } | null;
  age: number | null;
  answer: string;
  criteria: { age: string; income: string; disease: string; limit: string };
  criteriaMatches?: Record<"age" | "income" | "disease" | "limit", { matched: boolean | null; detected: string }>;
  hospitals: Array<{ name: string; address: string; phone: string; dept: string; partner?: boolean }>;
  hospitalError?: string;
  source: string;
};

type ConsultationItem = {
  id: string;
  question: string;
  summary: string;
  result: RagResult;
};

type FavoriteItem = {
  id: string;
  kind: "권역 의료기관" | "협약의료기관" | "관할 보건소";
  name: string;
  subtitle: string;
  phone?: string;
};

const quickQuestions: QuickQuestion[] = [
  { key: "eligibility", label: "지원 대상인지 알고 싶어요" },
  { key: "process", label: "신청 절차는 어떻게 되나요" },
  { key: "limit", label: "지원금 한도는 얼마인가요" },
];

const quickAnswerContent: Record<QuickQuestionKey, QuickAnswerContent> = {
  eligibility: {
    title: "지원 대상 가능성 높음",
    subtitle: "자격요건을 빠르게 확인해드릴게요.",
    reference: "2026 노인보건복지사업안내 - 지원대상 및 범위",
  },
  process: {
    title: "신청 절차 안내",
    subtitle: "5단계 흐름으로 한눈에 정리해드릴게요.",
    badgeLabel: "총 단계",
    badgeValue: "5단계",
  },
  limit: {
    title: "지원금 한도 안내",
    subtitle: "수술비 지원 범위와 제외 항목을 정리했습니다.",
    badgeLabel: "지원 한도",
    badgeValue: "120만원",
  },
};

const criteriaMatchText = {
  matched: "질문에서 부합 확인",
  unmatched: "기준 재확인 필요",
  unknown: "추가 확인 필요",
};

function getCriteriaMatchState(match?: { matched: boolean | null; detected: string }) {
  if (!match || match.matched === null) return "unknown";
  return match.matched ? "matched" : "unmatched";
}

const eligibilityDetailCards = [
  {
    title: "연령",
    desc: "만 60세 이상 저소득층 노인",
    accent: "bg-[#e6f4ee] text-[#2e6f5e]",
  },
  {
    title: "소득수준",
    desc: "기초생활수급자, 차상위계층, 한부모가족지원법 대상자",
    accent: "bg-[#fff4e9] text-[#c97b3c]",
  },
  {
    title: "질환확인",
    desc: "건강보험급여 인공관절치환술(슬관절) 인정기준에 준하는 질환",
    accent: "bg-[#e6f4ee] text-[#2e6f5e]",
  },
];

const limitDetailCards: SummaryCard[] = [
  {
    title: "지원범위",
    desc: "본인부담금에 해당하는 검사비, 진료비 및 수술비",
    accent: "bg-[#e6f4ee] text-[#2e6f5e]",
  },
  {
    title: "지원한도",
    desc: "한쪽 무릎 기준 120만원 한도 실비 지원",
    accent: "bg-[#fff4e9] text-[#c97b3c]",
  },
  {
    title: "중복지원",
    desc: "실손 보험금이나 타기관 지원과 중복 수령 시 제한",
    accent: "bg-[#f0f3f2] text-[#5b6763]",
  },
];

const limitDetailSections: DetailSection[] = [
  {
    label: "지원 제외",
    lines: [
      "간병비, 상급병실료, 선택진료비, 보호자 식대, 제증명료",
      "무릎인공관절수술과 관련이 없는 검사비, 치료비, 입원료 등",
      "지원대상자 선정 전 발생한 검사비, 진료비 및 수술비",
      "동반치료비",
    ],
  },
  {
    label: "중복지원 제외",
    lines: [
      "노인 무릎인공관절수술 지원사업의 지원 대상자로 의료비 지원을 받은 경우",
      "실손 보험금 수령 및 기타 타기관과의 지원 중복 수령이 발생한 경우",
      "중복 지원 시 지원 선정 취소, 향후 참여 제한, 지원금 환수 조치 등의 불이익이 있을 수 있음",
    ],
  },
];

const processSteps = [
  {
    step: "1",
    title: "진단서 발급",
    desc: "수술이 필요한 무릎 상태를 확인받고 진단서를 준비합니다.",
    actor: "의료기관",
  },
  {
    step: "2",
    title: "신청/접수",
    desc: "전국지역 보건소 사회복지담당 공무원, 본인, 가족, 그 밖의 관계인이 신청할 수 있습니다.",
    actor: "보건소",
  },
  {
    step: "3",
    title: "선정/통보",
    desc: "재단이 심사 후 보건소와 병원, 대상자에게 지원대상 선정 여부를 통보합니다.",
    actor: "재단",
  },
  {
    step: "4",
    title: "선정자 수술",
    desc: "선정 통보를 받은 뒤 2개월 이내에 수술을 진행합니다.",
    actor: "대상자",
  },
  {
    step: "5",
    title: "수술비 지원",
    desc: "퇴원 시 의료기관이 차감 정산하고, 퇴원 후 10일 이내 재단에 청구합니다.",
    actor: "의료기관",
  },
];

const hospitals = [
  {
    name: "전주 예수병원",
    address: "전주시 완산구 서원로 365",
    phone: "063-230-8114",
    dept: "정형외과 · 재활의학과",
  },
  {
    name: "전북대학교병원",
    address: "전주시 덕진구 건지로 20",
    phone: "063-250-1114",
    dept: "정형외과 · 내과",
  },
  {
    name: "대자인병원",
    address: "전주시 덕진구 견훤로 390",
    phone: "063-240-2000",
    dept: "정형외과 · 영상의학과",
  },
];

function Pill({
  children,
  active = false,
  onClick,
  disabled = false,
}: Readonly<{
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}>) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-[15px] font-medium transition-all duration-200 disabled:cursor-default disabled:opacity-55 ${
        active
          ? "border-[#2e6f5e] bg-[#e8f4ef] text-[#17483e] shadow-sm"
          : "border-[#d9ded9] bg-white/80 text-[#2d3432] hover:-translate-y-0.5 hover:border-[#b6c4bf] hover:bg-white"
      }`}
    >
      <span className="min-w-0 flex-1">{children}</span>
      <ChevronRightIcon className={active ? "h-4 w-4 text-[#2e6f5e]" : "h-4 w-4 text-[#7a8580]"} />
    </button>
  );
}

function ConsultationPill({
  label,
  item,
  active,
  onClick,
  onDelete,
}: Readonly<{
  label: string;
  item: ConsultationItem | null;
  active?: boolean;
  onClick?: () => void;
  onDelete?: () => void;
}>) {
  return (
    <div className="relative">
      <Pill active={active} onClick={onClick} disabled={!item}>
        <span className="block truncate pr-7 text-[14px] font-semibold">{label}</span>
        <span className="mt-0.5 block truncate pr-7 text-[12px] font-medium text-[#6a7773]">
          {item?.summary ?? "질문을 입력하면 요약됩니다"}
        </span>
      </Pill>
      {item ? (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDelete?.();
          }}
          className="absolute right-9 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#7a8580] ring-1 ring-[#d4ddd9] transition hover:bg-white hover:text-[#42524d]"
          aria-label={`${label} 삭제`}
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  );
}

function FavoritePill({
  item,
  onDelete,
}: Readonly<{
  item: FavoriteItem;
  onDelete?: () => void;
}>) {
  return (
    <div className="relative rounded-2xl border border-[#d9ded9] bg-white/90 px-4 py-3 shadow-sm">
      <p className="pr-8 text-[13px] font-semibold text-[#2e6f5e]">{item.kind}</p>
      <p className="mt-1 pr-8 text-[14px] font-bold text-[#17322d]">{item.name}</p>
      <p className="mt-1 pr-8 text-[12px] leading-5 text-[#6a7773]">{item.subtitle}</p>
      {item.phone ? <p className="mt-2 text-[12px] font-medium text-[#2e6f5e]">{item.phone}</p> : null}
      <button
        type="button"
        onClick={onDelete}
        className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#7a8580] ring-1 ring-[#d4ddd9] transition hover:bg-white hover:text-[#42524d]"
        aria-label={`${item.name} 즐겨찾기 삭제`}
      >
        <CloseIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function buildConsultationSummary(question: string, result: RagResult) {
  const normalizedQuestion = question
    .replace(/\s+/g, " ")
    .replace(/[?!？！，,。.]$/g, "")
    .trim();
  const city = normalizedQuestion.match(/([가-힣]+시|[가-힣]+군)/)?.[1] ?? "";
  const ageText = result.age ? `만 ${result.age}세` : "";
  const topicSuffixes = [
    { terms: ["기초생활수급자", "수급자"], suffix: "가능 여부" },
    { terms: ["차상위"], suffix: "가능 여부" },
    { terms: ["한부모"], suffix: "가능 여부" },
    { terms: ["협약", "협약"], suffix: "협약의료기관 확인" },
    { terms: ["병원", "의료기관"], suffix: "병원 확인" },
    { terms: ["지원금", "수술비", "비용", "한도"], suffix: "지원금 확인" },
    { terms: ["신청", "서류", "절차", "접수"], suffix: "신청 절차 확인" },
    { terms: ["보건소"], suffix: "보건소 확인" },
    { terms: ["대상", "자격", "가능"], suffix: "지원 대상 확인" },
  ];
  const suffix = topicSuffixes.find(({ terms }) => terms.some((term) => normalizedQuestion.includes(term)))?.suffix;
  const subject = normalizedQuestion
    .replace(/^(우리\s*)?(아버지|어머니|부모님|할머니|할아버지|제가|저는|나는|나|환자|대상자)(가|이|는|은)?\s*/g, "")
    .replace(/(인데|인데요|인데,|인데요,|인데 궁금해요|궁금해요|궁금합니다)$/g, "")
    .replace(/(알려\s*주세요|알려줘|확인해\s*주세요|확인해줘|추천해\s*주세요|추천해줘|가능한지|가능할까요|가능한가요|되나요|인가요|인가)$/g, "")
    .replace(/도\s+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const summaryParts = [city, ageText, subject].filter(Boolean);
  const naturalSummary = summaryParts.join(" · ");
  const withSuffix = suffix && subject && !subject.includes(suffix) ? `${naturalSummary} ${suffix}` : naturalSummary;
  const fallbackSummary = normalizedQuestion || "상담 내용";
  const summary = withSuffix || fallbackSummary;

  return summary.length > 34 ? `${summary.slice(0, 34)}...` : summary;
}

function SectionCard({
  children,
  className = "",
}: Readonly<{
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <section
      className={`rounded-[28px] border border-white/70 bg-white/78 p-5 shadow-[0_18px_60px_rgba(26,31,28,0.08)] backdrop-blur-xl ${className}`}
    >
      {children}
    </section>
  );
}

export default function Home() {
  const ragResultRef = useRef<HTMLElement | null>(null);
  const favoriteSectionRef = useRef<HTMLElement | null>(null);
  const [selectedHospitalRegion, setSelectedHospitalRegion] = useState<RegionOption>(regionOptions[0]);
  const [selectedHospitalView, setSelectedHospitalView] = useState<HospitalViewMode>("region");
  const [selectedQuickQuestion, setSelectedQuickQuestion] = useState<QuickQuestionKey>("eligibility");
  const [question, setQuestion] = useState("");
  const [ragResult, setRagResult] = useState<RagResult | null>(null);
  const [ragLoading, setRagLoading] = useState(false);
  const [ragError, setRagError] = useState("");
  const [currentConsultation, setCurrentConsultation] = useState<ConsultationItem | null>(null);
  const [previousConsultations, setPreviousConsultations] = useState<ConsultationItem[]>([]);
  const [selectedConsultationId, setSelectedConsultationId] = useState<string | null>(null);
  const [favoriteItems, setFavoriteItems] = useState<FavoriteItem[]>([]);
  const [favoritesCollapsed, setFavoritesCollapsed] = useState(false);
  const [hospitalsCollapsed, setHospitalsCollapsed] = useState(false);
  const [largeTextEnabled, setLargeTextEnabled] = useState(false);
  const [highContrastEnabled, setHighContrastEnabled] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);

  const activeQuickAnswer = quickAnswerContent[selectedQuickQuestion];

  useEffect(() => {
    try {
      const savedValue = window.localStorage.getItem(ACCESSIBILITY_STORAGE_KEY);
      if (!savedValue) return;

      const savedSettings = JSON.parse(savedValue) as Partial<AccessibilitySettings>;
      setLargeTextEnabled(Boolean(savedSettings.largeText));
      setHighContrastEnabled(Boolean(savedSettings.highContrast));
    } catch {
      window.localStorage.removeItem(ACCESSIBILITY_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    const nextSettings: AccessibilitySettings = {
      largeText: largeTextEnabled,
      highContrast: highContrastEnabled,
    };

    window.localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify(nextSettings));
  }, [highContrastEnabled, largeTextEnabled]);

  useEffect(() => {
    if (!sourcesOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSourcesOpen(false);
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [sourcesOpen]);

  useEffect(() => {
    if (!ragLoading && !ragResult && !ragError) return;

    const frame = window.requestAnimationFrame(() => {
      ragResultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [ragLoading, ragResult, ragError]);

  function openConsultation(item: ConsultationItem | null) {
    if (!item) return;
    setSelectedConsultationId(item.id);
    setQuestion(item.question);
    setRagResult(item.result);
    setRagError("");
  }

  function deleteConsultation(targetId: string) {
    if (currentConsultation?.id === targetId) {
      const [nextCurrent, ...restPrevious] = previousConsultations;
      setCurrentConsultation(nextCurrent ?? null);
      setPreviousConsultations(restPrevious);
      setSelectedConsultationId(nextCurrent?.id ?? null);
      setQuestion(nextCurrent?.question ?? "");
      setRagResult(nextCurrent?.result ?? null);
      setRagError("");
      return;
    }

    const nextPrevious = previousConsultations.filter((item) => item.id !== targetId);
    setPreviousConsultations(nextPrevious);

    if (selectedConsultationId === targetId) {
      if (currentConsultation) {
        setSelectedConsultationId(currentConsultation.id);
        setQuestion(currentConsultation.question);
        setRagResult(currentConsultation.result);
      } else {
        setSelectedConsultationId(null);
        setQuestion("");
        setRagResult(null);
      }
      setRagError("");
    }
  }

  function startNewConsultation() {
    setPreviousConsultations((prev) => (currentConsultation ? [currentConsultation, ...prev].slice(0, 2) : prev));
    setCurrentConsultation(null);
    setSelectedConsultationId(null);
    setQuestion("");
    setRagResult(null);
    setRagError("");
  }

  function toggleFavoriteItem(item: FavoriteItem) {
    setFavoriteItems((prev) => {
      const exists = prev.some((entry) => entry.id === item.id);
      if (exists) {
        return prev.filter((entry) => entry.id !== item.id);
      }

      return [item, ...prev].slice(0, 12);
    });
  }

  function removeFavoriteItem(targetId: string) {
    setFavoriteItems((prev) => prev.filter((item) => item.id !== targetId));
  }

  function isFavoriteItem(targetId: string) {
    return favoriteItems.some((item) => item.id === targetId);
  }

  async function submitQuestion(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const value = question.trim();
    if (!value || ragLoading) return;
    setRagLoading(true);
    setRagError("");
    try {
      const response = await fetch("/api/rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: value }),
      });
      const data = (await response.json()) as RagResult & { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) throw new Error(data.error || "질문을 처리하지 못했습니다.");
      setRagResult(data);
      const nextConsultation: ConsultationItem = {
        id: `${Date.now()}`,
        question: value,
        summary: buildConsultationSummary(value, data),
        result: data,
      };
      setPreviousConsultations((prev) => (currentConsultation ? [currentConsultation, ...prev].slice(0, 2) : prev));
      setCurrentConsultation(nextConsultation);
      setSelectedConsultationId(nextConsultation.id);
    } catch (error) {
      setRagError(error instanceof Error ? error.message : "질문을 처리하지 못했습니다.");
      setRagResult(null);
    } finally {
      setRagLoading(false);
    }
  }

  return (
    <div
      className={`relative min-h-screen overflow-hidden ${
        largeTextEnabled ? "accessibility-large-text" : ""
      } ${highContrastEnabled ? "accessibility-high-contrast" : ""}`}
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 top-12 h-72 w-72 rounded-full bg-[#aef0da]/35 blur-3xl" />
        <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-[#ffdad4]/40 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#e0ded8]/50 blur-3xl" />
      </div>

      <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 flex-col overflow-y-auto border-r border-white/70 bg-white/55 px-4 py-5 backdrop-blur-2xl lg:flex">
        <a
          href={APPLICATION_FORM_DOWNLOAD_PATH}
          download
          className="mb-5 flex items-center gap-3 rounded-[24px] border border-[#dce5e1] bg-white px-4 py-4 shadow-sm transition hover:border-[#b9d2c7] hover:bg-[#f8fcfa]"
          aria-label="무릎관절증 의료지원 신청서 다운로드"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2e6f5e] text-white shadow-[0_10px_24px_rgba(46,111,94,0.25)]">
            <DownloadIcon className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[18px] font-bold tracking-tight text-[#173f35]">
              의료지원 신청서
            </p>
            <p className="text-[13px] text-[#5b6763]">2026 무릎관절증 신청서 다운로드</p>
          </div>
        </a>

        <div className="mt-5 space-y-2">
          <ConsultationPill
            label="이번 상담"
            item={currentConsultation}
            active={selectedConsultationId === currentConsultation?.id}
            onClick={() => openConsultation(currentConsultation)}
            onDelete={() => currentConsultation && deleteConsultation(currentConsultation.id)}
          />
          <ConsultationPill
            label="이전 상담 01"
            item={previousConsultations[0] ?? null}
            active={selectedConsultationId === previousConsultations[0]?.id}
            onClick={() => openConsultation(previousConsultations[0] ?? null)}
            onDelete={() => previousConsultations[0] && deleteConsultation(previousConsultations[0].id)}
          />
          <ConsultationPill
            label="이전 상담 02"
            item={previousConsultations[1] ?? null}
            active={selectedConsultationId === previousConsultations[1]?.id}
            onClick={() => openConsultation(previousConsultations[1] ?? null)}
            onDelete={() => previousConsultations[1] && deleteConsultation(previousConsultations[1].id)}
          />
        </div>

        <section
          ref={favoriteSectionRef}
          className="mt-5 rounded-[24px] border border-[#dfe6e2] bg-[#f8faf7]/85 p-4"
        >
          <div className="mb-3 flex items-center justify-between gap-2 text-[#17483e]">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-[#e8f4ef]">
                <StarIcon className="h-4 w-4" />
              </span>
              <span className="text-[14px] font-semibold">의료기관-보건소 즐겨찾기</span>
            </div>
            <button
              type="button"
              onClick={() => setFavoritesCollapsed((collapsed) => !collapsed)}
              className="rounded-full p-1.5 text-[#2e6f5e] transition hover:bg-[#e8f4ef]"
              aria-label={favoritesCollapsed ? "의료기관-보건소 즐겨찾기 펼치기" : "의료기관-보건소 즐겨찾기 접기"}
              aria-expanded={!favoritesCollapsed}
            >
              <ChevronRightIcon className={`h-4 w-4 transition-transform ${favoritesCollapsed ? "rotate-90" : "-rotate-90"}`} />
            </button>
          </div>

          <div className={`space-y-2 ${favoritesCollapsed ? "hidden" : ""}`}>
            {favoriteItems.length > 0 ? (
              favoriteItems.map((item) => (
                <FavoritePill key={item.id} item={item} onDelete={() => removeFavoriteItem(item.id)} />
              ))
            ) : (
              <p className="rounded-2xl border border-dashed border-[#cfdbd5] bg-white/80 px-4 py-4 text-[13px] leading-6 text-[#6a7773]">
                권역 의료기관, 협약의료기관, 관할 보건소 카드의 별표를 누르면 이곳에 모입니다.
              </p>
            )}
          </div>
        </section>

        <div className="mt-6 rounded-[24px] border border-[#dfe6e2] bg-[#f8faf7]/85 p-4">
          <div className="mb-3 flex items-center justify-between gap-2 text-[#17483e]">
            <div className="flex items-center gap-2">
              <MapPinIcon className="h-4 w-4" />
              <span className="text-[14px] font-semibold">권역 의료기관</span>
            </div>
            <button
              type="button"
              onClick={() => setHospitalsCollapsed((collapsed) => !collapsed)}
              className="rounded-full p-1.5 text-[#2e6f5e] transition hover:bg-[#e8f4ef]"
              aria-label={hospitalsCollapsed ? "권역 의료기관 펼치기" : "권역 의료기관 접기"}
              aria-expanded={!hospitalsCollapsed}
            >
              <ChevronRightIcon className={`h-4 w-4 transition-transform ${hospitalsCollapsed ? "rotate-90" : "-rotate-90"}`} />
            </button>
          </div>
          <div className={`grid gap-2 ${hospitalsCollapsed ? "hidden" : ""}`}>
            {regionOptions.map((region) => {
              const active = selectedHospitalRegion.sidoCd === region.sidoCd;
              return (
                <button
                  key={region.sidoCd}
                  type="button"
                  onClick={() => {
                    setSelectedHospitalRegion(region);
                    setSelectedHospitalView("region");
                  }}
                  className={`rounded-2xl px-4 py-3 text-left text-[15px] transition ${
                    active
                      ? "bg-[#e8f4ef] font-semibold text-[#17483e]"
                      : "border border-[#dbe2de] bg-white font-medium text-[#42524d] hover:border-[#bfd0c8] hover:bg-white"
                  }`}
                >
                  {region.name}
                </button>
              );
            })}
          </div>

          <div className={`mt-3 rounded-[22px] border border-[#dbe2de] bg-white p-3 ${hospitalsCollapsed ? "hidden" : ""}`}>
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#73807b]">
              협약의료기관
            </p>
            <button
              type="button"
              onClick={() => setSelectedHospitalView("partners")}
              className={`mt-2 flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-[15px] transition ${
                selectedHospitalView === "partners"
                  ? "bg-[#e8f4ef] font-semibold text-[#17483e] shadow-sm"
                  : "border border-[#dbe2de] bg-[#fbfcfb] font-medium text-[#42524d] hover:border-[#bfd0c8] hover:bg-white"
              }`}
            >
              <span>협약의료기관만 모아보기</span>
              <ChevronRightIcon className={selectedHospitalView === "partners" ? "h-4 w-4 text-[#2e6f5e]" : "h-4 w-4 text-[#7a8580]"} />
            </button>
            <p className="mt-2 text-[12px] leading-5 text-[#6a7773]">
              전북특별자치도와 전라남도 협약의료기관을 함께 보여줍니다.
            </p>
          </div>
        </div>

        <div className="mt-4">
          <RegionHealthCenterPanel
            onToggleFavorite={toggleFavoriteItem}
            isFavorite={isFavoriteItem}
          />
        </div>

        <div className="mt-auto space-y-2 border-t border-[#dce5e1] pt-4">
          <Pill onClick={() => setSourcesOpen(true)}>출처</Pill>
        </div>
      </aside>

      <main className="relative flex min-h-screen flex-col lg:pl-72">
        <header className="fixed left-0 right-0 top-0 z-30 border-b border-white/70 bg-[rgba(248,250,247,0.84)] backdrop-blur-2xl lg:left-72">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#d9ded9] bg-white/80 text-[#2e6f5e] shadow-sm lg:hidden"
                aria-label="메뉴 열기"
              >
                <MenuIcon className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2e6f5e] text-white shadow-[0_10px_24px_rgba(46,111,94,0.18)]">
                  <KneeIcon className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-[18px] font-bold tracking-tight text-[#173f35] sm:text-[20px]">
                    무릎인공관절 수술비 지원 도우미
                  </h1>
                  <p className="text-[12px] text-[#63706c]">
                    노인 복지 지원을 위한 RAG 챗봇 UI
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setLargeTextEnabled((current) => !current)}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl border text-[#2e6f5e] transition hover:bg-white ${
                  largeTextEnabled
                    ? "border-[#2e6f5e] bg-[#e8f4ef] shadow-sm"
                    : "border-[#d9ded9] bg-white/70"
                }`}
                aria-label="글자 크기 조절"
                aria-pressed={largeTextEnabled}
                title={largeTextEnabled ? "기본 글자 크기로 되돌리기" : "글자 크게 보기"}
              >
                <TextIncreaseIcon className="h-4.5 w-4.5" />
              </button>
              <button
                type="button"
                onClick={() => setHighContrastEnabled((current) => !current)}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl border text-[#2e6f5e] transition hover:bg-white ${
                  highContrastEnabled
                    ? "border-[#2e6f5e] bg-[#e8f4ef] shadow-sm"
                    : "border-[#d9ded9] bg-white/70"
                }`}
                aria-label="고대비 모드"
                aria-pressed={highContrastEnabled}
                title={highContrastEnabled ? "일반 대비로 되돌리기" : "고대비 모드 켜기"}
              >
                <ContrastIcon className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        </header>

        <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 pb-56 pt-24 sm:px-6 lg:px-8">
          <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
            <SectionCard className="relative overflow-hidden">
              <div className="absolute right-4 top-4 h-24 w-24 rounded-full bg-[#aef0da]/35 blur-2xl" />
              <div className="relative">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#dbe4e0] bg-[#f4faf7] px-4 py-2 text-[13px] font-semibold text-[#2e6f5e]">
                  <HospitalIcon className="h-4 w-4" />
                  2026 노인보건복지사업안내 기준
                </div>
                <h2 className="max-w-xl text-[32px] font-extrabold tracking-tight text-[#14372f] sm:text-[44px]">
                  부모님의 무릎 수술 지원,
                  <br />
                  무엇이 궁금하신가요?
                </h2>
                <p className="mt-4 max-w-2xl text-[17px] leading-8 text-[#4d5a56] sm:text-[18px]">
                  이 화면은 노인 무릎인공관절 수술비 지원사업을 안내하는
                  채팅형 대시보드입니다. 자격요건, 협약병원, 신청 절차, 지원금
                  정보를 한눈에 확인할 수 있도록 구성했습니다.
                </p>
                <div className="mt-6 grid gap-3 lg:grid-cols-3">
                  {quickQuestions.map((question) => (
                    <Pill
                      key={question.key}
                      active={selectedQuickQuestion === question.key}
                      onClick={() => setSelectedQuickQuestion(question.key)}
                    >
                      {question.label}
                    </Pill>
                  ))}
                </div>
              </div>
            </SectionCard>

            <SectionCard className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#2e6f5e] text-white">
                    <StethoscopeIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[18px] font-bold text-[#173f35]">
                      {activeQuickAnswer.title}
                    </p>
                    <p className="mt-1 text-[14px] text-[#64716c]">
                      {activeQuickAnswer.subtitle}
                    </p>
                  </div>
                </div>
                {activeQuickAnswer.badgeLabel && activeQuickAnswer.badgeValue ? (
                  <div className="rounded-2xl bg-[#eef6f2] px-4 py-3 text-right">
                    <p className="text-[12px] text-[#5f6c68]">{activeQuickAnswer.badgeLabel}</p>
                    <p className="text-[26px] font-extrabold tracking-tight text-[#2e6f5e]">
                      {activeQuickAnswer.badgeValue}
                    </p>
                  </div>
                ) : null}
              </div>

              {selectedQuickQuestion === "eligibility" ? (
                <>
                  <div className="grid gap-3 md:grid-cols-3">
                    {eligibilityDetailCards.map((item) => (
                      <div
                        key={item.title}
                        className="rounded-[24px] border border-[#e1e8e4] bg-[#f7faf8] p-4"
                      >
                        <div
                          className={`inline-flex items-center rounded-full px-3 py-1 text-[12px] font-semibold ${item.accent}`}
                        >
                          {item.title}
                        </div>
                        <p className="mt-3 text-[15px] leading-7 font-semibold text-[#17322d]">
                          {item.desc}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-[22px] border border-[#dce5e1] bg-white px-4 py-3">
                    <div className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.18em] text-[#2e6f5e]">
                      <DocumentIcon className="h-4 w-4" />
                      실제 기준 요약
                    </div>
                    <div className="mt-3 grid gap-3 text-[14px] leading-7 text-[#54605c]">
                      <p>
                        지원 대상은 <span className="font-semibold text-[#17322d]">만 60세 이상 저소득층 노인</span>입니다.
                      </p>
                      <p>
                        대상 질환은 건강보험급여 <span className="font-semibold text-[#17322d]">인공관절치환술(슬관절)</span> 인정기준에 준하는 경우입니다.
                      </p>
                      <p>
                        적용증은 3개월 이상 보존적 요법에도 통증이나 기능저하가 지속되는 경우를 포함하며, 활동성 감염증이 있거나 수술 후 보행과 재활이 어려운 경우는 제외됩니다.
                      </p>
                      <p>
                        소득 기준은 <span className="font-semibold text-[#17322d]">국민기초생활보장법에 따른 수급자, 차상위계층, 한부모가족지원법 대상자</span>를 포함합니다.
                      </p>
                    </div>
                  </div>
                </>
              ) : selectedQuickQuestion === "process" ? (
                <div className="space-y-4">
                  <div className="grid gap-3">
                    {processSteps.map((step, index) => (
                      <div key={step.step} className="flex flex-col gap-3">
                        <div className="grid gap-3 md:grid-cols-[auto_1fr] md:items-center">
                          <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#b7ccc3] bg-[#f5faf7] text-[18px] font-extrabold text-[#2e6f5e] shadow-sm">
                              {step.step}
                            </div>
                            <div className="hidden h-[2px] w-10 rounded-full bg-[#dbe4e0] md:block" />
                          </div>

                          <div className="rounded-[24px] border border-[#e1e8e4] bg-[#f7faf8] p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="text-[16px] font-bold text-[#17322d]">{step.title}</p>
                                <p className="mt-1 text-[13px] font-semibold text-[#2e6f5e]">{step.actor}</p>
                              </div>
                              <span className="rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-[#5f6c68] ring-1 ring-[#d6dfda]">
                                단계 {step.step}
                              </span>
                            </div>
                            <p className="mt-3 text-[14px] leading-7 text-[#54605c]">{step.desc}</p>
                          </div>
                        </div>

                        {index < processSteps.length - 1 ? (
                          <div className="flex items-center justify-center">
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef6f2] text-[#2e6f5e]">
                              <ChevronRightIcon className="h-4 w-4 rotate-90 md:rotate-0" />
                            </div>
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-[22px] border border-[#dce5e1] bg-white px-4 py-3">
                      <div className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.18em] text-[#2e6f5e]">
                        <DocumentIcon className="h-4 w-4" />
                        절차 해석
                      </div>
                      <p className="mt-2 text-[14px] leading-7 text-[#54605c]">
                        보건소가 신청을 받고, 재단이 선정 여부를 통보한 뒤, 대상자가 수술을 받고 의료기관과 재단 사이에 비용 정산이 이어지는 구조입니다.
                      </p>
                    </div>
                    <div className="rounded-[22px] border border-[#dce5e1] bg-white px-4 py-3">
                      <div className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.18em] text-[#2e6f5e]">
                        <DocumentIcon className="h-4 w-4" />
                        참고 포인트
                      </div>
                      <ul className="mt-2 space-y-2 text-[14px] leading-7 text-[#54605c]">
                        <li>• 선정 통보 후 2개월 이내 수술</li>
                        <li>• 퇴원 후 10일 이내 재단 청구</li>
                        <li>• 의료기관 차감 정산이 함께 진행됨</li>
                      </ul>
                    </div>
                  </div>
                </div>
              ) : selectedQuickQuestion === "limit" ? (
                <>
                  <div className="grid gap-3 md:grid-cols-3">
                    {limitDetailCards.map((item) => (
                      <div
                        key={item.title}
                        className="rounded-[24px] border border-[#e1e8e4] bg-[#f7faf8] p-4"
                      >
                        <div
                          className={`inline-flex items-center rounded-full px-3 py-1 text-[12px] font-semibold ${item.accent}`}
                        >
                          {item.title}
                        </div>
                        <p className="mt-3 text-[15px] leading-7 font-semibold text-[#17322d]">
                          {item.desc}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    {limitDetailSections.map((section) => (
                      <div
                        key={section.label}
                        className="rounded-[22px] border border-[#dce5e1] bg-white px-4 py-3"
                      >
                        <div className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.18em] text-[#2e6f5e]">
                          <DocumentIcon className="h-4 w-4" />
                          {section.label}
                        </div>
                        <ul className="mt-3 space-y-2 text-[14px] leading-7 text-[#54605c]">
                          {section.lines.map((line) => (
                            <li key={line} className="flex gap-2">
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2e6f5e]" />
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="min-h-[324px]" aria-hidden="true" />
              )}
            </SectionCard>
          </div>

          {ragResult || ragLoading || ragError ? (
            <section
              ref={ragResultRef}
              className="scroll-mt-24 rounded-[28px] border border-[#d8e2de] bg-white/95 p-5 shadow-[0_18px_50px_rgba(26,31,28,0.09)]"
              aria-live="polite"
            >
              {ragLoading ? (
                <div className="flex items-center gap-3 text-[14px] text-[#5f6c68]">
                  <LoaderIcon /> 질문을 분석하고 지역 병원 정보를 확인하고 있어요.
                </div>
              ) : ragError ? (
                <p className="text-[14px] leading-7 text-[#c66a47]">{ragError}</p>
              ) : ragResult ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#2e6f5e]">질문 분석 결과</p>
                    <p className="mt-2 text-[16px] font-semibold leading-7 text-[#17322d]">{ragResult.answer}</p>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    {[
                      { key: "age", label: "연령 기준", value: ragResult.criteria.age },
                      { key: "income", label: "소득 기준", value: ragResult.criteria.income },
                      { key: "disease", label: "질환 기준", value: ragResult.criteria.disease },
                      { key: "limit", label: "지원 한도", value: ragResult.criteria.limit },
                    ].map(({ key, label, value }) => {
                      const match = ragResult.criteriaMatches?.[key as "age" | "income" | "disease" | "limit"];
                      const state = getCriteriaMatchState(match);
                      return (
                      <div key={label} className="rounded-[20px] bg-[#f7faf8] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-[12px] font-semibold text-[#2e6f5e]">{label}</p>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                              state === "matched"
                                ? "bg-[#e6f4ee] text-[#2e6f5e]"
                                : state === "unmatched"
                                  ? "bg-[#fff1e8] text-[#c66a47]"
                                  : "bg-white text-[#7a8883] ring-1 ring-[#d8e2de]"
                            }`}
                          >
                            {state === "matched" ? <CheckIcon className="h-3.5 w-3.5" /> : null}
                            {criteriaMatchText[state]}
                          </span>
                        </div>
                        <p className="mt-2 text-[14px] leading-6 text-[#54605c]">{value}</p>
                        {match?.detected ? (
                          <p className="mt-2 rounded-full bg-white px-3 py-1 text-[12px] font-medium text-[#5f6c68]">
                            입력 단서: {match.detected}
                          </p>
                        ) : null}
                      </div>
                      );
                    })}
                  </div>
                  {ragResult.region ? (
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <p className="text-[14px] font-bold text-[#17322d]">{ragResult.region.name} HIRA 병원정보</p>
                        <span className="text-[12px] text-[#7a8883]">최대 10건</span>
                      </div>
                      {ragResult.hospitals.length > 0 ? (
                        <div className="divide-y divide-[#e8ece9] rounded-[20px] border border-[#e1e8e4]">
                          {ragResult.hospitals.map((hospital) => (
                            <div key={`${hospital.name}-${hospital.phone}`} className="px-4 py-3">
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <p className="min-w-0 text-[14px] font-bold text-[#17322d]">{hospital.name}</p>
                                <span
                                  className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-semibold ${
                                    hospital.partner ? "bg-[#e6f4ee] text-[#2e6f5e]" : "bg-[#f1f3f2] text-[#7a8883]"
                                  }`}
                                >
                                  {hospital.partner ? "협약의료기관" : "일반 의료기관"}
                                </span>
                              </div>
                              <p className="mt-1 text-[13px] leading-6 text-[#5f6c68]">{hospital.address}</p>
                              <p className="mt-1 text-[13px] text-[#2e6f5e]">{hospital.phone}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="rounded-[20px] bg-[#f7faf8] px-4 py-3 text-[13px] leading-6 text-[#7a8883]">
                          {ragResult.hospitalError || "질문에 포함된 지역의 병원 결과가 없습니다. 시·군 또는 병원명을 함께 입력해 보세요."}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="rounded-[20px] bg-[#f7faf8] px-4 py-3 text-[13px] leading-6 text-[#7a8883]">지역명을 함께 입력하면 해당 권역 병원정보를 연결해 드립니다.</p>
                  )}
                  <p className="text-[12px] text-[#7a8883]">근거: {ragResult.source}</p>
                </div>
              ) : null}
            </section>
          ) : null}

          <HospitalSearchPanel
            regionName={selectedHospitalRegion.name}
            sidoCd={selectedHospitalRegion.sidoCd}
            viewMode={selectedHospitalView}
            onToggleFavorite={toggleFavoriteItem}
            isFavorite={isFavoriteItem}
          />
        </section>

        <div className="fixed inset-x-0 bottom-0 z-30 lg:left-72">
          <div className="border-t border-[#dce5e1] bg-[rgba(248,250,247,0.88)] backdrop-blur-2xl">
            <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-3 text-center">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#eef5f1] px-4 py-2 text-[12px] font-medium text-[#54615d]">
                <InfoIcon className="h-4 w-4 text-[#2e6f5e]" />
                2026년 기준 정보이며, 최종 확인은 관할 보건소에서 받으세요
              </div>
            </div>

            <form className="mx-auto max-w-6xl px-4 pb-4 sm:px-6 lg:px-8" onSubmit={submitQuestion}>
              <div className="flex items-end gap-3 rounded-[30px] border border-[#d8e2de] bg-white/95 p-3 shadow-[0_18px_50px_rgba(26,31,28,0.09)]">
                <div className="min-w-0 flex-1">
                  <label className="mb-2 block text-[12px] font-semibold uppercase tracking-[0.18em] text-[#73807b]">
                    질문 입력
                  </label>
                  <input
                    type="text"
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    placeholder="궁금한 내용을 입력하세요 (예: 전주에 사는 70세인데 지원 가능한 병원 알려주세요)"
                    className="h-14 w-full rounded-[22px] border-2 border-[#dbe2de] bg-[#fbfcfb] px-5 text-[17px] text-[#17322d] outline-none transition focus:border-[#2e6f5e] focus:bg-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void submitQuestion()}
                  disabled={ragLoading || !question.trim()}
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[22px] bg-[#2e6f5e] text-white shadow-[0_12px_26px_rgba(46,111,94,0.28)] transition-transform hover:-translate-y-0.5"
                  aria-label="전송"
                >
                  <ArrowUpIcon className="h-5 w-5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      {sourcesOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17322d]/35 p-4 backdrop-blur-md sm:p-6"
          role="presentation"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setSourcesOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="sources-dialog-title"
            className="relative max-h-[min(760px,calc(100vh-2rem))] w-full max-w-2xl overflow-y-auto rounded-[30px] border border-white/80 bg-[#fbfdfb]/95 p-6 shadow-[0_24px_90px_rgba(16,45,37,0.25)] sm:p-8"
          >
            <button
              type="button"
              onClick={() => setSourcesOpen(false)}
              className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#d9e3de] bg-white/90 text-[#49635a] transition hover:bg-[#eef6f2]"
              aria-label="출처 안내 닫기"
            >
              <CloseIcon className="h-5 w-5" />
            </button>

            <div className="pr-12">
              <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#2e6f5e]">
                데이터 및 제도 출처
              </p>
              <h2 id="sources-dialog-title" className="mt-2 text-[26px] font-bold tracking-tight text-[#173f35]">
                이 안내에 사용한 자료
              </h2>
              <p className="mt-2 text-[14px] leading-6 text-[#5f6c68]">
                답변과 조회 결과를 만들 때 사용한 제도 기준과 공공데이터를 안내합니다.
                인증키와 개인 정보는 화면에 표시하지 않습니다.
              </p>
            </div>

            <div className="mt-6 grid gap-3">
              <SourceCard
                title="노인 무릎인공관절 수술 지원 제도"
                body="2026 노인보건복지사업안내의 지원 대상·질환 기준·지원 범위·신청 절차·구비서류를 답변 판별용 기준으로 활용했습니다. 제도 원문 전체를 화면에 노출하는 대신 질문과 조건을 비교하는 내부 기준으로 사용합니다."
                source="보건복지부 사업 안내 자료 · 복지로(bokjiro.go.kr)"
              />
              <SourceCard
                title="HIRA 병원정보서비스"
                body="권역 의료기관의 병원명, 주소, 전화번호, 진료 관련 정보를 검색하고, 노인의료나눔재단 협약의료기관 목록과 대조해 협약 여부를 표시합니다."
                source="공공데이터포털 · 건강보험심사평가원 HIRA API"
                href="https://apis.data.go.kr/B551182/hospInfoServicev2"
              />
              <SourceCard
                title="전북특별자치도 보건소 현황"
                body="전북 14개 시·군의 보건소·보건지소·보건진료소 연락처와 위치를 관할 보건소 화면에서 제공합니다."
                source="공공데이터포털 · 전북특별자치도 보건소 현황 API"
                href="https://api.odcloud.kr/api/3081361/v1/uddi:4427f2b7-773c-446a-9ba4-ddc474a66d0b_201704041045"
              />
              <SourceCard
                title="협약의료기관 목록"
                body="노인의료나눔재단에서 공유한 2026 무릎인공관절 수술지원사업 협약의료기관 목록 중 전북특별자치도와 전라남도 의료기관을 HIRA 검색 결과와 병원명·지역으로 대조하는 기준으로 사용했습니다."
                source="노인의료나눔재단 · 2026 협약의료기관 목록"
                href="https://www.ok6595.or.kr/"
              />
              <SourceCard
                title="Gemini RAG 답변"
                body="질문에서 확인된 연령·지역·소득·질환 표현과 조회된 병원정보를 함께 전달해, 제공된 자료 밖의 내용을 추측하지 않도록 답변을 생성합니다."
                source="Google Gemini API · 서버 환경변수 GEMINI_API_KEY"
              />
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

function SourceCard({
  title,
  body,
  source,
  href,
}: Readonly<{
  title: string;
  body: string;
  source: string;
  href?: string;
}>) {
  return (
    <article className="rounded-[22px] border border-[#dce5e1] bg-white/85 p-4">
      <h3 className="text-[16px] font-bold text-[#173f35]">{title}</h3>
      <p className="mt-2 text-[14px] leading-6 text-[#5f6c68]">{body}</p>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-block break-all text-[12px] font-medium text-[#2e6f5e] underline decoration-[#b9d2c7] underline-offset-2"
        >
          {source}
        </a>
      ) : (
        <p className="mt-3 text-[12px] font-medium text-[#2e6f5e]">{source}</p>
      )}
    </article>
  );
}

function LoaderIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 animate-spin text-[#7a8883]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M12 3a9 9 0 1 1-6.36 2.64" />
    </svg>
  );
}

