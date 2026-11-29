import { useState, useRef, type KeyboardEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowUp01Icon,
  ArrowUpRight01Icon,
  ComputerIcon,
  Copy01Icon,
  Folder01Icon,
  GitBranchIcon,
  Mic01Icon,
  SparklesIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "@hugeicons/core-free-icons";

import { useTerminalStore } from "@/stores/terminalStore";
import { useAppConfig } from "@/stores/appConfig";

interface AntigravityComposerProps {
  onSend?: (text: string) => void;
}

export default function AntigravityComposer({
  onSend,
}: AntigravityComposerProps) {
  const [text, setText] = useState("");
  const [model, setModel] = useState("Gemini 3.8 Flash Medium");
  const [showModels, setShowModels] = useState(false);
  const runCommand = useTerminalStore((s) => s.runCommand);
  const addLog = useTerminalStore((s) => s.addLog);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const models = [
    "Gemini 3.8 Flash Medium",
    "Gemini 3.5 Pro",
    "Claude 3.7 Sonnet",
  ];

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;

    if (trimmed.startsWith("/")) {
      runCommand(trimmed.slice(1));
    } else {
      addLog({
        type: "command",
        text: `Prompt [${model}]: ${trimmed}`,
      });
      addLog({
        type: "success",
        text: `Antigravity executed task on branch 'shell/one-writer' successfully.`,
      });
    }

    onSend?.(trimmed);
    setText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        140,
        textareaRef.current.scrollHeight,
      )}px`;
    }
  };

  const [showMessageCard, setShowMessageCard] = useState(true);
  const setRightMode = useAppConfig((s) => s.layout.main.right.setMode);

  return (
    <div className="relative mx-auto w-full max-w-2xl px-4 pb-4 flex flex-col gap-3">
      {/* Antigravity Verified Status Card (as shown in desktop session) */}
      {showMessageCard && (
        <div className="rounded-2xl border border-(--hairline) bg-(--bg-card)/95 p-4 backdrop-blur-md text-[13px] text-(--text-primary)">
          <div className="space-y-2">
            <p className="text-(--text-secondary) leading-relaxed">
              Gemini 3.5 Pro, Claude 3.7 Sonnet), and command dispatcher.
            </p>

            <div className="rounded-lg bg-(--bg-surface) p-3 font-mono text-[11px] space-y-1 border border-(--hairline)">
              <div className="font-semibold text-(--text-primary) pb-1">
                • Verification Gates:
              </div>
              <div className="text-(--text-secondary) pl-2 space-y-0.5">
                <div>- tsc -b : 0 errors</div>
                <div>- eslint . : 0 errors, 0 warnings</div>
                <div>- prettier --check : 100% compliant</div>
                <div>- lint:colors : 0 new findings</div>
                <div>- lint:paths : 0 new findings</div>
                <div>- lint:surface : 0 new findings</div>
                <div>
                  - lint:motion : 0 new findings (motion-reduce:transition-none
                  enforced)
                </div>
                <div>
                  - vitest run : 54/54 test suites passed (529/529 tests)
                </div>
              </div>
            </div>

            <p className="text-(--text-secondary) text-xs">
              You can view the updated interface in your browser at{" "}
              <a
                href="http://localhost:5173"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-(--link) hover:underline"
              >
                http://localhost:5173
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={12} />
              </a>
            </p>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setRightMode("panel")}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-(--tint-4) hover:bg-(--tint-6) text-xs font-medium text-(--text-secondary) transition-colors motion-reduce:transition-none cursor-pointer"
              >
                <span>1 file changed +9 -9</span>
                <span className="opacity-60">&gt;</span>
              </button>

              <button
                type="button"
                onClick={() => setRightMode("panel")}
                className="px-3 py-1 rounded-md bg-(--link) text-(--solid-text) text-xs font-medium hover:opacity-90 transition-opacity motion-reduce:transition-none cursor-pointer"
              >
                Review
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-(--hairline) text-[11px] text-(--text-muted)">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Thumbs up"
                  className="p-1 rounded hover:bg-(--bg-hover) hover:text-(--text-primary) cursor-pointer"
                >
                  <HugeiconsIcon icon={ThumbsUpIcon} size={14} />
                </button>
                <button
                  type="button"
                  aria-label="Thumbs down"
                  className="p-1 rounded hover:bg-(--bg-hover) hover:text-(--text-primary) cursor-pointer"
                >
                  <HugeiconsIcon icon={ThumbsDownIcon} size={14} />
                </button>
                <button
                  type="button"
                  aria-label="Copy response"
                  className="p-1 rounded hover:bg-(--bg-hover) hover:text-(--text-primary) cursor-pointer"
                >
                  <HugeiconsIcon icon={Copy01Icon} size={14} />
                </button>
                <span className="ml-2">1m ago</span>
              </div>

              <button
                type="button"
                onClick={() => setShowMessageCard(false)}
                className="text-[11px] text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="transition-colors motion-reduce:transition-none duration-150 flex flex-col rounded-2xl border border-(--hairline) bg-(--bg-card)/90 backdrop-blur-md p-3 focus-within:border-(--hairline-strong)">
        {/* Top Context Pills (Host / Repo / Branch) */}
        <div className="flex items-center gap-2 pb-2 text-[11px] font-mono text-(--text-muted) border-b border-(--hairline)/50 select-none">
          <div className="transition-colors motion-reduce:transition-none flex items-center gap-1.5 rounded-md px-1.5 py-0.5 bg-(--tint-4) text-(--text-secondary) cursor-pointer hover:bg-(--tint-6)">
            <HugeiconsIcon icon={ComputerIcon} size={13} strokeWidth={1.8} />
            <span>This Computer</span>
          </div>

          <div className="transition-colors motion-reduce:transition-none flex items-center gap-1.5 rounded-md px-1.5 py-0.5 bg-(--tint-4) text-(--text-secondary) cursor-pointer hover:bg-(--tint-6)">
            <HugeiconsIcon icon={Folder01Icon} size={13} strokeWidth={1.8} />
            <span>kanban-collab</span>
          </div>

          <div className="transition-colors motion-reduce:transition-none flex items-center gap-1.5 rounded-md px-1.5 py-0.5 bg-(--tint-4) text-(--text-secondary) cursor-pointer hover:bg-(--tint-6)">
            <HugeiconsIcon icon={GitBranchIcon} size={13} strokeWidth={1.8} />
            <span>shell/one-writer</span>
          </div>
        </div>

        {/* Text Input Area */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Ask Antigravity or type /help for workspace commands..."
          rows={1}
          className="w-full resize-none bg-transparent pt-2.5 pb-1 text-[13px] tracking-tight text-(--text-primary) placeholder:text-(--text-muted) outline-hidden"
        />

        {/* Bottom Toolbar & Action Bar */}
        <div className="flex items-center justify-between pt-2">
          {/* Left Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="transition-colors motion-reduce:transition-none flex size-7 items-center justify-center rounded-lg text-(--text-muted) hover:bg-(--tint-4) hover:text-(--text-primary)"
              title="Add Context / Attachment"
              aria-label="Add Context / Attachment"
            >
              <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={1.8} />
            </button>

            {/* Model Selector Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowModels((prev) => !prev)}
                className="transition-colors motion-reduce:transition-none flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium text-(--text-secondary) hover:bg-(--tint-4) hover:text-(--text-primary)"
              >
                <HugeiconsIcon
                  icon={SparklesIcon}
                  size={13}
                  strokeWidth={1.8}
                  className="text-(--link)"
                />
                <span>{model}</span>
                <span className="text-[9px] opacity-60">▾</span>
              </button>

              {showModels && (
                <div className="absolute bottom-full left-0 mb-1 w-48 rounded-xl border border-(--hairline) bg-(--bg-card) p-1 text-xs select-none z-50">
                  {models.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setModel(m);
                        setShowModels(false);
                      }}
                      className="transition-colors motion-reduce:transition-none flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12px] text-(--text-secondary) hover:bg-(--tint-4) hover:text-(--text-primary)"
                    >
                      <span>{m}</span>
                      {m === model && (
                        <span className="text-[10px] text-(--link)">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="transition-colors motion-reduce:transition-none flex size-7 items-center justify-center rounded-lg text-(--text-muted) hover:bg-(--tint-4) hover:text-(--text-primary)"
              title="Voice Input"
              aria-label="Voice Input"
            >
              <HugeiconsIcon icon={Mic01Icon} size={16} strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={handleSend}
              disabled={!text.trim()}
              className="transition-opacity motion-reduce:transition-none flex size-7 items-center justify-center rounded-full bg-(--link) text-(--solid-text) hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              title="Send Message (Enter)"
              aria-label="Send Message"
            >
              <HugeiconsIcon icon={ArrowUp01Icon} size={16} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
