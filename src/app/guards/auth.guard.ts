import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Blocks routes that require a signed-in user (e.g. change password, saved vacations). */
export const authGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  return (
    authService.isAuthenticated() ||
    router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } })
  );
};

/** Blocks auth pages (login/signup/...) from users who are already signed in. */
export const guestGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  if (!authService.isAuthenticated()) return true;

  const returnUrl = route.queryParamMap.get('returnUrl');
  return router.createUrlTree([returnUrl ?? '/']);
};
