import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NatiUiButtonDirective, NatiUiHeadingDirective, NatiUiToastService } from 'ui-components';
import { ReservationsService } from '../../../services/reservations.service';

@Component({
  selector: 'app-vacations',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, NatiUiHeadingDirective, NatiUiButtonDirective],
  templateUrl: './vacations.component.html',
  styleUrl: './vacations.component.scss',
})
export class VacationsComponent {
  private readonly toastService = inject(NatiUiToastService);
  protected readonly reservationsService = inject(ReservationsService);

  protected readonly vacations = computed(() =>
    [...this.reservationsService.vacations()].sort(
      (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime(),
    ),
  );

  protected remove(placeId: string, placeName: string): void {
    this.reservationsService.remove(placeId);
    this.toastService.info(`Removed ${placeName} from your vacations.`);
  }
}
