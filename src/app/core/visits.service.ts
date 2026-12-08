import { Injectable, afterNextRender, inject, signal } from '@angular/core';
import { CloudService } from './cloud.service';

/**
 * Visitor stats, started once the page has rendered and gone idle so they never slow the first paint.
 * - Google Analytics (Firebase) for the full picture: users, countries, devices. See it in the Firebase console → Analytics.
 * - A public visit counter in Firestore (stats/{site}.visits), counted once per browser per day.
 * Nothing is counted on localhost.
 */
@Injectable({ providedIn: 'root' })
export class VisitsService {
  private cloud = inject(CloudService);
  /** total visits for this site, or null until loaded (or when Firebase is unavailable) */
  readonly count = signal<number | null>(null);

  constructor() {
    afterNextRender(() => {
      const go = () => {
        void this.cloud.startAnalytics();
        void this.cloud.countVisit('os').then(n => this.count.set(n));
      };
      if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 1500);
    });
  }
}
