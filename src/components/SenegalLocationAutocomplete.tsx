import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Check, Loader2, MapPin, Navigation, PenLine, X } from 'lucide-react';
import {
  getInstantSenegalSuggestions,
  normalizeGeoText,
  searchSenegalLocations,
  type SenegalLocationResult,
} from '../services/senegalLocationService';

interface SenegalLocationAutocompleteProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  icon?: 'departure' | 'destination';
  ariaLabel?: string;
}

function highlightMatchedWords(text: string, rawQuery: string): ReactNode {
  const queryNorm = normalizeGeoText(rawQuery);
  if (!queryNorm) return text;

  const tokens = Array.from(
    new Set(queryNorm.split(' ').filter((t) => t.length >= 1))
  ).sort((a, b) => b.length - a.length);

  if (tokens.length === 0) return text;

  // Map each normalized character back to its original character index in `text`
  const normChars: string[] = [];
  const origStartIdx: number[] = [];
  const origEndIdx: number[] = [];

  let i = 0;
  for (const ch of text) {
    const chLen = ch.length;
    const stripped = ch
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/['’\-_/.,()]/g, ' ');
    for (const nc of stripped) {
      normChars.push(nc);
      origStartIdx.push(i);
      origEndIdx.push(i + chLen);
    }
    i += chLen;
  }

  const normStr = normChars.join('');
  const ranges: Array<[number, number]> = [];

  for (const token of tokens) {
    let searchFrom = 0;
    while (searchFrom < normStr.length) {
      const found = normStr.indexOf(token, searchFrom);
      if (found === -1) break;
      const start = origStartIdx[found];
      const end = origEndIdx[found + token.length - 1];
      if (start !== undefined && end !== undefined) {
        ranges.push([start, end]);
      }
      searchFrom = found + token.length;
    }
  }

  if (ranges.length === 0) return text;

  // Merge overlapping ranges
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [ranges[0]];
  for (let idx = 1; idx < ranges.length; idx += 1) {
    const prev = merged[merged.length - 1];
    const curr = ranges[idx];
    if (curr[0] <= prev[1]) {
      prev[1] = Math.max(prev[1], curr[1]);
    } else {
      merged.push(curr);
    }
  }

  const parts: ReactNode[] = [];
  let cursor = 0;
  merged.forEach(([start, end], idx) => {
    if (start > cursor) {
      parts.push(text.slice(cursor, start));
    }
    parts.push(
      <mark
        key={`${start}-${end}-${idx}`}
        className="bg-brand-gold/25 text-brand-navy font-semibold rounded-[2px] px-0.5"
      >
        {text.slice(start, end)}
      </mark>
    );
    cursor = end;
  });

  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }

  return parts;
}

export function SenegalLocationAutocomplete({
  id,
  value,
  onChange,
  placeholder,
  required,
  icon = 'destination',
  ariaLabel,
}: SenegalLocationAutocompleteProps) {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<number | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasSearchedRemote, setHasSearchedRemote] = useState(false);
  const [results, setResults] = useState<SenegalLocationResult[]>([]);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isSelectedFromList, setIsSelectedFromList] = useState(false);

  // Fermer la liste déroulante au clic extérieur
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Nettoyage des timers/requêtes au démontage
  useEffect(() => {
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const triggerSearch = (rawText: string) => {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const trimmed = rawText.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      setHasSearchedRemote(false);
      setIsOpen(false);
      setHighlightedIndex(-1);
      return;
    }

    // Affichage progressif immédiat dès le 1er caractère
    const instant = getInstantSenegalSuggestions(trimmed);
    setResults(instant);
    setIsOpen(true);
    setHighlightedIndex(-1);

    if (normalizeGeoText(trimmed).length < 2) {
      setLoading(false);
      setHasSearchedRemote(false);
      return;
    }

    setLoading(true);
    setHasSearchedRemote(false);

    debounceRef.current = window.setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;

      const remoteResults = await searchSenegalLocations(trimmed, controller.signal);
      if (controller.signal.aborted) return;

      setResults(remoteResults);
      setLoading(false);
      setHasSearchedRemote(true);
      setHighlightedIndex(-1);
    }, 200);
  };

  const handleInputChange = (nextValue: string) => {
    setIsSelectedFromList(false);
    onChange(nextValue);
    triggerSearch(nextValue);
  };

  const handleSelectResult = (item: SenegalLocationResult) => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    if (abortRef.current) abortRef.current.abort();

    onChange(item.displayValue);
    setIsSelectedFromList(true);
    setIsOpen(false);
    setLoading(false);
    setHighlightedIndex(-1);
  };

  const handleUseManual = () => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    if (abortRef.current) abortRef.current.abort();

    setIsSelectedFromList(false);
    setIsOpen(false);
    setLoading(false);
    setHighlightedIndex(-1);
  };

  const handleClear = () => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    if (abortRef.current) abortRef.current.abort();

    onChange('');
    setIsSelectedFromList(false);
    setResults([]);
    setLoading(false);
    setHasSearchedRemote(false);
    setIsOpen(false);
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' && value.trim()) {
        triggerSearch(value);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % results.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length > 0) {
        setHighlightedIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
      }
    } else if (e.key === 'Enter') {
      if (highlightedIndex >= 0 && results[highlightedIndex]) {
        e.preventDefault();
        handleSelectResult(results[highlightedIndex]);
      } else if (isOpen) {
        e.preventDefault();
        setIsOpen(false);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setHighlightedIndex(-1);
    }
  };

  const LeftIcon = icon === 'departure' ? Navigation : MapPin;
  const activeOptionId =
    highlightedIndex >= 0 && results[highlightedIndex]
      ? `${id}-option-${highlightedIndex}`
      : undefined;

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <LeftIcon
          className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
            icon === 'departure' ? 'text-light-secondary' : 'text-brand-navy'
          }`}
          aria-hidden="true"
        />

        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-label={ariaLabel}
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          autoComplete="off"
          required={required}
          value={value}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => {
            if (value.trim() && !isSelectedFromList) {
              triggerSearch(value);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`w-full rounded border bg-light-surface text-light-on-surface font-body text-base py-3 pl-10 pr-10 focus:border-brand-navy focus:ring-1 focus:ring-brand-navy placeholder:text-light-on-surface-variant/60 transition-colors ${
            isSelectedFromList
              ? 'border-brand-gold'
              : 'border-light-outline-variant'
          }`}
        />

        {/* Indicateur droit : chargement ou bouton effacer/modifier */}
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {loading && (
            <Loader2
              className="w-4 h-4 text-brand-gold animate-spin"
              aria-hidden="true"
            />
          )}
          {isSelectedFromList && !loading && (
            <Check
              className="w-4 h-4 text-light-secondary pointer-events-none"
              aria-hidden="true"
            />
          )}
          {value.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Effacer ou modifier le lieu"
              title="Effacer le lieu"
              className="w-7 h-7 rounded flex items-center justify-center text-light-on-surface-variant hover:text-brand-navy hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Liste déroulante de suggestions géographiques */}
      {isOpen && value.trim().length > 0 && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-md border border-light-outline-variant bg-light-surface shadow-lg overflow-hidden"
        >
          {/* Bandeau de chargement */}
          {loading && (
            <div className="px-3.5 py-2 bg-light-surface-container-low border-b border-light-outline-variant/60 flex items-center gap-2 text-xs font-label text-light-on-surface-variant">
              <Loader2 className="w-3.5 h-3.5 text-brand-gold animate-spin shrink-0" aria-hidden="true" />
              <span>Recherche dans les 14 régions du Sénégal…</span>
            </div>
          )}

          {/* Liste des suggestions */}
          {results.length > 0 ? (
            <ul className="max-h-72 overflow-y-auto divide-y divide-light-outline-variant/40">
              {results.map((item, idx) => {
                const isActive = idx === highlightedIndex;
                const subLocation = [item.communeOrDepartment, item.region]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <li
                    key={item.id}
                    id={`${id}-option-${idx}`}
                    role="option"
                    aria-selected={isActive}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectResult(item);
                    }}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    className={`px-3.5 py-3 min-h-[48px] flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-light-surface-container-low border-l-2 border-brand-gold'
                        : 'hover:bg-light-surface-container-low/70'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <MapPin
                        className="w-4 h-4 text-brand-gold shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-body text-sm font-medium text-light-on-surface leading-snug">
                          {highlightMatchedWords(item.name, value)}
                        </span>
                        {subLocation && (
                          <span className="font-body text-xs text-light-on-surface-variant leading-snug mt-0.5 truncate">
                            {highlightMatchedWords(subLocation, value)}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="font-label text-[11px] font-semibold text-brand-navy bg-light-surface-container-low border border-light-outline-variant/60 px-2 py-0.5 rounded shrink-0 whitespace-nowrap mt-0.5">
                      {item.placeType}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            !loading &&
            hasSearchedRemote && (
              <div className="p-4 flex flex-col gap-2">
                <p className="font-body text-sm text-light-on-surface font-medium">
                  Aucune localité répertoriée trouvée pour « {value.trim()} ».
                </p>
                <p className="font-body text-xs text-light-on-surface-variant">
                  Vérifiez l&apos;orthographe ou saisissez votre adresse / repère manuellement
                  ci-dessous.
                </p>
              </div>
            )
          )}

          {/* Option constante pour valider une saisie manuelle si le lieu n'est pas listé */}
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              handleUseManual();
            }}
            className="w-full px-3.5 py-2.5 border-t border-light-outline-variant/60 bg-light-surface-container-low/80 hover:bg-light-surface-container-low text-left flex items-center gap-2 transition-colors cursor-pointer"
          >
            <PenLine className="w-3.5 h-3.5 text-brand-navy shrink-0" aria-hidden="true" />
            <span className="font-body text-xs text-light-on-surface truncate">
              Utiliser « <strong className="font-semibold text-brand-navy">{value.trim()}</strong> »
              comme adresse manuelle
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
