import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NatiUiButtonDirective, NatiUiModalComponent, NatiUiToastService } from 'ui-components';
import { VacationPlace } from '../../models/place.model';
import { AuthService } from '../../services/auth.service';
import { ReservationsService } from '../../services/reservations.service';

@Component({
  selector: 'app-place-details-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NatiUiModalComponent, NatiUiButtonDirective],
  templateUrl: './place-details-modal.component.html',
  styleUrl: './place-details-modal.component.scss',
})
export class PlaceDetailsModalComponent {
  private readonly toastService = inject(NatiUiToastService);
  private readonly authService = inject(AuthService);
  private readonly reservationsService = inject(ReservationsService);
  private readonly router = inject(Router);
  private readonly modalRef = viewChild.required(NatiUiModalComponent);

  place = input<VacationPlace | null>(null);
  closed = output<void>();

  protected readonly isSaved = computed(() => {
    const place = this.place();
    return place ? this.reservationsService.isSaved(place.id) : false;
  });

  constructor() {
    effect(() => {
      const place = this.place();
      const modal = this.modalRef();
      if (place) {
        modal.open();
      } else {
        modal.close();
      }
    });
  }

  protected handleClosed(): void {
    this.closed.emit();
  }

  protected book(): void {
    const place = this.place();
    if (!place) return;

    if (!this.authService.isAuthenticated()) {
      // Capture the URL (with ?viewPlace=<id> already applied by the parent) before
      // navigating — closing the modal first would race its own `closed` handler,
      // which strips that param and can win the race against this navigation.
      const returnUrl = this.router.url;
      this.router.navigate(['/login'], { queryParams: { returnUrl } });
      return;
    }

    this.reservationsService.add(place);
    this.toastService.success(`${place.name} added to your vacations.`);
    this.modalRef().close();
  }
}
