import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PlanType } from "@/lib/config";
import {
  createServiceRoleClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export type DeviceType = "mobile" | "tablet" | "desktop";
export type AuthMethod = "google" | "email" | "demo";

export interface StoredPageVisit {
  id: string;
  visitorId: string;
  sessionId: string | null;
  userId: string | null;
  pathname: string;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  deviceType: DeviceType;
  browser: string;
  os: string;
  country: string | null;
  ipHash: string | null;
  createdAt: string;
}

export interface StoredLoginEvent {
  id: string;
  userId: string | null;
  email: string;
  fullName: string;
  role: "user" | "admin";
  planType: PlanType;
  authMethod: AuthMethod;
  deviceType: DeviceType;
  browser: string;
  os: string;
  country: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface DailyTrafficPoint {
  date: string;
  label: string;
  pageviews: number;
  uniqueVisitors: number;
  logins: number;
}

export interface LoggedInUserRecord {
  userId: string;
  email: string;
  fullName: string;
  role: "user" | "admin";
  planType: PlanType;
  authMethod: AuthMethod;
  loginCount: number;
  firstLoginAt: string;
  lastLoginAt: string;
  lastDevice: DeviceType;
  lastBrowser: string;
  lastOs: string;
  lastIp: string | null;
  lastCountry: string | null;
}

export interface AdminAnalyticsSummary {
  rangeDays: number;
  migrationRequired: boolean;
  totalPageviews: number;
  todayPageviews: number;
  uniqueVisitors: number;
  todayUniqueVisitors: number;
  totalLoginEvents: number;
  todayLoginEvents: number;
  uniqueLoggedInUsers: number;
  visitorToLoginRate: number;
  dailySeries: DailyTrafficPoint[];
  topPages: Array<{
    pathname: string;
    views: number;
    uniqueVisitors: number;
    sharePercent: number;
  }>;
  trafficSources: Array<{
    source: string;
    visits: number;
    sharePercent: number;
  }>;
  deviceBreakdown: Array<{
    device: DeviceType;
    count: number;
    percent: number;
  }>;
  loggedInUsers: LoggedInUserRecord[];
  recentLogins: StoredLoginEvent[];
  recentVisits: StoredPageVisit[];
}

const LOCAL_DATA_DIR = path.join(process.cwd(), ".local-data");
const LOCAL_VISITS_FILE = path.join(LOCAL_DATA_DIR, "page-visits.json");
const LOCAL_LOGINS_FILE = path.join(LOCAL_DATA_DIR, "login-events.json");
const MAX_LOCAL_VISITS = 5000;
const MAX_LOCAL_LOGINS = 2000;

function hasServiceRole(): boolean {
  return Boolean(
    isSupabaseServerConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
  );
}

export function parseUserAgent(uaRaw: string | null | undefined): {
  deviceType: DeviceType;
  browser: string;
  os: string;
} {
  const ua = uaRaw ?? "";

  let deviceType: DeviceType = "desktop";
  if (/iPad|Tablet|PlayBook|Silk|\bSM-T|\bTab\b/i.test(ua)) {
    deviceType = "tablet";
  } else if (/Mobile|iPhone|iPod|Android|Windows Phone|BlackBerry/i.test(ua)) {
    deviceType = "mobile";
  }

  let browser = "Lainnya";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/Chrome\/|CriOS\//i.test(ua)) browser = "Chrome";
  else if (/Firefox\/|FxiOS\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua)) browser = "Safari";

  let os = "Lainnya";
  if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  return { deviceType, browser, os };
}

export function extractRequestMeta(headers: Headers): {
  ipAddress: string | null;
  ipHash: string | null;
  country: string | null;
  userAgent: string;
  deviceType: DeviceType;
  browser: string;
  os: string;
} {
  const rawIp =
    headers.get("cf-connecting-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headers.get("x-real-ip") ??
    null;

  const ipAddress = rawIp ? rawIp.slice(0, 64) : null;
  const ipHash = ipAddress
    ? createHash("sha256")
        .update(`${ipAddress}:${process.env.SUPABASE_SERVICE_ROLE_KEY ?? "tembusasn-local"}`)
        .digest("hex")
        .slice(0, 24)
    : null;

  const country =
    headers.get("cf-ipcountry") ?? headers.get("x-vercel-ip-country") ?? null;
  const userAgent = (headers.get("user-agent") ?? "").slice(0, 300);
  const { deviceType, browser, os } = parseUserAgent(userAgent);

  return { ipAddress, ipHash, country, userAgent, deviceType, browser, os };
}

export function normalizeReferrerSource(
  referrer: string | null,
  utmSource: string | null
): string {
  if (utmSource && utmSource.trim()) {
    return utmSource.trim().toLowerCase();
  }
  if (!referrer || !referrer.trim()) {
    return "Langsung (Direct)";
  }
  try {
    const parsed = new URL(referrer);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (!host || host === "localhost" || host === "127.0.0.1") {
      return "Langsung (Direct)";
    }
    return host;
  } catch {
    return referrer.slice(0, 60);
  }
}

async function readLocalJson<T>(filePath: string): Promise<T[]> {
  try {
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as T[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalJson<T>(filePath: string, data: T[]): Promise<void> {
  await mkdir(LOCAL_DATA_DIR, { recursive: true });
  await writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
}

export async function recordPageVisit(input: {
  visitorId: string;
  sessionId?: string | null;
  userId?: string | null;
  pathname: string;
  referrer?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  headers: Headers;
}): Promise<void> {
  const cleanPath = (input.pathname || "/").slice(0, 200);
  if (cleanPath.startsWith("/admin") || cleanPath.startsWith("/api")) {
    return;
  }

  const meta = extractRequestMeta(input.headers);
  const referrer = input.referrer ? input.referrer.slice(0, 300) : null;
  const utmSource = input.utmSource ? input.utmSource.slice(0, 80) : null;
  const utmMedium = input.utmMedium ? input.utmMedium.slice(0, 80) : null;
  const utmCampaign = input.utmCampaign ? input.utmCampaign.slice(0, 80) : null;

  if (hasServiceRole()) {
    try {
      const supabase = createServiceRoleClient();
      await supabase.from("page_visits").insert({
        visitor_id: input.visitorId,
        session_id: input.sessionId ?? null,
        user_id: input.userId ?? null,
        pathname: cleanPath,
        referrer,
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign,
        device_type: meta.deviceType,
        browser: meta.browser,
        os: meta.os,
        country: meta.country,
        ip_hash: meta.ipHash,
      });
    } catch {
      // Jangan sampai kegagalan analytics mengganggu pengalaman user
    }
    return;
  }

  try {
    const visits = await readLocalJson<StoredPageVisit>(LOCAL_VISITS_FILE);
    visits.unshift({
      id: crypto.randomUUID(),
      visitorId: input.visitorId,
      sessionId: input.sessionId ?? null,
      userId: input.userId ?? null,
      pathname: cleanPath,
      referrer,
      utmSource,
      utmMedium,
      utmCampaign,
      deviceType: meta.deviceType,
      browser: meta.browser,
      os: meta.os,
      country: meta.country,
      ipHash: meta.ipHash,
      createdAt: new Date().toISOString(),
    });
    if (visits.length > MAX_LOCAL_VISITS) {
      visits.length = MAX_LOCAL_VISITS;
    }
    await writeLocalJson(LOCAL_VISITS_FILE, visits);
  } catch {
    // Abaikan kegagalan tulis lokal
  }
}

export async function recordLoginEvent(input: {
  userId?: string | null;
  email: string;
  fullName?: string | null;
  role?: "user" | "admin";
  planType?: PlanType;
  authMethod: AuthMethod;
  headers: Headers;
}): Promise<void> {
  const email = input.email.trim().toLowerCase();
  const fullName = (input.fullName ?? "").trim() || email.split("@")[0] || "Peserta";
  const role = input.role === "admin" ? "admin" : "user";
  const planType: PlanType = input.planType ?? "free";
  const meta = extractRequestMeta(input.headers);
  const nowIso = new Date().toISOString();

  if (hasServiceRole()) {
    try {
      const supabase = createServiceRoleClient();
      await supabase.from("login_events").insert({
        user_id: input.userId ?? null,
        email,
        full_name: fullName,
        role,
        plan_type: planType,
        auth_method: input.authMethod,
        device_type: meta.deviceType,
        browser: meta.browser,
        os: meta.os,
        country: meta.country,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
      });

      if (input.userId) {
        const { data: existing } = await supabase
          .from("profiles")
          .select("login_count")
          .eq("id", input.userId)
          .maybeSingle();

        const nextCount = (typeof existing?.login_count === "number" ? existing.login_count : 0) + 1;
        await supabase
          .from("profiles")
          .update({
            last_login_at: nowIso,
            login_count: nextCount,
          })
          .eq("id", input.userId);
      }
    } catch {
      // Jangan gagalkan proses login bila tabel analytics belum dimigrasi
    }
    return;
  }

  try {
    const logins = await readLocalJson<StoredLoginEvent>(LOCAL_LOGINS_FILE);
    logins.unshift({
      id: crypto.randomUUID(),
      userId: input.userId ?? null,
      email,
      fullName,
      role,
      planType,
      authMethod: input.authMethod,
      deviceType: meta.deviceType,
      browser: meta.browser,
      os: meta.os,
      country: meta.country,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      createdAt: nowIso,
    });
    if (logins.length > MAX_LOCAL_LOGINS) {
      logins.length = MAX_LOCAL_LOGINS;
    }
    await writeLocalJson(LOCAL_LOGINS_FILE, logins);
  } catch {
    // Abaikan kegagalan tulis lokal
  }
}

const WIB_DATE_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function toWibDateKey(iso: string): string {
  return WIB_DATE_FORMATTER.format(new Date(iso));
}

function formatShortDateLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
  return dt.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    timeZone: "Asia/Jakarta",
  });
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  const msg = (error.message ?? "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table")
  );
}

export async function getAdminAnalyticsSummary(
  rangeDaysInput: number = 14
): Promise<AdminAnalyticsSummary> {
  const rangeDays = rangeDaysInput === 7 || rangeDaysInput === 30 ? rangeDaysInput : 14;
  const now = new Date();
  const todayKey = toWibDateKey(now.toISOString());

  // Build daily date buckets in WIB (Asia/Jakarta)
  const dateKeys: string[] = [];
  for (let i = rangeDays - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    dateKeys.push(toWibDateKey(d.toISOString()));
  }
  const oldestDateKey = dateKeys[0] ?? todayKey;
  const cutoffIso = `${oldestDateKey}T00:00:00+07:00`;

  let allVisits: StoredPageVisit[] = [];
  let allLogins: StoredLoginEvent[] = [];
  let migrationRequired = false;

  if (hasServiceRole()) {
    try {
      const supabase = createServiceRoleClient();

      // Supabase PostgREST membatasi maksimal 1.000 baris per query (.limit(5000) tetap kepotong di 1.000).
      // Paginasi per 1.000 baris agar trafik & user > 1.000 terbaca 100% akurat.
      const fetchVisitsPaginated = async () => {
        const rows: Array<Record<string, unknown>> = [];
        let firstError: { code?: string; message?: string } | null = null;
        for (let offset = 0; offset < 25_000; offset += 1000) {
          const { data, error } = await supabase
            .from("page_visits")
            .select(
              "id, visitor_id, session_id, user_id, pathname, referrer, utm_source, utm_medium, utm_campaign, device_type, browser, os, country, ip_hash, created_at"
            )
            .gte("created_at", cutoffIso)
            .order("created_at", { ascending: false })
            .range(offset, offset + 999);
          if (error) {
            firstError = error;
            break;
          }
          if (!data || data.length === 0) break;
          rows.push(...(data as Array<Record<string, unknown>>));
          if (data.length < 1000) break;
        }
        return { data: rows, error: firstError };
      };

      const fetchLoginsPaginated = async () => {
        const rows: Array<Record<string, unknown>> = [];
        let firstError: { code?: string; message?: string } | null = null;
        for (let offset = 0; offset < 10_000; offset += 1000) {
          const { data, error } = await supabase
            .from("login_events")
            .select(
              "id, user_id, email, full_name, role, plan_type, auth_method, device_type, browser, os, country, ip_address, user_agent, created_at"
            )
            .order("created_at", { ascending: false })
            .range(offset, offset + 999);
          if (error) {
            firstError = error;
            break;
          }
          if (!data || data.length === 0) break;
          rows.push(...(data as Array<Record<string, unknown>>));
          if (data.length < 1000) break;
        }
        return { data: rows, error: firstError };
      };

      const fetchProfilesPaginated = async () => {
        const rows: Array<{
          id: string;
          email: string;
          full_name: string | null;
          role: string;
          plan_type: string;
          created_at: string;
        }> = [];
        for (let offset = 0; offset < 10_000; offset += 1000) {
          const { data, error } = await supabase
            .from("profiles")
            .select("id, email, full_name, role, plan_type, created_at")
            .order("created_at", { ascending: false })
            .range(offset, offset + 999);
          if (error || !data || data.length === 0) break;
          rows.push(
            ...(data as Array<{
              id: string;
              email: string;
              full_name: string | null;
              role: string;
              plan_type: string;
              created_at: string;
            }>)
          );
          if (data.length < 1000) break;
        }
        return { data: rows };
      };

      const fetchAuthUsersPaginated = async () => {
        const users: Array<{
          id: string;
          email?: string;
          last_sign_in_at?: string;
          created_at: string;
          app_metadata?: Record<string, unknown>;
          user_metadata?: Record<string, unknown>;
        }> = [];
        for (let page = 1; page <= 10; page++) {
          const res = await supabase.auth.admin
            .listUsers({ page, perPage: 1000 })
            .catch(() => ({ data: { users: [] }, error: null }));
          const batch = res.data?.users ?? [];
          if (batch.length === 0) break;
          users.push(...batch);
          if (batch.length < 1000) break;
        }
        return { data: { users } };
      };

      const [visitsRes, loginsRes, profilesRes, authUsersRes] = await Promise.all([
        fetchVisitsPaginated(),
        fetchLoginsPaginated(),
        fetchProfilesPaginated(),
        fetchAuthUsersPaginated(),
      ]);

      if (isMissingTableError(visitsRes.error) || isMissingTableError(loginsRes.error)) {
        migrationRequired = true;
      }

      if (visitsRes.data) {
        allVisits = visitsRes.data.map((row) => ({
          id: String(row.id),
          visitorId: String(row.visitor_id ?? ""),
          sessionId: (row.session_id as string | null) ?? null,
          userId: (row.user_id as string | null) ?? null,
          pathname: String(row.pathname ?? "/"),
          referrer: (row.referrer as string | null) ?? null,
          utmSource: (row.utm_source as string | null) ?? null,
          utmMedium: (row.utm_medium as string | null) ?? null,
          utmCampaign: (row.utm_campaign as string | null) ?? null,
          deviceType: (row.device_type as DeviceType) ?? "desktop",
          browser: String(row.browser ?? "Lainnya"),
          os: String(row.os ?? "Lainnya"),
          country: (row.country as string | null) ?? null,
          ipHash: (row.ip_hash as string | null) ?? null,
          createdAt: String(row.created_at ?? ""),
        }));
      }

      const profileById = new Map<
        string,
        {
          id: string;
          email: string;
          full_name: string | null;
          role: string;
          plan_type: string;
          created_at: string;
        }
      >();
      const profileByEmail = new Map<
        string,
        {
          id: string;
          email: string;
          full_name: string | null;
          role: string;
          plan_type: string;
          created_at: string;
        }
      >();

      for (const p of profilesRes.data ?? []) {
        profileById.set(p.id, p);
        if (p.email) {
          profileByEmail.set(p.email.toLowerCase(), p);
        }
      }

      if (loginsRes.data) {
        allLogins = loginsRes.data.map((row) => {
          const rowUserId = (row.user_id as string | null) ?? null;
          const rowEmail = String(row.email ?? "");
          const rowFullName = (row.full_name as string | null) ?? null;
          const prof =
            (rowUserId ? profileById.get(rowUserId) : undefined) ??
            profileByEmail.get(rowEmail.toLowerCase());
          return {
            id: String(row.id),
            userId: rowUserId,
            email: rowEmail,
            fullName:
              prof?.full_name ?? rowFullName ?? rowEmail.split("@")[0] ?? "Peserta",
            role: (prof?.role ?? row.role) === "admin" ? "admin" : "user",
            planType: ((prof?.plan_type ?? row.plan_type) as PlanType) ?? "free",
            authMethod: (row.auth_method as AuthMethod) ?? "email",
            deviceType: (row.device_type as DeviceType) ?? "desktop",
            browser: String(row.browser ?? "Lainnya"),
            os: String(row.os ?? "Lainnya"),
            country: (row.country as string | null) ?? null,
            ipAddress: (row.ip_address as string | null) ?? null,
            userAgent: (row.user_agent as string | null) ?? null,
            createdAt: String(row.created_at ?? ""),
          };
        });
      }

      // Sinkronkan dengan Supabase Auth (auth.users) agar user yang login sebelum
      // deploy/migrasi tetap terdeteksi otomatis di dashboard admin.
      const latestEventTimeByEmail = new Map<string, number>();
      for (const ev of allLogins) {
        const key = ev.email.toLowerCase();
        const ts = new Date(ev.createdAt).getTime();
        const prev = latestEventTimeByEmail.get(key) ?? 0;
        if (ts > prev) latestEventTimeByEmail.set(key, ts);
      }

      const authUsers = authUsersRes.data?.users ?? [];
      for (const au of authUsers) {
        const email = (au.email ?? "").trim().toLowerCase();
        if (!email) continue;
        const lastSignIn = au.last_sign_in_at ?? au.created_at;
        if (!lastSignIn) continue;

        const signInMs = new Date(lastSignIn).getTime();
        const latestTrackedMs = latestEventTimeByEmail.get(email) ?? 0;

        // Tambahkan jika akun belum pernah tercatat di login_events atau punya
        // last_sign_in_at lebih baru (> 2 menit) dari event terakhir yang tercatat.
        if (latestTrackedMs === 0 || signInMs - latestTrackedMs > 120_000) {
          const prof = profileById.get(au.id) ?? profileByEmail.get(email);
          const provider = String(au.app_metadata?.provider ?? "email");
          const fullName =
            prof?.full_name ??
            (typeof au.user_metadata?.full_name === "string"
              ? au.user_metadata.full_name
              : undefined) ??
            (typeof au.user_metadata?.name === "string"
              ? au.user_metadata.name
              : undefined) ??
            email.split("@")[0] ??
            "Peserta";

          allLogins.push({
            id: `auth-${au.id}-${signInMs}`,
            userId: au.id,
            email,
            fullName,
            role: prof?.role === "admin" ? "admin" : "user",
            planType: (prof?.plan_type as PlanType) ?? "free",
            authMethod: provider === "google" ? "google" : "email",
            deviceType: "desktop",
            browser: "Supabase Auth",
            os: "Riwayat Akun",
            country: null,
            ipAddress: null,
            userAgent: null,
            createdAt: lastSignIn,
          });
        }
      }

      const seenEmails = new Set(allLogins.map((ev) => ev.email.toLowerCase()));

      // Fallback tambahan dari tabel profiles agar 100% akun terdaftar yang pernah
      // masuk tetap tampil meskipun auth.admin.listUsers tidak mengembalikannya.
      for (const prof of profilesRes.data ?? []) {
        const email = (prof.email ?? "").trim().toLowerCase();
        if (!email || seenEmails.has(email)) continue;
        seenEmails.add(email);
        allLogins.push({
          id: `profile-${prof.id}`,
          userId: prof.id,
          email,
          fullName: prof.full_name ?? email.split("@")[0] ?? "Peserta",
          role: prof.role === "admin" ? "admin" : "user",
          planType: (prof.plan_type as PlanType) ?? "free",
          authMethod: "email",
          deviceType: "desktop",
          browser: "Riwayat Akun",
          os: "Terdaftar",
          country: null,
          ipAddress: null,
          userAgent: null,
          createdAt: prof.created_at,
        });
      }

      allLogins.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } catch {
      allVisits = [];
      allLogins = [];
    }
  } else {
    const [localVisits, localLogins] = await Promise.all([
      readLocalJson<StoredPageVisit>(LOCAL_VISITS_FILE),
      readLocalJson<StoredLoginEvent>(LOCAL_LOGINS_FILE),
    ]);
    allVisits = localVisits.filter((v) => v.createdAt >= cutoffIso);
    allLogins = localLogins;
  }

  const loginsInRange = allLogins.filter((l) => l.createdAt >= cutoffIso);

  const dailyMap = new Map<
    string,
    { pageviews: number; visitors: Set<string>; logins: number }
  >();
  for (const key of dateKeys) {
    dailyMap.set(key, { pageviews: 0, visitors: new Set(), logins: 0 });
  }

  const totalUniqueSet = new Set<string>();
  const todayUniqueSet = new Set<string>();
  let todayPageviews = 0;

  const pageMap = new Map<string, { views: number; visitors: Set<string> }>();
  const sourceMap = new Map<string, number>();
  const deviceCounts: Record<DeviceType, number> = {
    mobile: 0,
    desktop: 0,
    tablet: 0,
  };

  for (const visit of allVisits) {
    const dayKey = toWibDateKey(visit.createdAt);
    totalUniqueSet.add(visit.visitorId);

    if (dayKey === todayKey) {
      todayPageviews++;
      todayUniqueSet.add(visit.visitorId);
    }

    const bucket = dailyMap.get(dayKey);
    if (bucket) {
      bucket.pageviews++;
      bucket.visitors.add(visit.visitorId);
    }

    const pageEntry = pageMap.get(visit.pathname) ?? {
      views: 0,
      visitors: new Set<string>(),
    };
    pageEntry.views++;
    pageEntry.visitors.add(visit.visitorId);
    pageMap.set(visit.pathname, pageEntry);

    const src = normalizeReferrerSource(visit.referrer, visit.utmSource);
    sourceMap.set(src, (sourceMap.get(src) ?? 0) + 1);

    const dev: DeviceType =
      visit.deviceType === "mobile" || visit.deviceType === "tablet"
        ? visit.deviceType
        : "desktop";
    deviceCounts[dev]++;
  }

  let todayLoginEvents = 0;
  for (const login of loginsInRange) {
    const dayKey = toWibDateKey(login.createdAt);
    if (dayKey === todayKey) {
      todayLoginEvents++;
    }
    const bucket = dailyMap.get(dayKey);
    if (bucket) {
      bucket.logins++;
    }
  }

  // Aggregate unique logged-in users across all tracked login events
  const userMap = new Map<string, LoggedInUserRecord>();
  for (const ev of allLogins) {
    const key = ev.email.toLowerCase();
    const existing = userMap.get(key);
    if (!existing) {
      userMap.set(key, {
        userId: ev.userId ?? key,
        email: ev.email,
        fullName: ev.fullName,
        role: ev.role,
        planType: ev.planType,
        authMethod: ev.authMethod,
        loginCount: 1,
        firstLoginAt: ev.createdAt,
        lastLoginAt: ev.createdAt,
        lastDevice: ev.deviceType,
        lastBrowser: ev.browser,
        lastOs: ev.os,
        lastIp: ev.ipAddress,
        lastCountry: ev.country,
      });
    } else {
      existing.loginCount += 1;
      if (ev.createdAt < existing.firstLoginAt) {
        existing.firstLoginAt = ev.createdAt;
      }
      if (ev.createdAt > existing.lastLoginAt) {
        existing.lastLoginAt = ev.createdAt;
        existing.fullName = ev.fullName;
        existing.role = ev.role;
        existing.planType = ev.planType;
        existing.authMethod = ev.authMethod;
        existing.lastDevice = ev.deviceType;
        existing.lastBrowser = ev.browser;
        existing.lastOs = ev.os;
        existing.lastIp = ev.ipAddress;
        existing.lastCountry = ev.country;
      }
    }
  }

  const loggedInUsers = Array.from(userMap.values()).sort((a, b) =>
    b.lastLoginAt.localeCompare(a.lastLoginAt)
  );

  const totalPageviews = allVisits.length;
  const uniqueVisitors = totalUniqueSet.size;
  const uniqueLoggedInInRange = new Set(
    loginsInRange.map((l) => l.email.toLowerCase())
  ).size;
  const visitorToLoginRate =
    uniqueVisitors > 0
      ? Math.min(100, Math.round((uniqueLoggedInInRange / uniqueVisitors) * 1000) / 10)
      : 0;

  const dailySeries: DailyTrafficPoint[] = dateKeys.map((date) => {
    const b = dailyMap.get(date)!;
    return {
      date,
      label: formatShortDateLabel(date),
      pageviews: b.pageviews,
      uniqueVisitors: b.visitors.size,
      logins: b.logins,
    };
  });

  const topPages = Array.from(pageMap.entries())
    .map(([pathname, info]) => ({
      pathname,
      views: info.views,
      uniqueVisitors: info.visitors.size,
      sharePercent:
        totalPageviews > 0 ? Math.round((info.views / totalPageviews) * 100) : 0,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 8);

  const trafficSources = Array.from(sourceMap.entries())
    .map(([source, visits]) => ({
      source,
      visits,
      sharePercent:
        totalPageviews > 0 ? Math.round((visits / totalPageviews) * 100) : 0,
    }))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 6);

  const deviceBreakdown: Array<{
    device: DeviceType;
    count: number;
    percent: number;
  }> = (["mobile", "desktop", "tablet"] as DeviceType[]).map((device) => ({
    device,
    count: deviceCounts[device],
    percent:
      totalPageviews > 0
        ? Math.round((deviceCounts[device] / totalPageviews) * 100)
        : 0,
  }));

  return {
    rangeDays,
    migrationRequired,
    totalPageviews,
    todayPageviews,
    uniqueVisitors,
    todayUniqueVisitors: todayUniqueSet.size,
    totalLoginEvents: allLogins.length,
    todayLoginEvents,
    uniqueLoggedInUsers: loggedInUsers.length,
    visitorToLoginRate,
    dailySeries,
    topPages,
    trafficSources,
    deviceBreakdown,
    loggedInUsers,
    recentLogins: allLogins.slice(0, 50),
    recentVisits: allVisits.slice(0, 30),
  };
}
