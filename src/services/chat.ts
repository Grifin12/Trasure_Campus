import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { normalizeTurkishText } from "@/services/gameStore";

export type ChatChannelId = "general" | "faculty" | "guide";

export interface ChatMessage {
  id: string;
  channelId: ChatChannelId;
  senderName: string;
  senderEmail?: string;
  senderFaculty: string;
  isCurrentUser?: boolean;
  isBot?: boolean;
  text: string;
  timestamp: string;
  reactions?: Record<string, number>;
  userReacted?: string[];
}

export interface GuideBotContext {
  userName: string;
  faculty: string;
  points: number;
  streakCount: number;
  facultyRank: number | null;
  currentActiveMonth: number;
  activeMonthName: string;
  activeMonthLockedHints: Array<{ category: string; hint: string }>;
  remainingTasksCount: number;
}

/**
 * Modular ChatProvider interface designed so Supabase Realtime channels
 * can replace the localStorage implementation later with zero UI changes.
 */
export interface ChatProvider {
  loadMessages(
    channelId: ChatChannelId,
    faculty: string,
    currentUserEmail?: string
  ): ChatMessage[];
  appendMessage(
    channelId: ChatChannelId,
    faculty: string,
    msg: Omit<ChatMessage, "id" | "timestamp">
  ): ChatMessage[];
  toggleReaction(
    channelId: ChatChannelId,
    faculty: string,
    messageId: string,
    emoji: string
  ): ChatMessage[];
  resetStorage(faculty: string): void;
}

export const CHANNEL_QUICK_PROMPTS: Record<ChatChannelId, string[]> = {
  general: [
    "Bornova Kampüsü'nde bugün görev yapan var mı?",
    "Fakülteler yarışında durumlar nasıl gidiyor? 🏆",
    "Ege 360° önizlemesi çok iyi olmuş!",
    "3 aylık seri bonusuna çok az kaldı 🔥",
  ],
  faculty: [
    "Ekip toplanalım, fakültemizi zirveye taşıyalım! 🚀",
    "Bu ayki görevleri bitirenler el kaldırsın ✋",
    "Fakülte puanına yeni katkı benden geldi!",
    "Kampüs meydanında beraber keşfe çıkalım mı?",
  ],
  guide: [
    "Bu ay için ipucu verir misin?",
    "Puan ve 3 aylık seri bonusu nasıl çalışır?",
    "Fakülte sıralamamız ne durumda?",
    "QR ve konum doğrulama nasıl yapılır?",
  ],
};

const CHAT_STORAGE_PREFIX = "ege_kesfet_chat_v1:";

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.localStorage !== "undefined"
  );
}

function createMessageId(channelId: ChatChannelId): string {
  return `chat-${channelId}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

function getChannelStorageKey(
  channelId: ChatChannelId,
  faculty: string
): string {
  if (channelId === "faculty") {
    const slug = normalizeTurkishText(faculty || "genel").replace(/\s+/g, "-");
    return `${CHAT_STORAGE_PREFIX}faculty:${slug}`;
  }
  return `${CHAT_STORAGE_PREFIX}${channelId}`;
}

function minutesAgoIso(minutesAgo: number): string {
  return new Date(Date.now() - minutesAgo * 60 * 1000).toISOString();
}

function createSeedMessages(
  channelId: ChatChannelId,
  faculty: string
): ChatMessage[] {
  const safeFaculty = faculty.trim() || "Mühendislik Fakültesi";

  if (channelId === "general") {
    return [
      {
        id: "seed-gen-1",
        channelId: "general",
        senderName: "Zeynep Karahan",
        senderFaculty: "Tıp Fakültesi",
        text: "Herkese selam! Bornova Kampüsü'nde bahar havası şahane, aktif ayın saha görevlerini yürüyerek bitirmek çok keyifli oldu.",
        timestamp: minutesAgoIso(72),
        reactions: { "👍": 6, "🎉": 3 },
        userReacted: [],
      },
      {
        id: "seed-gen-2",
        channelId: "general",
        senderName: "Kerem Aydın",
        senderFaculty: "Mühendislik Fakültesi",
        text: "Ege Pasaportu'ndaki aylık damgaları toplamak efsane motive ediyor. 3 aylık seriyi tutturunca gelen +100 bonus puan ilaç gibi geldi!",
        timestamp: minutesAgoIso(48),
        reactions: { "🔥": 8, "👍": 4 },
        userReacted: [],
      },
      {
        id: "seed-gen-3",
        channelId: "general",
        senderName: "Elif Naz Yılmaz",
        senderFaculty: "İletişim Fakültesi",
        text: "İpucu: Harita sekmesindeki kategori filtreleriyle aktif ayın mekanlarını çok rahat takip edebilirsiniz. Ödül mağazasında Ege Store kuponumu aldım bile!",
        timestamp: minutesAgoIso(21),
        reactions: { "🎉": 5, "🔥": 2 },
        userReacted: [],
      },
    ];
  }

  if (channelId === "faculty") {
    return [
      {
        id: "seed-fac-1",
        channelId: "faculty",
        senderName: "Selin Akbaş",
        senderFaculty: safeFaculty,
        text: `${safeFaculty} ekibi merhaba! Fakülteler Arası Puan Sıralaması'nda üst sıralar için bu ayki görevleri eksiksiz tamamlayalım.`,
        timestamp: minutesAgoIso(55),
        reactions: { "🔥": 5, "👍": 4 },
        userReacted: [],
      },
      {
        id: "seed-fac-2",
        channelId: "faculty",
        senderName: "Mert Yalçın",
        senderFaculty: safeFaculty,
        text: "Kazanılan her Ege Puan doğrudan fakültemizin toplam skoruna ekleniyormuş. Aktif ayın bilmecesini çözdüm, şimdi QR ve konum check-in'lerini tamamlıyorum!",
        timestamp: minutesAgoIso(29),
        reactions: { "🎉": 3, "👍": 3 },
        userReacted: [],
      },
      {
        id: "seed-fac-3",
        channelId: "faculty",
        senderName: "Defne Kaya",
        senderFaculty: safeFaculty,
        text: `Ders çıkışında kampüste denk gelirsek ${safeFaculty} adına seri bonusu için birlikte check-in yapabiliriz!`,
        timestamp: minutesAgoIso(12),
        reactions: { "👍": 2 },
        userReacted: [],
      },
    ];
  }

  // "guide" channel welcome message
  return [
    {
      id: "seed-guide-1",
      channelId: "guide",
      senderName: "Ege Rehber Bot",
      senderFaculty: "Ege'yi Keşfet Asistanı",
      isBot: true,
      text: "Merhaba Egeli! Ben Ege Rehber Bot. Aktif ayındaki bilmeceler için spoiler vermeden ipucu isteyebilir, puan & 3 aylık seri kurallarını, fakülte sıralamanı, QR/konum doğrulamayı veya kampüs ödüllerini bana sorabilirsin.",
      timestamp: minutesAgoIso(5),
      reactions: { "👍": 2, "🎉": 1 },
      userReacted: [],
    },
  ];
}

function persistMessages(
  channelId: ChatChannelId,
  faculty: string,
  messages: ChatMessage[]
): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(
      getChannelStorageKey(channelId, faculty),
      JSON.stringify(messages)
    );
  } catch {
    // Ignore localStorage quota errors
  }
}

function hydrateOwnership(
  messages: ChatMessage[],
  currentUserEmail?: string
): ChatMessage[] {
  if (!currentUserEmail) return messages;
  const normalized = currentUserEmail.trim().toLowerCase();
  return messages.map((msg) => ({
    ...msg,
    isCurrentUser:
      Boolean(msg.senderEmail) &&
      msg.senderEmail?.trim().toLowerCase() === normalized,
  }));
}

class LocalStorageChatProvider implements ChatProvider {
  loadMessages(
    channelId: ChatChannelId,
    faculty: string,
    currentUserEmail?: string
  ): ChatMessage[] {
    if (!isBrowser()) {
      return hydrateOwnership(
        createSeedMessages(channelId, faculty),
        currentUserEmail
      );
    }

    const key = getChannelStorageKey(channelId, faculty);
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return hydrateOwnership(parsed, currentUserEmail);
        }
      }
    } catch {
      // Fall through to seeded messages
    }

    const seeded = createSeedMessages(channelId, faculty);
    persistMessages(channelId, faculty, seeded);
    return hydrateOwnership(seeded, currentUserEmail);
  }

  appendMessage(
    channelId: ChatChannelId,
    faculty: string,
    msg: Omit<ChatMessage, "id" | "timestamp">
  ): ChatMessage[] {
    const existing = this.loadMessages(channelId, faculty, msg.senderEmail);
    const nextMessage: ChatMessage = {
      ...msg,
      channelId,
      id: createMessageId(channelId),
      timestamp: new Date().toISOString(),
      reactions: msg.reactions ?? {},
      userReacted: msg.userReacted ?? [],
    };
    const updated = [...existing, nextMessage];
    persistMessages(channelId, faculty, updated);
    return updated;
  }

  toggleReaction(
    channelId: ChatChannelId,
    faculty: string,
    messageId: string,
    emoji: string
  ): ChatMessage[] {
    const existing = this.loadMessages(channelId, faculty);
    const updated = existing.map((msg) => {
      if (msg.id !== messageId) return msg;
      const currentReactions = { ...(msg.reactions ?? {}) };
      const currentUserReacted = [...(msg.userReacted ?? [])];
      const alreadyIndex = currentUserReacted.indexOf(emoji);

      if (alreadyIndex >= 0) {
        currentUserReacted.splice(alreadyIndex, 1);
        const nextCount = (currentReactions[emoji] ?? 1) - 1;
        if (nextCount <= 0) {
          delete currentReactions[emoji];
        } else {
          currentReactions[emoji] = nextCount;
        }
      } else {
        currentUserReacted.push(emoji);
        currentReactions[emoji] = (currentReactions[emoji] ?? 0) + 1;
      }

      return {
        ...msg,
        reactions: currentReactions,
        userReacted: currentUserReacted,
      };
    });

    persistMessages(channelId, faculty, updated);
    return updated;
  }

  resetStorage(faculty: string): void {
    if (!isBrowser()) return;
    try {
      window.localStorage.removeItem(getChannelStorageKey("general", faculty));
      window.localStorage.removeItem(getChannelStorageKey("faculty", faculty));
      window.localStorage.removeItem(getChannelStorageKey("guide", faculty));
    } catch {
      // Ignore storage errors
    }
  }
}

export class SupabaseChatProvider implements ChatProvider {
  private readonly localFallback = new LocalStorageChatProvider();

  loadMessages(
    channelId: ChatChannelId,
    faculty: string,
    currentUserEmail?: string
  ): ChatMessage[] {
    return this.localFallback.loadMessages(channelId, faculty, currentUserEmail);
  }

  appendMessage(
    channelId: ChatChannelId,
    faculty: string,
    msg: Omit<ChatMessage, "id" | "timestamp">
  ): ChatMessage[] {
    const updated = this.localFallback.appendMessage(channelId, faculty, msg);
    const supabase = getSupabaseClient();
    if (supabase) {
      void this.insertSupabaseMessage(channelId, msg);
    }
    return updated;
  }

  toggleReaction(
    channelId: ChatChannelId,
    faculty: string,
    messageId: string,
    emoji: string
  ): ChatMessage[] {
    const updated = this.localFallback.toggleReaction(
      channelId,
      faculty,
      messageId,
      emoji
    );
    const target = updated.find((m) => m.id === messageId);
    const supabase = getSupabaseClient();
    if (supabase && target) {
      void supabase
        .from("chat_messages")
        .update({ reactions: target.reactions ?? {} })
        .eq("id", messageId);
    }
    return updated;
  }

  resetStorage(faculty: string): void {
    this.localFallback.resetStorage(faculty);
  }

  async fetchMessagesFromSupabase(
    channelId: ChatChannelId,
    faculty: string,
    currentUserEmail?: string
  ): Promise<ChatMessage[]> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return this.loadMessages(channelId, faculty, currentUserEmail);
    }

    try {
      let query = supabase
        .from("chat_messages")
        .select("id, channel_id, sender_name, sender_faculty, is_bot, text, reactions, created_at")
        .eq("channel_id", channelId)
        .order("created_at", { ascending: true })
        .limit(100);

      if (channelId === "faculty") {
        query = query.eq("sender_faculty", faculty);
      }

      const { data, error } = await query;
      if (error || !data || data.length === 0) {
        return this.loadMessages(channelId, faculty, currentUserEmail);
      }

      return data.map((row) => ({
        id: String(row.id),
        channelId: row.channel_id as ChatChannelId,
        senderName: String(row.sender_name ?? "Egeli Kaşif"),
        senderFaculty: String(row.sender_faculty ?? faculty),
        isBot: Boolean(row.is_bot),
        text: String(row.text ?? ""),
        timestamp: String(row.created_at ?? new Date().toISOString()),
        reactions:
          row.reactions && typeof row.reactions === "object"
            ? (row.reactions as Record<string, number>)
            : {},
        userReacted: [],
      }));
    } catch {
      return this.loadMessages(channelId, faculty, currentUserEmail);
    }
  }

  private async insertSupabaseMessage(
    channelId: ChatChannelId,
    msg: Omit<ChatMessage, "id" | "timestamp">
  ): Promise<void> {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    try {
      const { data } = await supabase.auth.getUser();
      await supabase.from("chat_messages").insert({
        channel_id: channelId,
        user_id: msg.isBot ? null : data.user?.id ?? null,
        sender_name: msg.senderName,
        sender_faculty: msg.senderFaculty,
        is_bot: Boolean(msg.isBot),
        text: msg.text,
        reactions: msg.reactions ?? {},
      });
    } catch {
      // Ignore background insert errors when offline/unauthenticated
    }
  }
}

const localChatProvider = new LocalStorageChatProvider();
const supabaseChatProvider = new SupabaseChatProvider();

export function getChatProvider(): ChatProvider {
  return isSupabaseConfigured() ? supabaseChatProvider : localChatProvider;
}

export const chatService: ChatProvider = getChatProvider();

export function loadChannelMessages(
  channelId: ChatChannelId,
  faculty: string,
  currentUserEmail?: string
): ChatMessage[] {
  return getChatProvider().loadMessages(channelId, faculty, currentUserEmail);
}

export function appendChannelMessage(
  channelId: ChatChannelId,
  faculty: string,
  msg: Omit<ChatMessage, "id" | "timestamp">
): ChatMessage[] {
  return getChatProvider().appendMessage(channelId, faculty, msg);
}

export function toggleMessageReaction(
  channelId: ChatChannelId,
  faculty: string,
  messageId: string,
  emoji: string
): ChatMessage[] {
  return getChatProvider().toggleReaction(channelId, faculty, messageId, emoji);
}

export function resetChatStorage(faculty: string): void {
  getChatProvider().resetStorage(faculty);
}

function includesAny(normalizedText: string, keywords: string[]): boolean {
  return keywords.some((kw) => normalizedText.includes(kw));
}

export function generateGuideBotReply(
  userText: string,
  ctx: GuideBotContext
): string {
  const query = normalizeTurkishText(userText);

  // 1. Future / locked months inquiry — strictly protect future spoilers
  if (
    includesAny(query, [
      "gelecek ay",
      "sonraki ay",
      "diger ay",
      "neden kilitli",
      "kilitli ay",
      "acilmadi",
    ])
  ) {
    return `Ege'yi Keşfet'te yalnızca aktif ay (${ctx.activeMonthName}, Ay ${ctx.currentActiveMonth}) ve tamamladığın geçmiş aylar açıktır. Gelecek ayların bilmeceleri ve mekanları sürpriz kalması için kilitlidir; ${ctx.activeMonthName} ayındaki kalan ${ctx.remainingTasksCount} görevi tamamladığında bir sonraki ay otomatik olarak açılır!`;
  }

  // 2. Active month hints (NEVER reveal answers or future months)
  if (
    includesAny(query, [
      "ipucu",
      "bilmece",
      "soru",
      "bulamiyorum",
      "cevap",
      "nerede",
      "mekan",
      "kilit",
    ])
  ) {
    if (ctx.activeMonthLockedHints.length === 0) {
      if (ctx.remainingTasksCount > 0) {
        return `${ctx.activeMonthName} ayındaki tüm bilmeceleri zaten çözdün, harika gidiyorsun ${ctx.userName}! Şimdi kilidi açılan mekanlardaki kalan ${ctx.remainingTasksCount} fiziksel görevi tamamlayarak +150 Ay Bonusu'nu kapabilirsin.`;
      }
      return `${ctx.activeMonthName} ayının tüm bilmecelerini ve saha görevlerini tamamladın! Yeni hedefler için 12 Ay yol haritasına göz atabilirsin.`;
    }

    const hintsList = ctx.activeMonthLockedHints
      .map((item, idx) => `${idx + 1}) [${item.category}] ${item.hint}`)
      .join(" ");

    return `${ctx.activeMonthName} (Ay ${ctx.currentActiveMonth}) için cevabı bozmadan ipuçların burada: ${hintsList} — Görevler sekmesindeki hızlı seçenek çiplerini de kullanabilirsin!`;
  }

  // 3. Scoring, points & 3-month streak bonus rules
  if (
    includesAny(query, [
      "puan",
      "seri",
      "streak",
      "bonus",
      "seviye",
      "nasil kazan",
      "kac puan",
    ])
  ) {
    return `Puan ve seri sistemi şöyle işler: 1. Aşama bilmece çözümü +50 Ege Puan, 2. Aşama fiziksel görevler (QR/konum/aksiyon/oylama) +30 ile +50 Ege Puan kazandırır. Bir ayın tüm görevlerini bitirdiğinde +150 Ay Tamamlama Bonusu ve özel ay rozeti gelir. Art arda her 3 ayda bir (3, 6, 9, 12. aylar) ekstra +100 Ege Serisi Bonusu açılır! Şu an ${ctx.points} Ege Puanın ve ${ctx.streakCount} aylık serin var.`;
  }

  // 4. Faculty standings & leaderboard
  if (
    includesAny(query, [
      "fakulte",
      "siralama",
      "liderlik",
      "kacinci",
      "yarisma",
      "skor",
    ])
  ) {
    const rankInfo =
      ctx.facultyRank !== null
        ? `${ctx.faculty} şu an Fakülteler Arası Puan Sıralaması'nda ${ctx.facultyRank}. sırada!`
        : `${ctx.faculty} için sıralama Pasaport → Liderlik sekmesinde canlı güncelleniyor.`;
    return `${rankInfo} Kazandığın her Ege Puan doğrudan fakültenin toplam skoruna eklenir. ${ctx.activeMonthName} ayındaki kalan ${ctx.remainingTasksCount} görevi tamamlayarak fakülteni bir üst sıraya taşıyabilirsin!`;
  }

  // 5. QR / Geolocation / Action / Vote verification help
  if (
    includesAny(query, [
      "qr",
      "kamera",
      "konum",
      "gps",
      "simule",
      "simulasyon",
      "dogrula",
      "barkod",
      "oyla",
      "tarama",
    ])
  ) {
    return `2. Aşama fiziksel görevlerde 4 doğrulama yöntemi var: QR kod okutma (kamera ile gerçek tarama), GPS konum doğrulama (Bornova Kampüsü mekanına 250 m yakınlık), aksiyon/barkod onayı ve yemekhane menü oylaması. Masaüstünde veya kamera/GPS izni kapalıyken test etmek istersen doğrulama penceresindeki "Simüle Et" butonunu güvenle kullanabilirsin.`;
  }

  // 6. Rewards, vouchers & badges
  if (
    includesAny(query, [
      "odul",
      "kupon",
      "pasaport",
      "rozet",
      "store",
      "termos",
      "havuz",
      "yemek",
      "indirim",
    ])
  ) {
    return `Şu an harcanabilir ${ctx.points} Ege Puanın bulunuyor! Pasaport → Kampüs Ödülleri sekmesinden Ege Store indirimi, ücretsiz yemekhane öğünü, Olimpik Havuz bileti veya Ege Logolu Termos için anında "EGE-2026-XXXX" dijital kuponu üretebilirsin. Üstelik ödül harcaması seviyeni veya fakülte sıralamanı düşürmez!`;
  }

  // 7. Friendly fallback
  return `Selam ${ctx.userName}! Şu an aktif ayın ${ctx.activeMonthName} (Ay ${ctx.currentActiveMonth}), ${ctx.points} Ege Puanın, ${ctx.streakCount} aylık serin ve bu ayda kalan ${ctx.remainingTasksCount} görevin bulunuyor. Bana "bu ay için ipucu", "puan ve seri bonusu", "fakülte sıralamamız", "QR/konum doğrulama" veya "kampüs ödülleri" hakkında soru sorabilirsin!`;
}
