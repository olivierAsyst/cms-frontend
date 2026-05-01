import { inject } from "@angular/core"
import { AuthService } from "../services/auth.service"
import { Router } from "@angular/router";

export const guestGuard = () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    
if (authService.isLoggedIn()) {
        return router.createUrlTree(['/dashboard']);
    }
    return true;
}