import { Injectable, effect, inject, signal } from '@angular/core';
import { VacationPlace } from '../models/place.model';
import { SavedVacation } from '../models/reservation.model';
import { AuthService } from './auth.service';

const STORAGE_KEY = 'vacation-store-reservations';

function readAll(): Record<string, SavedVacation[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeAll(all: Record<string, SavedVacation[]>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

/** Per-user saved vacations, keyed by account email — mirrors AuthService's localStorage pattern. */
@Injectable({ providedIn: 'root' })
export class ReservationsService {
  private readonly authService = inject(AuthService);

  private readonly vacationsSig = signal<SavedVacation[]>(this.loadForCurrentUser());
  readonly vacations = this.vacationsSig.asReadonly();

  constructor() {
    effect(() => {
      this.authService.currentUser();
      this.vacationsSig.set(this.loadForCurrentUser());
    });
  }

  isSaved(placeId: string): boolean {
    return this.vacationsSig().some((v) => v.place.id === placeId);
  }

  add(place: VacationPlace): void {
    const email = this.requireEmail();
    if (this.isSaved(place.id)) return;

    const all = readAll();
    const updated = [...(all[email] ?? []), { place, savedAt: new Date().toISOString() }];
    all[email] = updated;
    writeAll(all);
    this.vacationsSig.set(updated);
  }

  remove(placeId: string): void {
    const email = this.requireEmail();
    const all = readAll();
    const updated = (all[email] ?? []).filter((v) => v.place.id !== placeId);
    all[email] = updated;
    writeAll(all);
    this.vacationsSig.set(updated);
  }

  private requireEmail(): string {
    const email = this.authService.currentUser()?.email;
    if (!email) throw new Error('You must be signed in to manage saved vacations.');
    return email;
  }

  private loadForCurrentUser(): SavedVacation[] {
    const email = this.authService.currentUser()?.email;
    if (!email) return [];
    return readAll()[email] ?? [];
  }
}
