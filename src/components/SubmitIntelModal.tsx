import { useEffect, useState } from 'react';
import { Box, MapPin, Plus, X } from 'lucide-react';
import { CURRENT_PATCH, MAP_LABELS } from '../data/marathonData';
import type {
  ItemCategory,
  LootItem,
  MapId,
  QuickTip,
  Rarity,
} from '../types/marathon';

interface SubmitIntelModalProps {
  open: boolean;
  defaultTab?: 'tip' | 'item';
  activeMap: MapId;
  onClose: () => void;
  onAddItem: (item: LootItem) => void;
  onAddTip: (mapId: MapId, tip: QuickTip) => void;
}

export function SubmitIntelModal({
  open,
  defaultTab = 'tip',
  activeMap,
  onClose,
  onAddItem,
  onAddTip,
}: SubmitIntelModalProps) {
  const [tab, setTab] = useState<'tip' | 'item'>(defaultTab);

  // Tip fields
  const [tipMap, setTipMap] = useState<MapId>(activeMap);
  const [tipCategory, setTipCategory] = useState<QuickTip['category']>('route');
  const [tipTitle, setTipTitle] = useState('');
  const [tipDetail, setTipDetail] = useState('');
  const [tipUrl, setTipUrl] = useState('');
  const [tipUrlLabel, setTipUrlLabel] = useState('');

  // Item fields
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState<ItemCategory>('salvage');
  const [itemRarity, setItemRarity] = useState<Rarity>('superior');
  const [itemCredits, setItemCredits] = useState('1200');
  const [itemMap, setItemMap] = useState<MapId>(activeMap);
  const [itemContainers, setItemContainers] = useState('');
  const [itemNotes, setItemNotes] = useState('');

  // Sync default tab and active map whenever modal opens
  useEffect(() => {
    if (open) {
      setTab(defaultTab);
      setTipMap(activeMap);
      setItemMap(activeMap);
    }
  }, [open, activeMap, defaultTab]);

  if (!open) return null;

  const handleSubmitTip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tipTitle.trim() || !tipDetail.trim()) return;
    onAddTip(tipMap, {
      id: `custom-tip-${Date.now()}`,
      title: tipTitle.trim(),
      detail: tipDetail.trim(),
      category: tipCategory,
      patchTag: CURRENT_PATCH,
      timestampUrl: tipUrl.trim() || undefined,
      timestampLabel: tipUrlLabel.trim() || (tipUrl.trim() ? 'TIMESTAMPED CLIP' : undefined),
      verifiedCount: 1,
      outdatedCount: 0,
    });
    setTipTitle('');
    setTipDetail('');
    setTipUrl('');
    setTipUrlLabel('');
    onClose();
  };

  const handleSubmitItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    onAddItem({
      id: `custom-item-${Date.now()}`,
      name: itemName.trim(),
      category: itemCategory,
      rarity: itemRarity,
      creditValue: Math.max(0, Number(itemCredits) || 0),
      stackSize: 1,
      maps: [itemMap],
      containers: itemContainers
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      dropNotes:
        itemNotes.trim() || 'Community-logged spawn note on Tau Ceti IV.',
      patchTag: CURRENT_PATCH,
      verifiedCount: 1,
      outdatedCount: 0,
      isCommunityAdded: true,
    });
    setItemName('');
    setItemContainers('');
    setItemNotes('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl border border-[#C4FF00]/45 bg-[#0B0D11] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#222631] px-4 py-3">
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#C4FF00]" />
            <h2 className="font-display text-base font-bold tracking-wider text-white">
              SUBMIT FIELD INTEL // {CURRENT_PATCH}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-[#2A303E] p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 border-b border-[#222631] bg-[#080A0D]">
          <button
            type="button"
            onClick={() => setTab('tip')}
            className={`flex items-center justify-center gap-2 py-2.5 font-mono-tech text-xs font-bold transition cursor-pointer ${
              tab === 'tip'
                ? 'border-b-2 border-[#C4FF00] text-[#C4FF00]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" /> ZONE TIP / WALKTHROUGH
          </button>
          <button
            type="button"
            onClick={() => setTab('item')}
            className={`flex items-center justify-center gap-2 py-2.5 font-mono-tech text-xs font-bold transition cursor-pointer ${
              tab === 'item'
                ? 'border-b-2 border-[#C4FF00] text-[#C4FF00]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Box className="h-3.5 w-3.5" /> LOOT / SPAWN ENTRY
          </button>
        </div>

        <div className="p-4">
          {tab === 'tip' ? (
            <form onSubmit={handleSubmitTip} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                    ZONE
                  </label>
                  <select
                    value={tipMap}
                    onChange={(e) => setTipMap(e.target.value as MapId)}
                    className="w-full border border-[#2C3344] bg-[#07080A] px-2.5 py-2 font-mono-tech text-xs text-white outline-none"
                  >
                    {(Object.keys(MAP_LABELS) as MapId[]).map((m) => (
                      <option key={m} value={m}>
                        {MAP_LABELS[m]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                    CATEGORY
                  </label>
                  <select
                    value={tipCategory}
                    onChange={(e) =>
                      setTipCategory(e.target.value as QuickTip['category'])
                    }
                    className="w-full border border-[#2C3344] bg-[#07080A] px-2.5 py-2 font-mono-tech text-xs text-white outline-none"
                  >
                    <option value="route">ROUTE</option>
                    <option value="secret">SECRET / KEY ROOM</option>
                    <option value="boss">BOSS MECHANIC</option>
                    <option value="audio">AUDIO / TRAP</option>
                    <option value="exfil">EXFIL STRATEGY</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                  SHORT TITLE
                </label>
                <input
                  type="text"
                  required
                  value={tipTitle}
                  onChange={(e) => setTipTitle(e.target.value)}
                  placeholder="e.g. Fast Cryo Archive key spawn behind vents"
                  className="w-full border border-[#2C3344] bg-[#07080A] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#C4FF00]"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                  NO-FLUFF CALLOUT (1–3 SENTENCES)
                </label>
                <textarea
                  required
                  rows={3}
                  value={tipDetail}
                  onChange={(e) => setTipDetail(e.target.value)}
                  placeholder="Exact steps, landmarks, or counters players can read in 5 seconds..."
                  className="w-full border border-[#2C3344] bg-[#07080A] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#C4FF00]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                    YOUTUBE TIMESTAMP URL (OPTIONAL)
                  </label>
                  <input
                    type="url"
                    value={tipUrl}
                    onChange={(e) => setTipUrl(e.target.value)}
                    placeholder="https://youtu.be/...?t=142"
                    className="w-full border border-[#2C3344] bg-[#07080A] px-3 py-2 font-mono-tech text-xs text-white placeholder-slate-500 outline-none focus:border-[#00F0FF]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                    CLIP LABEL (OPTIONAL)
                  </label>
                  <input
                    type="text"
                    value={tipUrlLabel}
                    onChange={(e) => setTipUrlLabel(e.target.value)}
                    placeholder="Jump to 2:22 — Bypass door"
                    className="w-full border border-[#2C3344] bg-[#07080A] px-3 py-2 font-mono-tech text-xs text-white placeholder-slate-500 outline-none focus:border-[#00F0FF]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="border border-[#2C3344] px-3 py-2 font-mono-tech text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="border border-[#C4FF00] bg-[#C4FF00] px-4 py-2 font-mono-tech text-xs font-bold text-[#07080A] hover:brightness-110 cursor-pointer"
                >
                  SAVE TIP TO TERMINAL
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmitItem} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                    ITEM NAME
                  </label>
                  <input
                    type="text"
                    required
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    placeholder="e.g. Cryo Capacitor Core"
                    className="w-full border border-[#2C3344] bg-[#07080A] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#C4FF00]"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                    CREDIT VALUE
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={itemCredits}
                    onChange={(e) => setItemCredits(e.target.value)}
                    className="w-full border border-[#2C3344] bg-[#07080A] px-3 py-2 font-mono-tech text-xs text-white outline-none focus:border-[#C4FF00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                    CATEGORY
                  </label>
                  <select
                    value={itemCategory}
                    onChange={(e) => setItemCategory(e.target.value as ItemCategory)}
                    className="w-full border border-[#2C3344] bg-[#07080A] px-2 py-2 font-mono-tech text-xs text-white outline-none"
                  >
                    <option value="salvage">SALVAGE</option>
                    <option value="key">KEY</option>
                    <option value="valuable">VALUABLE</option>
                    <option value="schema">SCHEMA</option>
                    <option value="consumable">CONSUMABLE</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                    RARITY
                  </label>
                  <select
                    value={itemRarity}
                    onChange={(e) => setItemRarity(e.target.value as Rarity)}
                    className="w-full border border-[#2C3344] bg-[#07080A] px-2 py-2 font-mono-tech text-xs text-white outline-none"
                  >
                    <option value="standard">STANDARD</option>
                    <option value="enhanced">ENHANCED</option>
                    <option value="deluxe">DELUXE</option>
                    <option value="superior">SUPERIOR</option>
                    <option value="prestige">PRESTIGE</option>
                    <option value="contraband">CONTRABAND</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                    PRIMARY ZONE
                  </label>
                  <select
                    value={itemMap}
                    onChange={(e) => setItemMap(e.target.value as MapId)}
                    className="w-full border border-[#2C3344] bg-[#07080A] px-2 py-2 font-mono-tech text-xs text-white outline-none"
                  >
                    {(Object.keys(MAP_LABELS) as MapId[]).map((m) => (
                      <option key={m} value={m}>
                        {MAP_LABELS[m]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                  CONTAINERS (COMMA-SEPARATED)
                </label>
                <input
                  type="text"
                  value={itemContainers}
                  onChange={(e) => setItemContainers(e.target.value)}
                  placeholder="Arms Lockers, Server Racks, Boss Drop"
                  className="w-full border border-[#2C3344] bg-[#07080A] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#C4FF00]"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                  SPAWN & USAGE NOTES
                </label>
                <textarea
                  rows={2}
                  value={itemNotes}
                  onChange={(e) => setItemNotes(e.target.value)}
                  placeholder="Where to farm it and whether it's worth holding..."
                  className="w-full border border-[#2C3344] bg-[#07080A] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#C4FF00]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="border border-[#2C3344] px-3 py-2 font-mono-tech text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="border border-[#C4FF00] bg-[#C4FF00] px-4 py-2 font-mono-tech text-xs font-bold text-[#07080A] hover:brightness-110 cursor-pointer"
                >
                  ADD TO LOOT DATABASE
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
