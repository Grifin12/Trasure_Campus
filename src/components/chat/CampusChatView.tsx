"use client";

import * as React from "react";
import {
  Bot,
  Building2,
  MessageCircle,
  Send,
  Sparkles,
  Users,
} from "lucide-react";
import { EgeWave } from "@/components/brand/EgeWave";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useGame } from "@/context/GameContext";
import { cn } from "@/lib/utils";
import {
  CHANNEL_QUICK_PROMPTS,
  appendChannelMessage,
  generateGuideBotReply,
  loadChannelMessages,
  toggleMessageReaction,
  type ChatChannelId,
  type ChatMessage,
  type GuideBotContext,
} from "@/services/chat";

const REACTION_EMOJIS = ["👍", "🎉", "🔥"] as const;

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "EG";
  if (parts.length === 1) return parts[0].slice(0, 2).toLocaleUpperCase("tr-TR");
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toLocaleUpperCase("tr-TR");
}

function formatMessageTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function CampusChatView() {
  const {
    user,
    points,
    streakCount,
    currentActiveMonth,
    chapters,
    locations,
    facultyStandings,
    locationProgress,
    monthProgress,
  } = useGame();

  const userName = user?.fullName ?? "Egeli Kaşif";
  const userEmail = user?.email ?? "ogrenci@ogrenci.ege.edu.tr";
  const userFaculty = user?.faculty ?? "Mühendislik Fakültesi";

  const [activeChannel, setActiveChannel] = React.useState<ChatChannelId>("general");
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [draft, setDraft] = React.useState("");
  const [isBotTyping, setIsBotTyping] = React.useState(false);

  const listRef = React.useRef<HTMLDivElement>(null);
  const botTimerRef = React.useRef<number | null>(null);

  const clearPendingBotTimer = React.useCallback(() => {
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
    setIsBotTyping(false);
  }, []);

  React.useEffect(() => {
    clearPendingBotTimer();
    const loaded = loadChannelMessages(activeChannel, userFaculty, userEmail);
    setMessages(loaded);
  }, [activeChannel, userFaculty, userEmail, clearPendingBotTimer]);

  React.useEffect(() => {
    return () => {
      if (botTimerRef.current !== null) {
        window.clearTimeout(botTimerRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: "smooth",
    });
  }, [messages.length, isBotTyping, activeChannel]);

  const guideBotContext = React.useMemo<GuideBotContext>(() => {
    const activeMonthChapter =
      chapters.find((c) => c.month === currentActiveMonth) ?? chapters[0];
    const facultyStanding = facultyStandings.find((f) => f.isUserFaculty);
    const activeMonthProgress = monthProgress(currentActiveMonth);

    // Strictly restrict hints to ONLY locked locations in currentActiveMonth.
    const activeMonthLockedHints = locations
      .filter((loc) => loc.month === currentActiveMonth)
      .filter((loc) => !locationProgress(loc.id).riddleSolved)
      .map((loc) => ({
        category: loc.category,
        hint: loc.riddle.hint,
      }));

    return {
      userName,
      faculty: userFaculty,
      points,
      streakCount,
      facultyRank: facultyStanding?.rank ?? null,
      currentActiveMonth,
      activeMonthName: activeMonthChapter?.name ?? `${currentActiveMonth}. Ay`,
      activeMonthLockedHints,
      remainingTasksCount: Math.max(
        0,
        activeMonthProgress.totalSubTasks - activeMonthProgress.completedSubTasks
      ),
    };
  }, [
    chapters,
    currentActiveMonth,
    facultyStandings,
    locationProgress,
    locations,
    monthProgress,
    points,
    streakCount,
    userFaculty,
    userName,
  ]);

  const sendMessageText = React.useCallback(
    (rawText: string) => {
      const cleaned = rawText.trim();
      if (!cleaned) return;

      const channelAtSend = activeChannel;
      const updated = appendChannelMessage(channelAtSend, userFaculty, {
        channelId: channelAtSend,
        senderName: userName,
        senderEmail: userEmail,
        senderFaculty: userFaculty,
        isCurrentUser: true,
        text: cleaned,
      });
      setMessages(updated);
      setDraft("");

      if (channelAtSend === "guide") {
        clearPendingBotTimer();
        setIsBotTyping(true);
        const replyText = generateGuideBotReply(cleaned, guideBotContext);
        botTimerRef.current = window.setTimeout(() => {
          const withBotReply = appendChannelMessage("guide", userFaculty, {
            channelId: "guide",
            senderName: "Ege Rehber Bot",
            senderFaculty: "Ege'yi Keşfet Asistanı",
            isBot: true,
            isCurrentUser: false,
            text: replyText,
          });
          setMessages(withBotReply);
          setIsBotTyping(false);
          botTimerRef.current = null;
        }, 260);
      }
    },
    [
      activeChannel,
      clearPendingBotTimer,
      guideBotContext,
      userEmail,
      userFaculty,
      userName,
    ]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessageText(draft);
  };

  const handleToggleReaction = (messageId: string, emoji: string) => {
    const updated = toggleMessageReaction(
      activeChannel,
      userFaculty,
      messageId,
      emoji
    );
    setMessages(updated);
  };

  const quickPrompts = CHANNEL_QUICK_PROMPTS[activeChannel] ?? [];

  const channelMeta: Record<
    ChatChannelId,
    {
      title: string;
      subtitle: string;
      placeholder: string;
      badgeLabel: string;
    }
  > = {
    general: {
      title: "Genel Kampüs",
      subtitle: "Bornova Kampüsü öğrencileri arasında canlı keşif sohbeti",
      placeholder: "Bornova Kampüsü'ne mesaj yaz...",
      badgeLabel: "Tüm Fakülteler",
    },
    faculty: {
      title: "Fakültem",
      subtitle: `${userFaculty} takım dayanışması ve sıralama sohbeti`,
      placeholder: `${userFaculty} kanalına mesaj yaz...`,
      badgeLabel: userFaculty,
    },
    guide: {
      title: "Ege Rehber",
      subtitle: "Aktif ay ipuçları, puan kuralları, QR/GPS ve ödül yardımcısı",
      placeholder: "Ege Rehber Bot'a soru sor (örn. aktif ay ipucu, seri bonusu)...",
      badgeLabel: "Ege Rehber Bot",
    },
  };

  const currentMeta = channelMeta[activeChannel];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 pb-6">
      {/* ==================== AIRY AEGEAN HEADER BANNER ==================== */}
      <section
        aria-label="Kampüs Sohbeti Üst Bilgi"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0EA5E9] via-[#2BB5E8] to-[#4338CA] text-white shadow-[0_14px_34px_-12px_rgba(14,165,233,0.4)] dark:border dark:border-cyan-400/20 dark:from-[#0B2340] dark:via-[#123158] dark:to-[#1E1B4B] dark:shadow-[0_14px_38px_-14px_rgba(34,211,238,0.26)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-14 h-48 w-48 rounded-full bg-white/20 blur-3xl dark:bg-cyan-400/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-8 bottom-0 h-32 w-32 rounded-full bg-cyan-200/25 blur-2xl dark:bg-indigo-500/20"
        />

        <div className="relative z-10 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-white backdrop-blur-md">
                <MessageCircle className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-100">
                  Bornova Kampüsü Topluluğu
                </p>
                <h1 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                  Kampüs Sohbeti
                </h1>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-80" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-300" />
              </span>
              <span>Kampüste aktif</span>
            </div>
          </div>

          {/* 3 Sleek Pill Channel Switchers */}
          <div
            role="tablist"
            aria-label="Sohbet Kanalları"
            className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl border border-white/25 bg-white/15 p-1.5 backdrop-blur-md dark:border-cyan-400/20 dark:bg-[#07111F]/45"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeChannel === "general"}
              onClick={() => setActiveChannel("general")}
              className={cn(
                "flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-center transition-all sm:flex-row sm:gap-2 sm:px-3",
                activeChannel === "general"
                  ? "bg-white text-sky-700 shadow-sm dark:bg-[#0C1B2E] dark:text-cyan-300 dark:ring-1 dark:ring-cyan-400/35"
                  : "text-white/90 hover:bg-white/15 hover:text-white"
              )}
            >
              <Users className="h-4 w-4 shrink-0" />
              <span className="truncate font-display text-xs font-bold sm:text-sm">
                Genel Kampüs
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeChannel === "faculty"}
              onClick={() => setActiveChannel("faculty")}
              className={cn(
                "flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-center transition-all sm:flex-row sm:gap-2 sm:px-3",
                activeChannel === "faculty"
                  ? "bg-white text-indigo-700 shadow-sm dark:bg-[#0C1B2E] dark:text-cyan-300 dark:ring-1 dark:ring-cyan-400/35"
                  : "text-white/90 hover:bg-white/15 hover:text-white"
              )}
            >
              <Building2 className="h-4 w-4 shrink-0" />
              <div className="min-w-0 text-center sm:text-left">
                <span className="block truncate font-display text-xs font-bold sm:text-sm">
                  Fakültem
                </span>
                <span
                  className={cn(
                    "hidden max-w-[140px] truncate text-[10px] font-medium md:block",
                    activeChannel === "faculty"
                      ? "text-indigo-500 dark:text-cyan-200/80"
                      : "text-sky-100/90"
                  )}
                >
                  {userFaculty}
                </span>
              </div>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeChannel === "guide"}
              onClick={() => setActiveChannel("guide")}
              className={cn(
                "flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-center transition-all sm:flex-row sm:gap-2 sm:px-3",
                activeChannel === "guide"
                  ? "bg-white text-sky-700 shadow-sm dark:bg-[#0C1B2E] dark:text-cyan-300 dark:ring-1 dark:ring-cyan-400/35"
                  : "text-white/90 hover:bg-white/15 hover:text-white"
              )}
            >
              <Bot className="h-4 w-4 shrink-0" />
              <span className="truncate font-display text-xs font-bold sm:text-sm">
                Ege Rehber
              </span>
              <span
                className={cn(
                  "hidden shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold sm:inline",
                  activeChannel === "guide"
                    ? "bg-sky-100 text-sky-700 dark:bg-cyan-500/20 dark:text-cyan-200"
                    : "bg-white/20 text-white"
                )}
              >
                Bot
              </span>
            </button>
          </div>
        </div>

        <EgeWave position="bottom" variant="subtle" className="relative z-0 -mt-3 opacity-90" />
      </section>

      {/* ==================== CHAT WORKSPACE CARD ==================== */}
      <Card className="flex flex-col overflow-hidden rounded-3xl border-sky-100/90 bg-white/95 shadow-[0_12px_32px_-12px_rgba(14,165,233,0.16)] dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95">
        {/* Channel Context Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-100/80 bg-gradient-to-r from-sky-50/80 via-white to-indigo-50/50 px-4 py-3 dark:border-cyan-400/15 dark:from-[#11243C]/90 dark:via-[#0C1B2E] dark:to-[#131C3A] sm:px-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-sm font-bold text-slate-800 dark:text-slate-100 sm:text-base">
                {currentMeta.title}
              </h2>
              <Badge
                variant={activeChannel === "guide" ? "turquoise" : "secondary"}
                className="max-w-[220px] truncate rounded-full border-sky-200/70 bg-sky-100/80 text-[11px] text-sky-800 dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200"
              >
                {activeChannel === "guide" && <Sparkles className="h-3 w-3 shrink-0" />}
                <span className="truncate">{currentMeta.badgeLabel}</span>
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-300">
              {currentMeta.subtitle}
            </p>
          </div>

          <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-sky-700 ring-1 ring-sky-100 dark:bg-[#11243C] dark:text-cyan-300 dark:ring-cyan-400/25">
            {messages.length} mesaj
          </span>
        </div>

        {/* Scrollable Message Canvas (Soft Sea-Mist / Midnight Sea) */}
        <div
          ref={listRef}
          aria-live="polite"
          className="flex h-[52dvh] min-h-[320px] max-h-[540px] flex-col gap-3.5 overflow-y-auto bg-[#F4FAFD] px-3.5 py-4 dark:bg-[#07111F] sm:px-5"
        >
          {messages.length === 0 ? (
            <div className="my-auto flex flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100/80 text-sky-600 dark:bg-cyan-500/15 dark:text-cyan-300">
                <MessageCircle className="h-6 w-6" />
              </div>
              <p className="mt-3 font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                Sohbeti ilk sen başlat!
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-300">
                Aşağıdaki hızlı sorulardan birine dokunabilir veya kendi mesajını gönderebilirsin.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine =
                Boolean(msg.isCurrentUser) ||
                (Boolean(msg.senderEmail) && msg.senderEmail === userEmail);
              const isBot = Boolean(msg.isBot);

              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex w-full gap-2.5",
                    isMine ? "justify-end" : "justify-start"
                  )}
                >
                  {/* Peer / Bot Avatar */}
                  {!isMine && (
                    <div
                      className={cn(
                        "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl font-display text-xs font-bold shadow-sm",
                        isBot
                          ? "bg-gradient-to-br from-[#0EA5E9] to-[#4338CA] text-white ring-2 ring-sky-200 dark:ring-cyan-400/30"
                          : "border border-sky-200/80 bg-white text-indigo-700 dark:border-cyan-400/25 dark:bg-[#11243C] dark:text-cyan-300"
                      )}
                    >
                      {isBot ? (
                        <Bot className="h-4 w-4" />
                      ) : (
                        getInitials(msg.senderName)
                      )}
                    </div>
                  )}

                  {/* Message Column */}
                  <div
                    className={cn(
                      "flex max-w-[85%] flex-col sm:max-w-[76%]",
                      isMine ? "items-end" : "items-start"
                    )}
                  >
                    {/* Sender Metadata */}
                    <div
                      className={cn(
                        "mb-1 flex flex-wrap items-center gap-1.5 px-1 text-[11px]",
                        isMine ? "justify-end" : "justify-start"
                      )}
                    >
                      <span className="font-display font-bold text-slate-800 dark:text-slate-100">
                        {isMine ? "Sen" : msg.senderName}
                      </span>

                      {isBot ? (
                        <Badge className="border-sky-200 bg-sky-100 px-2 py-0 text-[10px] font-bold text-sky-800 dark:border-cyan-400/30 dark:bg-cyan-500/20 dark:text-cyan-200">
                          Ege Rehber Bot
                        </Badge>
                      ) : (
                        !isMine && (
                          <span className="max-w-[170px] truncate rounded-full bg-indigo-50/90 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">
                            {msg.senderFaculty}
                          </span>
                        )
                      )}

                      <span className="text-[10px] text-slate-400">
                        {formatMessageTime(msg.timestamp)}
                      </span>
                    </div>

                    {/* Message Bubble */}
                    <div
                      className={cn(
                        "rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                        isMine
                          ? "rounded-br-md bg-gradient-to-br from-[#0EA5E9] to-[#3B82F6] text-white shadow-sm dark:from-[#0284C7] dark:to-[#4338CA]"
                          : isBot
                            ? "rounded-bl-md border border-sky-200/80 bg-sky-50/90 text-slate-800 shadow-[0_4px_14px_-6px_rgba(14,165,233,0.18)] dark:border-cyan-400/25 dark:bg-[#11243C]/95 dark:text-slate-100"
                            : "rounded-bl-md border border-sky-100/90 bg-white text-slate-800 shadow-[0_4px_14px_-6px_rgba(14,165,233,0.12)] dark:border-cyan-400/15 dark:bg-[#0E2036] dark:text-slate-100"
                      )}
                    >
                      <p className="whitespace-pre-line break-words">{msg.text}</p>
                    </div>

                    {/* Interactive Emoji Reactions */}
                    <div
                      className={cn(
                        "mt-1.5 flex flex-wrap items-center gap-1",
                        isMine ? "justify-end" : "justify-start"
                      )}
                    >
                      {REACTION_EMOJIS.map((emoji) => {
                        const count = msg.reactions?.[emoji] ?? 0;
                        const reacted = Boolean(msg.userReacted?.includes(emoji));
                        return (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => handleToggleReaction(msg.id, emoji)}
                            aria-label={`${emoji} tepkisi ver`}
                            aria-pressed={reacted}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold transition-all active:scale-95",
                              reacted
                                ? "border-amber-300 bg-amber-50 text-amber-800 shadow-sm dark:border-amber-400/45 dark:bg-amber-500/20 dark:text-amber-200"
                                : count > 0
                                  ? "border-sky-100 bg-white text-slate-600 hover:border-sky-300 dark:border-cyan-400/20 dark:bg-[#11243C] dark:text-slate-200 dark:hover:border-cyan-400/40"
                                  : "border-transparent bg-transparent text-slate-400 hover:border-sky-100 hover:bg-white hover:text-slate-700 dark:text-slate-400 dark:hover:border-cyan-400/25 dark:hover:bg-[#11243C] dark:hover:text-slate-200"
                            )}
                          >
                            <span aria-hidden="true">{emoji}</span>
                            {count > 0 && <span>{count}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {/* Smooth Bot Typing Indicator */}
          {isBotTyping && activeChannel === "guide" && (
            <div className="flex items-start gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0EA5E9] to-[#4338CA] text-white ring-2 ring-sky-200 dark:ring-cyan-400/30">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-2xl rounded-bl-md border border-sky-200/80 bg-sky-50/90 px-3.5 py-2.5 text-xs font-semibold text-sky-800 shadow-sm dark:border-cyan-400/25 dark:bg-[#11243C] dark:text-cyan-200">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-sky-500 dark:bg-cyan-400" />
                  <span>Ege Rehber yanıt hazırlıyor...</span>
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Prompt Chips Row */}
        {quickPrompts.length > 0 && (
          <div className="border-t border-sky-100/80 bg-white px-3.5 py-2.5 dark:border-cyan-400/15 dark:bg-[#0C1B2E] sm:px-5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <span className="shrink-0 text-[11px] font-semibold text-slate-400">
                Hızlı Gönder:
              </span>
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessageText(prompt)}
                  className="shrink-0 rounded-full border border-sky-200/80 bg-sky-50/80 px-3 py-1 text-xs font-semibold text-sky-800 transition-colors hover:border-sky-400 hover:bg-sky-100/80 active:scale-[0.98] dark:border-cyan-400/25 dark:bg-[#11243C] dark:text-cyan-200 dark:hover:border-cyan-400/45 dark:hover:bg-cyan-500/20"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Sticky Composer Bar */}
        <form
          onSubmit={handleSubmit}
          className="sticky bottom-0 flex items-center gap-2 border-t border-sky-100/80 bg-white/95 p-3 backdrop-blur-sm dark:border-cyan-400/15 dark:bg-[#0C1B2E]/95 sm:p-4"
        >
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={currentMeta.placeholder}
            aria-label="Sohbet mesajı yaz"
            className="h-11 flex-1 rounded-2xl border-sky-200/80 bg-sky-50/40 focus-visible:bg-white dark:border-cyan-400/25 dark:bg-[#11243C] dark:text-slate-100 dark:focus-visible:bg-[#07111F]"
          />
          <Button
            type="submit"
            variant="default"
            disabled={draft.trim().length === 0}
            aria-label="Mesajı Gönder"
            className="h-11 shrink-0 rounded-2xl px-4"
          >
            <Send className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">Gönder</span>
          </Button>
        </form>
      </Card>
    </div>
  );
}
