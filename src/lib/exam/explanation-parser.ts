export interface ParsedExplanationMedia {
  imageUrl?: string | null;
  imageCaption?: string | null;
  videoUrl?: string | null;
  videoTitle?: string | null;
  videoChannel?: string | null;
  youtubeId?: string | null;
}

export interface ParsedExplanation {
  isStructured: boolean;
  concept: string | null;
  quickMethod: string | null;
  steps: string[];
  traps: string[];
  tip: string | null;
  media: ParsedExplanationMedia;
  plainText: string;
}

export function extractYouTubeId(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.replace(/^\//, "").split("/")[0];
      return id || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v) return v;
      const parts = parsed.pathname.split("/").filter(Boolean);
      if ((parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live") && parts[1]) {
        return parts[1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function parseExplanation(raw: string | null | undefined): ParsedExplanation {
  const safe = (raw ?? "").trim();
  const emptyMedia: ParsedExplanationMedia = {};

  if (!safe) {
    return {
      isStructured: false,
      concept: null,
      quickMethod: null,
      steps: [],
      traps: [],
      tip: null,
      media: emptyMedia,
      plainText: "",
    };
  }

  const hasTags = /\[(KONSEP|CEPAT|LANGKAH|JEBAKAN|TIPS|MEDIA)\]/.test(safe);
  if (!hasTags) {
    return {
      isStructured: false,
      concept: null,
      quickMethod: null,
      steps: [],
      traps: [],
      tip: null,
      media: emptyMedia,
      plainText: safe,
    };
  }

  const sectionRegex =
    /\[(KONSEP|CEPAT|LANGKAH|JEBAKAN|TIPS|MEDIA)\]\s*([\s\S]*?)(?=\n?\[(?:KONSEP|CEPAT|LANGKAH|JEBAKAN|TIPS|MEDIA)\]|$)/g;
  const sections: Record<string, string> = {};
  let match: RegExpExecArray | null;
  while ((match = sectionRegex.exec(safe)) !== null) {
    sections[match[1]] = match[2].trim();
  }

  const concept = sections.KONSEP ? sections.KONSEP.trim() : null;
  const quickMethod = sections.CEPAT ? sections.CEPAT.trim() : null;

  const steps = sections.LANGKAH
    ? sections.LANGKAH.split(/\r?\n/)
        .map((line) => line.trim().replace(/^\d+\.\s*/, ""))
        .filter(Boolean)
    : [];

  const traps = sections.JEBAKAN
    ? sections.JEBAKAN.split(/\r?\n/)
        .map((line) => line.trim().replace(/^[-•*]\s*/, ""))
        .filter(Boolean)
    : [];

  const tip = sections.TIPS ? sections.TIPS.trim() : null;

  let media: ParsedExplanationMedia = {};
  if (sections.MEDIA) {
    try {
      const parsed = JSON.parse(sections.MEDIA) as {
        image?: string;
        imageUrl?: string;
        imageCaption?: string;
        videoUrl?: string;
        videoTitle?: string;
        videoChannel?: string;
      };
      const imageUrl = parsed.imageUrl ?? parsed.image ?? null;
      const videoUrl = parsed.videoUrl ?? null;
      media = {
        imageUrl,
        imageCaption: parsed.imageCaption ?? null,
        videoUrl,
        videoTitle: parsed.videoTitle ?? null,
        videoChannel: parsed.videoChannel ?? null,
        youtubeId: extractYouTubeId(videoUrl),
      };
    } catch {
      media = {};
    }
  }

  const plainParts = [concept, quickMethod, ...steps, ...traps, tip].filter(Boolean);

  return {
    isStructured: true,
    concept,
    quickMethod,
    steps,
    traps,
    tip,
    media,
    plainText: plainParts.join(" "),
  };
}
