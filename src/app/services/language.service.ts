import {
  Injectable,
  PLATFORM_ID,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { TranslocoService } from '@jsverse/transloco';

/** The languages the site offers, in the order the switcher lists them. */
export const AVAILABLE_LANGS = ['en', 'ja'] as const;

export type AppLang = (typeof AVAILABLE_LANGS)[number];

const LANG_STORAGE_KEY = 'language-preference';

/**
 * Holds the reader's language choice: it persists the choice, asks Transloco to
 * switch, and keeps the document's language attribute in step for assistive
 * technology.
 *
 * The server renders the default language. Restoring a saved choice happens
 * after the first client render, so the hydrated markup stays in step with what
 * the server sent; the text then switches once the translation file arrives.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  public readonly availableLangs = AVAILABLE_LANGS;

  /** The language the reader picked, or null until they pick one. */
  public readonly preferredLang = signal<AppLang | null>(null);
  /** The language the interface currently shows. */
  public readonly activeLang = signal<AppLang>('en');

  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly transloco = inject(TranslocoService);

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;

    this.preferredLang.set(this.readStoredLang());
    this.activeLang.set(this.readActiveLang());

    afterNextRender(() => {
      const lang = this.preferredLang();
      if (lang && lang !== this.transloco.getActiveLang()) {
        this.setLang(lang);
      }
    });
  }

  public isAvailable(lang: string): lang is AppLang {
    return (this.availableLangs as readonly string[]).includes(lang);
  }

  public setLang(lang: AppLang): void {
    this.preferredLang.set(lang);
    this.activeLang.set(lang);
    this.transloco.setActiveLang(lang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Storage can be unavailable (private modes, blocked site data).
    }
    this.document.documentElement.lang = lang;
  }

  private readActiveLang(): AppLang {
    const lang = this.transloco.getActiveLang();
    return this.isAvailable(lang) ? lang : 'en';
  }

  private readStoredLang(): AppLang | null {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return this.isAvailable(saved ?? '') ? (saved as AppLang) : null;
    } catch {
      return null;
    }
  }
}
