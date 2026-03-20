import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type SelectHTMLAttributes
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { cn } from "@/utils/cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NativeSelect({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-md border border-input bg-surface px-3.5 text-sm text-foreground shadow-sm outline-none transition focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10 disabled:cursor-not-allowed disabled:bg-muted/[0.65] disabled:text-muted-foreground",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export interface SearchableSelectOption {
  value: string;
  label: string;
  keywords?: string;
}

interface SearchableSelectProps {
  value?: string | null;
  onValueChange: (value: string) => void;
  options: SearchableSelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  title?: string;
  disabled?: boolean;
  className?: string;
}

export function SearchableSelect({
  value,
  onValueChange,
  options,
  placeholder = "Selecione",
  searchPlaceholder = "Pesquisar",
  emptyMessage = "Nenhuma opção encontrada.",
  title = "Selecionar opção",
  disabled = false,
  className
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [dropdownStyle, setDropdownStyle] = useState<CSSProperties | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = useId();
  const normalizedValue = value ?? "";
  const selectedOption = options.find((option) => option.value === normalizedValue);

  const filteredOptions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return options;
    }

    return options.filter((option) =>
      `${option.label} ${option.keywords || ""}`.toLowerCase().includes(normalizedQuery)
    );
  }, [options, query]);

  const updateDropdownPosition = useCallback(() => {
    const trigger = triggerRef.current;

    if (!trigger) {
      return;
    }

    const rect = trigger.getBoundingClientRect();
    const viewportPadding = 16;
    const gutter = 8;
    const availableBelow = window.innerHeight - rect.bottom - viewportPadding - gutter;
    const availableAbove = rect.top - viewportPadding - gutter;
    const shouldOpenUpward = availableBelow < 220 && availableAbove > availableBelow;
    const width = Math.min(rect.width, window.innerWidth - viewportPadding * 2);
    const left = Math.min(Math.max(rect.left, viewportPadding), window.innerWidth - width - viewportPadding);
    const maxHeight = Math.max(160, Math.min(320, shouldOpenUpward ? availableAbove : availableBelow));

    setDropdownStyle({
      left,
      maxHeight: Math.max(220, maxHeight + 92),
      position: "fixed",
      top: shouldOpenUpward ? undefined : rect.bottom + gutter,
      bottom: shouldOpenUpward ? window.innerHeight - rect.top + gutter : undefined,
      width,
      zIndex: 80
    });
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setActiveIndex(0);
      setDropdownStyle(null);
      return;
    }

    const selectedIndex = filteredOptions.findIndex((option) => option.value === normalizedValue);
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    updateDropdownPosition();

    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [open, filteredOptions, normalizedValue, updateDropdownPosition]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;

      if (!rootRef.current?.contains(target) && !dropdownRef.current?.contains(target)) {
        setOpen(false);
      }
    }

    function handleEscape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("resize", updateDropdownPosition);
    window.addEventListener("scroll", updateDropdownPosition, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", updateDropdownPosition);
      window.removeEventListener("scroll", updateDropdownPosition, true);
    };
  }, [open, updateDropdownPosition]);

  function selectOption(option: SearchableSelectOption) {
    onValueChange(option.value);
    setOpen(false);
  }

  function handleTriggerKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (disabled) {
      return;
    }

    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen(true);
    }
  }

  function handleInputKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => Math.min(current + 1, Math.max(filteredOptions.length - 1, 0)));
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => Math.max(current - 1, 0));
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const option = filteredOptions[activeIndex];
      if (option) {
        selectOption(option);
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }
  }

  return (
    <div className={cn("relative", className)} ref={rootRef}>
      <Button
        aria-controls={listboxId}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={cn(
          "h-11 w-full justify-between rounded-md px-3.5 text-sm",
          !selectedOption && "text-muted-foreground"
        )}
        disabled={disabled}
        ref={triggerRef}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={handleTriggerKeyDown}
        type="button"
        variant="outline"
      >
        <span className="truncate">{selectedOption?.label || placeholder}</span>
        <ChevronsUpDown className="h-4 w-4 opacity-60" />
      </Button>

      {open && dropdownStyle
        ? createPortal(
            <div
              className="rounded-md border border-border bg-card p-2 shadow-elevated"
              ref={dropdownRef}
              style={dropdownStyle}
            >
              <div className="space-y-2">
                <p className="px-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  {title}
                </p>

                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    aria-autocomplete="list"
                    aria-controls={listboxId}
                    aria-expanded={open}
                    className="pl-10"
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={handleInputKeyDown}
                    placeholder={searchPlaceholder}
                    ref={inputRef}
                    role="combobox"
                    value={query}
                  />
                </div>

                <div
                  aria-label={title}
                  className="overflow-y-auto rounded-md border border-border"
                  id={listboxId}
                  role="listbox"
                  style={{ maxHeight: 260 }}
                >
                  {filteredOptions.length > 0 ? (
                    <div className="p-1">
                      {filteredOptions.map((option, index) => {
                        const selected = option.value === normalizedValue;
                        const active = index === activeIndex;

                        return (
                          <button
                            aria-selected={selected}
                            className={cn(
                              "flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition",
                              active && "bg-muted",
                              selected && "bg-primary/[0.08] text-primary"
                            )}
                            key={`${option.value}-${option.label}`}
                            onClick={() => selectOption(option)}
                            onMouseEnter={() => setActiveIndex(index)}
                            type="button"
                          >
                            <span className="min-w-0 truncate">{option.label}</span>
                            {selected ? <Check className="h-4 w-4 shrink-0" /> : null}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="px-4 py-6 text-sm text-muted-foreground">{emptyMessage}</div>
                  )}
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
