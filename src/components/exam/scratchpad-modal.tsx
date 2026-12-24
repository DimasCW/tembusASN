"use client";

import { useEffect, useRef, useState } from "react";
import { Eraser, PenTool, RotateCcw, Trash2, X } from "lucide-react";

interface ScratchpadModalProps {
  open: boolean;
  onClose: () => void;
  questionLabel?: string;
}

const PEN_COLORS = [
  { id: "cyan", hex: "#38BDF8", label: "Biru" },
  { id: "amber", hex: "#FBBF24", label: "Kuning" },
  { id: "emerald", hex: "#34D399", label: "Hijau" },
  { id: "rose", hex: "#FB7185", label: "Merah" },
  { id: "white", hex: "#F8FAFC", label: "Putih" },
];

export function ScratchpadModal({
  open,
  onClose,
  questionLabel = "Kertas Buram Digital",
}: ScratchpadModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const historyRef = useRef<ImageData[]>([]);
  const [penColor, setPenColor] = useState("#38BDF8");
  const [isEraser, setIsEraser] = useState(false);
  const [lineWidth, setLineWidth] = useState(2.8);
  const [canUndo, setCanUndo] = useState(false);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(rect.width * dpr)) {
      canvas.width = Math.max(300, Math.round(rect.width * dpr));
      canvas.height = Math.max(240, Math.round(rect.height * dpr));
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.scale(dpr, dpr);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
      }
    }
  }, [open]);

  if (!open) return null;

  function getPoint(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    // Save snapshot for undo
    try {
      const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
      historyRef.current = [...historyRef.current.slice(-14), snap];
      setCanUndo(true);
    } catch {
      // ignore
    }

    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.globalCompositeOperation = isEraser ? "destination-out" : "source-over";
    ctx.strokeStyle = penColor;
    ctx.lineWidth = isEraser ? 22 : lineWidth;
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    try {
      canvasRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  }

  function handleUndo() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || historyRef.current.length === 0) return;
    const prev = historyRef.current.pop();
    if (prev) {
      ctx.putImageData(prev, 0, 0);
    }
    setCanUndo(historyRef.current.length > 0);
  }

  function handleClear() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    try {
      const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
      historyRef.current = [...historyRef.current.slice(-14), snap];
      setCanUndo(true);
    } catch {
      // ignore
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-3 backdrop-blur-[2px] sm:items-center sm:p-6">
      <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/[0.14] bg-[#0C1018] shadow-2xl">
        {/* Header Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#111622] px-4 py-3">
          <div className="flex items-center gap-2">
            <PenTool className="h-4 w-4 text-[#00D2FF]" />
            <span className="text-xs font-bold text-white">{questionLabel}</span>
            <span className="hidden text-[11px] text-[#7E8EA6] sm:inline">
              • Coret hitungan deret, aljabar &amp; sketsa meja bundar
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-[#D0D8E8] hover:bg-white/15 hover:text-white"
            aria-label="Tutup kertas buram"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawing Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] bg-[#0E131E] px-4 py-2">
          <div className="flex items-center gap-1.5">
            {PEN_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                title={`Pena ${c.label}`}
                onClick={() => {
                  setPenColor(c.hex);
                  setIsEraser(false);
                }}
                className={`h-6 w-6 rounded-full border-2 transition-transform ${
                  !isEraser && penColor === c.hex
                    ? "scale-110 border-white ring-2 ring-white/30"
                    : "border-transparent opacity-80 hover:opacity-100"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}

            <div className="mx-1 h-4 w-px bg-white/10" />

            <button
              type="button"
              onClick={() => setIsEraser((prev) => !prev)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                isEraser
                  ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                  : "border-white/10 bg-white/[0.04] text-[#B4C0D4] hover:text-white"
              }`}
            >
              <Eraser className="h-3.5 w-3.5" />
              Hapus
            </button>

            <select
              aria-label="Ketebalan garis"
              value={lineWidth}
              onChange={(e) => {
                setLineWidth(Number(e.target.value));
                setIsEraser(false);
              }}
              className="rounded-lg border border-white/10 bg-[#121826] px-2 py-1 text-[11px] text-[#D0D8E8]"
            >
              <option value={2}>Tipis</option>
              <option value={2.8}>Sedang</option>
              <option value={5}>Tebal</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!canUndo}
              onClick={handleUndo}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-[#C8D4E6] hover:bg-white/10 disabled:opacity-35"
            >
              <RotateCcw className="h-3 w-3" />
              Undo
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/20"
            >
              <Trash2 className="h-3 w-3" />
              Bersihkan
            </button>
          </div>
        </div>

        {/* Dot-Grid Canvas */}
        <div
          className="relative h-[320px] w-full select-none sm:h-[380px]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(148,163,184,0.18) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="h-full w-full cursor-crosshair touch-none"
          />
        </div>
      </div>
    </div>
  );
}
