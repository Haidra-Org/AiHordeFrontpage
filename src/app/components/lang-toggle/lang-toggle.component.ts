import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { IconComponent } from '../icon/icon.component';
import { LanguageService, type AppLang } from '../../services/language.service';
import { ThemeService } from '../../services/theme.service';

/**
 * Language switcher for the navigation bar. Offers every language in
 * `LanguageService` under its own name, and marks the one in use.
 */
@Component({
  selector: 'app-lang-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoPipe, IconComponent],
  templateUrl: './lang-toggle.component.html',
  styleUrl: './lang-toggle.component.css',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'closeDropdown()',
  },
})
export class LangToggleComponent {
  public readonly languageService = inject(LanguageService);
  public readonly themeService = inject(ThemeService);
  private readonly wrapper = viewChild<ElementRef<HTMLElement>>('wrapper');

  public readonly isOpen = signal(false);

  onDocumentClick(event: Event): void {
    if (!this.isOpen()) return;
    if (!this.wrapper()?.nativeElement.contains(event.target as Node)) {
      this.closeDropdown();
    }
  }

  public toggleDropdown(): void {
    this.isOpen.update((value) => !value);
  }

  public closeDropdown(): void {
    this.isOpen.set(false);
  }

  public selectLang(lang: AppLang): void {
    this.languageService.setLang(lang);
    this.closeDropdown();
  }

  /**
   * Each language is named in its own words, so a reader can find their
   * language in any interface language (WCAG 3.1.1).
   */
  public langNameKey(lang: AppLang): string {
    return `nav.language.name_${lang}`;
  }
}
