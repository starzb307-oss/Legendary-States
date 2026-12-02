import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Globe,
  Lock,
  MessageCircle,
  Search,
  Send,
  Swords,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { AvatarEmblem } from './AvatarEmblem';
import type { AvatarFrameId } from './profile';
import type { DirectMessageItem, OnlinePlayerProfile } from './multiplayer';
import { WORLD_COUNTRIES } from './countries';
import { countryCodeToFlag, getLocalizedCountryName } from './countryMaps';
import { LANGUAGES, type LangCode } from './i18n';

interface SocialHubProps {
  myPlayerCode: string;
  myName: string;
  myCountryCode: string;
  myLang: LangCode;
  isAr: boolean;
  onlineCount: number;
  onlinePlayers: OnlinePlayerProfile[];
  friends: OnlinePlayerProfile[];
  incomingRequests: OnlinePlayerProfile[];
  outgoingRequestCodes: string[];
  dmThreads: Record<string, DirectMessageItem[]>;
  onChangeMyCountry: (countryCode: string) => void;
  onSendFriendRequest: (targetPlayerCode: string) => void;
  onRespondRequest: (fromPlayerCode: string, accept: boolean) => void;
  onSendDm: (targetPlayerCode: string, text: string) => void;
  onInviteToRoom: (targetPlayerCode: string, mode: '1v1' | 'coop') => void;
  onCopyPlayerCode: () => void;
}

export const SocialHub: React.FC<SocialHubProps> = ({
  myPlayerCode,
  myName,
  myCountryCode,
  myLang,
  isAr,
  onlineCount,
  onlinePlayers,
  friends,
  incomingRequests,
  outgoingRequestCodes,
  dmThreads,
  onChangeMyCountry,
  onSendFriendRequest,
  onRespondRequest,
  onSendDm,
  onInviteToRoom,
  onCopyPlayerCode,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [langFilter, setLangFilter] = useState<string>('ALL');
  const [selectedChatCode, setSelectedChatCode] = useState<string | null>(
    () => friends[0]?.playerCode ?? null
  );
  const [dmInput, setDmInput] = useState('');
  const [manualFriendCode, setManualFriendCode] = useState('');

  const langMeta = LANGUAGES.find((l) => l.code === myLang) ?? LANGUAGES[0];
  const friendCodeSet = useMemo(() => new Set(friends.map((f) => f.playerCode)), [friends]);
  const outgoingSet = useMemo(() => new Set(outgoingRequestCodes), [outgoingRequestCodes]);

  const filteredOnline = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return onlinePlayers.filter((p) => {
      if (p.playerCode === myPlayerCode) return false;
      if (countryFilter !== 'ALL' && p.countryCode !== countryFilter) return false;
      if (langFilter !== 'ALL' && p.language !== langFilter) return false;
      if (q) {
        const matchName = p.name.toLowerCase().includes(q);
        const matchCode = p.playerCode.toLowerCase().includes(q);
        if (!matchName && !matchCode) return false;
      }
      return true;
    });
  }, [countryFilter, langFilter, myPlayerCode, onlinePlayers, searchQuery]);

  const activeChatFriend = useMemo(
    () => friends.find((f) => f.playerCode === selectedChatCode) ?? null,
    [friends, selectedChatCode]
  );

  const activeThread = useMemo(
    () => (activeChatFriend ? dmThreads[activeChatFriend.playerCode] ?? [] : []),
    [activeChatFriend, dmThreads]
  );

  const getLangNative = (code: string) =>
    LANGUAGES.find((l) => l.code === code)?.nativeName ?? code.toUpperCase();

  return (
    <div className="w-full max-w-4xl flex-1 overflow-y-auto space-y-3 pb-4 pr-0.5">
      {/* Top Player Code Card & Real-Time Online Player Counter */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-[#38A3FF] shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                {isAr ? 'المركز الاجتماعي والأصدقاء' : 'Social Hub & Friends'}
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-display font-bold text-xs tabular-nums whitespace-nowrap">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {isAr ? `المتصلون الآن: ${onlineCount}` : `Online Now: ${onlineCount}`}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap mt-1">
              <span className="text-[11px] font-bold text-slate-500">
                {isAr ? 'كود اللاعب الخاص بك:' : 'Your Player ID:'}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-slate-900 text-amber-300 font-display font-bold text-xs tracking-wider tabular-nums">
                {myPlayerCode}
              </span>
              <button
                type="button"
                onClick={onCopyPlayerCode}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-display font-bold text-[11px] cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                <span>{isAr ? 'نسخ' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* My Country Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 whitespace-nowrap">
            {isAr ? 'دولتي:' : 'My Country:'}
          </span>
          <select
            value={myCountryCode}
            onChange={(e) => onChangeMyCountry(e.target.value)}
            aria-label={isAr ? 'دولتي' : 'My Country'}
            className="px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 max-w-[175px]"
          >
            {WORLD_COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {countryCodeToFlag(c.code)} {getLocalizedCountryName(c.code, c.name, myLang, langMeta.bcp47)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Friend Requests & Quick Add by Player ID */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display font-bold text-sm text-slate-900 flex items-center gap-1.5">
            <UserPlus className="w-4 h-4 text-[#38A3FF]" />
            <span>
              {isAr ? 'طلبات الصداقة والإضافة بالكود' : 'Friend Requests & Add by Player ID'}
            </span>
          </h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = manualFriendCode.trim().toUpperCase();
              if (!clean) return;
              onSendFriendRequest(clean);
              setManualFriendCode('');
            }}
            className="flex items-center gap-1.5"
          >
            <input
              type="text"
              maxLength={12}
              value={manualFriendCode}
              onChange={(e) => setManualFriendCode(e.target.value.toUpperCase())}
              placeholder="LS-XXXXXX"
              className="w-28 sm:w-32 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-display font-bold uppercase text-slate-800"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-[#38A3FF] hover:bg-[#1D8FE8] text-white font-display font-bold text-xs cursor-pointer whitespace-nowrap"
            >
              {isAr ? 'إضافة صديق' : 'Add Friend'}
            </button>
          </form>
        </div>

        {incomingRequests.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {incomingRequests.map((req) => (
              <div
                key={req.playerCode}
                className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-amber-50/80 border border-amber-200"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <AvatarEmblem
                    avatarId={req.avatarId}
                    frameId={(req.frameId as AvatarFrameId) || 'wood'}
                    sizeClass="w-9 h-9"
                  />
                  <div className="min-w-0">
                    <div className="font-display font-bold text-xs text-slate-900 truncate">
                      {countryCodeToFlag(req.countryCode)} {req.name}
                    </div>
                    <div className="text-[10px] font-bold text-slate-500 tabular-nums">
                      {req.playerCode} · {getLangNative(req.language)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onRespondRequest(req.playerCode, true)}
                    className="p-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer"
                    aria-label={isAr ? 'قبول' : 'Accept'}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRespondRequest(req.playerCode, false)}
                    className="p-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 cursor-pointer"
                    aria-label={isAr ? 'رفض' : 'Decline'}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs font-semibold text-slate-400">
            {isAr ? 'لا توجد طلبات صداقة واردة حالياً.' : 'No incoming friend requests right now.'}
          </p>
        )}
      </div>

      {/* Online Players Directory (Filterable by Country & Language) */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display font-bold text-sm text-slate-900 flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-emerald-500" />
            <span>{isAr ? 'اللاعبون المتصلون الآن' : 'Live Online Players'}</span>
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isAr ? 'اسم أو LS-ID...' : 'Name or LS-ID...'}
                className="w-32 sm:w-40 pl-7 pr-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#38A3FF]"
              />
            </div>
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              aria-label={isAr ? 'تصفية بالدولة' : 'Filter by Country'}
              className="px-2 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 max-w-[130px]"
            >
              <option value="ALL">{isAr ? 'كل الدول' : 'All Countries'}</option>
              {WORLD_COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {countryCodeToFlag(c.code)} {getLocalizedCountryName(c.code, c.name, myLang, langMeta.bcp47)}
                </option>
              ))}
            </select>
            <select
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value)}
              aria-label={isAr ? 'تصفية باللغة' : 'Filter by Language'}
              className="px-2 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 max-w-[120px]"
            >
              <option value="ALL">{isAr ? 'كل اللغات' : 'All Languages'}</option>
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredOnline.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
            {filteredOnline.map((p) => {
              const isFriend = friendCodeSet.has(p.playerCode);
              const isPending = outgoingSet.has(p.playerCode);
              return (
                <div
                  key={p.playerCode}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-50 border border-slate-200"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <AvatarEmblem
                      avatarId={p.avatarId}
                      frameId={(p.frameId as AvatarFrameId) || 'wood'}
                      sizeClass="w-9 h-9"
                    />
                    <div className="min-w-0">
                      <div className="font-display font-bold text-xs text-slate-900 truncate">
                        {countryCodeToFlag(p.countryCode)} {p.name}
                      </div>
                      <div className="text-[10px] font-bold text-slate-500 truncate tabular-nums">
                        {p.playerCode} · {getLangNative(p.language)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {isFriend ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onInviteToRoom(p.playerCode, '1v1')}
                          className="px-2 py-1 rounded-lg bg-[#22C55E] hover:bg-[#16A34A] text-white font-display font-bold text-[10px] cursor-pointer whitespace-nowrap"
                          title={isAr ? 'دعوة 1 ضد 1' : 'Invite 1v1'}
                        >
                          1v1
                        </button>
                        <button
                          type="button"
                          onClick={() => onInviteToRoom(p.playerCode, 'coop')}
                          className="px-2 py-1 rounded-lg bg-[#38A3FF] hover:bg-[#1D8FE8] text-white font-display font-bold text-[10px] cursor-pointer whitespace-nowrap"
                          title={isAr ? 'دعوة تعاونية' : 'Invite Co-op'}
                        >
                          {isAr ? 'تعاون' : 'Co-op'}
                        </button>
                      </>
                    ) : isPending ? (
                      <span className="px-2 py-1 rounded-lg bg-amber-100 text-amber-800 font-display font-bold text-[10px] whitespace-nowrap">
                        {isAr ? 'معلق' : 'Pending'}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSendFriendRequest(p.playerCode)}
                        className="px-2.5 py-1 rounded-lg bg-[#38A3FF] hover:bg-[#1D8FE8] text-white font-display font-bold text-[10px] cursor-pointer flex items-center gap-1 whitespace-nowrap"
                      >
                        <UserPlus className="w-3 h-3" />
                        <span>{isAr ? 'إضافة' : 'Add'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs font-semibold text-slate-500">
            {isAr
              ? 'أنت حالياً القائد المتصل الوحيد المطابق لهذا الفلتر — شارك كود اللاعب الخاص بك مع أصدقائك!'
              : 'No other matching players online right now — share your Player ID to invite friends!'}
          </div>
        )}
      </div>

      {/* Mutual Friends & Private Direct Chat (Strictly Unlocked Only After Mutual Accept) */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-bold text-sm text-slate-900 flex items-center gap-1.5">
            <MessageCircle className="w-4 h-4 text-[#38A3FF]" />
            <span>
              {isAr
                ? `الأصدقاء والمحادثة الخاصة (${friends.length})`
                : `Mutual Friends & Direct Chat (${friends.length})`}
            </span>
          </h3>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500">
            <Lock className="w-3 h-3 text-emerald-600" />
            {isAr ? 'مقفلة حتى قبول الصداقة المتبادل' : 'Unlocked on mutual acceptance'}
          </span>
        </div>

        {friends.length === 0 ? (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
            <UserCheck className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="text-xs font-bold text-slate-600">
              {isAr
                ? 'أضف لاعباً واقبلوا طلب الصداقة لفتح المحادثة الخاصة ودعوات المباريات 1v1 / Co-op.'
                : 'Add a player and accept each other’s request to unlock private DM chat & 1v1 / Co-op invites.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Friends Selector List */}
            <div className="space-y-1.5 max-h-64 overflow-y-auto">
              {friends.map((f) => {
                const isSelected = activeChatFriend?.playerCode === f.playerCode;
                const online = onlinePlayers.some((op) => op.playerCode === f.playerCode);
                return (
                  <div
                    key={f.playerCode}
                    className={`p-2 rounded-2xl border-2 transition-all ${
                      isSelected ? 'border-[#38A3FF] bg-sky-50' : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedChatCode(f.playerCode)}
                      className="w-full flex items-center gap-2 text-start cursor-pointer"
                    >
                      <AvatarEmblem
                        avatarId={f.avatarId}
                        frameId={(f.frameId as AvatarFrameId) || 'wood'}
                        sizeClass="w-8 h-8"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-display font-bold text-xs text-slate-900 truncate flex items-center gap-1">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${online ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                          <span>{countryCodeToFlag(f.countryCode)} {f.name}</span>
                        </div>
                        <div className="text-[10px] font-bold text-slate-500 tabular-nums">{f.playerCode}</div>
                      </div>
                    </button>
                    <div className="flex items-center gap-1 mt-1.5">
                      <button
                        type="button"
                        onClick={() => onInviteToRoom(f.playerCode, '1v1')}
                        className="flex-1 py-1 rounded-lg bg-[#22C55E] hover:bg-[#16A34A] text-white font-display font-bold text-[10px] cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Swords className="w-3 h-3" /> 1v1
                      </button>
                      <button
                        type="button"
                        onClick={() => onInviteToRoom(f.playerCode, 'coop')}
                        className="flex-1 py-1 rounded-lg bg-[#38A3FF] hover:bg-[#1D8FE8] text-white font-display font-bold text-[10px] cursor-pointer"
                      >
                        {isAr ? 'تعاون' : 'Co-op'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Private Direct Chat Thread */}
            <div className="md:col-span-2 flex flex-col justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200 min-h-[210px] max-h-64">
              {activeChatFriend ? (
                <>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="font-display font-bold text-xs text-slate-900">
                      {countryCodeToFlag(activeChatFriend.countryCode)} {activeChatFriend.name} ({activeChatFriend.playerCode})
                    </span>
                    <span className="text-[10px] font-bold text-emerald-700">
                      {isAr ? 'صديق مؤكد' : 'Mutual Friend'}
                    </span>
                  </div>

                  <div className="flex-1 overflow-y-auto py-2 space-y-1.5">
                    {activeThread.length === 0 ? (
                      <p className="text-center text-[11px] font-semibold text-slate-400 py-6">
                        {isAr ? 'ابدأ المحادثة الآن!' : 'Say hello to start chatting!'}
                      </p>
                    ) : (
                      activeThread.map((m) => {
                        const isMine = m.fromPlayerCode === myPlayerCode;
                        return (
                          <div
                            key={m.id}
                            className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                          >
                            <div
                              className={`max-w-[82%] px-3 py-1.5 rounded-2xl text-xs font-semibold ${
                                isMine
                                  ? 'bg-[#38A3FF] text-white'
                                  : 'bg-white border border-slate-200 text-slate-800'
                              }`}
                            >
                              {m.text}
                            </div>
                            <span className="text-[9px] text-slate-400 mt-0.5">
                              {isMine ? myName : m.fromName}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const clean = dmInput.trim();
                      if (!clean) return;
                      onSendDm(activeChatFriend.playerCode, clean);
                      setDmInput('');
                    }}
                    className="flex items-center gap-1.5 pt-2 border-t border-slate-200"
                  >
                    <input
                      type="text"
                      maxLength={240}
                      value={dmInput}
                      onChange={(e) => setDmInput(e.target.value)}
                      placeholder={isAr ? 'اكتب رسالة خاصة...' : 'Write a private message...'}
                      className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#38A3FF]"
                    />
                    <button
                      type="submit"
                      className="p-2 rounded-xl bg-[#38A3FF] hover:bg-[#1D8FE8] text-white cursor-pointer shrink-0"
                      aria-label={isAr ? 'إرسال' : 'Send'}
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-xs font-semibold text-slate-400">
                  {isAr ? 'اختر صديقاً لبدء المحادثة' : 'Select a mutual friend to chat'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
