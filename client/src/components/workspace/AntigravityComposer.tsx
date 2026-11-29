import { useState, useRef, type KeyboardEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowUp01Icon,
  ComputerIcon,
  Folder01Icon,
  GitBranchIcon,
  Mic01Icon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";

import { useTerminalStore } from "@/stores/terminalStore";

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

  return (
    <div className="relative mx-auto w-full max-w-2xl px-4 pb-4">
      <div className="flex flex-col rounded-2xl border border-(--hairline) bg-(--bg-card)/90 backdrop-blur-md p-3 transition-colors duration-150 focus-within:border-(--hairline-strong) motion-reduce:transition-none">
        {/* Top Context Pills (Host / Repo / Branch) */}
        <div className="flex items-center gap-2 pb-2 text-[11px] font-mono text-(--text-muted) border-b border-(--hairline)/50 select-none">
          <div className="flex items-center gap-1.5 rounded-md px-1.5 py-0.5 bg-(--tint-4) text-(--text-secondary) cursor-pointer hover:bg-(--tint-6) transition-colors motion-reduce:transition-none">
            <HugeiconsIcon icon={ComputerIcon} size={13} strokeWidth={1.8} />
            <span>This Computer</span>
          </div>

          <div className="flex items-center gap-1.5 rounded-md px-1.5 py-0.5 bg-(--tint-4) text-(--text-secondary) cursor-pointer hover:bg-(--tint-6) transition-colors motion-reduce:transition-none">
            <HugeiconsIcon icon={Folder01Icon} size={13} strokeWidth={1.8} />
            <span>kanban-collab</span>
          </div>

          <div className="flex items-center gap-1.5 rounded-md px-1.5 py-0.5 bg-(--tint-4) text-(--text-secondary) cursor-pointer hover:bg-(--tint-6) transition-colors motion-reduce:transition-none">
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
              className="flex size-7 items-center justify-center rounded-lg text-(--text-muted) transition-colors hover:bg-(--tint-4) hover:text-(--text-primary) motion-reduce:transition-none"
              title="Add Context / Attachment"
            >
              <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={1.8} />
            </button>

            {/* Model Selector Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowModels((prev) => !prev)}
                className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium text-(--text-secondary) transition-colors hover:bg-(--tint-4) hover:text-(--text-primary) motion-reduce:transition-none"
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
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12px] text-(--text-secondary) hover:bg-(--tint-4) hover:text-(--text-primary) transition-colors motion-reduce:transition-none"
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
              className="flex size-7 items-center justify-center rounded-lg text-(--text-muted) transition-colors hover:bg-(--tint-4) hover:text-(--text-primary) motion-reduce:transition-none"
              title="Voice Input"
            >
              <HugeiconsIcon icon={Mic01Icon} size={16} strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={handleSend}
              disabled={!text.trim()}
              className="flex size-7 items-center justify-center rounded-full bg-(--link) text-white transition-opacity hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed motion-reduce:transition-none cursor-pointer"
              title="Send Message (Enter)"
            >
              <HugeiconsIcon icon={ArrowUp01Icon} size={16} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
