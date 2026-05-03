import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  
  constructor(private router: Router) {}
  
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('userRole');
    
    if (!token || !userRole) {
      this.router.navigate(['/login'], { 
        queryParams: { returnUrl: state.url } 
      });
      return false;
    }
    
    const requiredRole = route.data['role'];
    
    if (requiredRole && userRole !== requiredRole) {
      if (userRole === 'TECHNICIEN') {
        this.router.navigate(['/technicien-portail']);
      } else if (userRole === 'ADMIN_DAC') {
        this.router.navigate(['/admin/dashboard']);
      } else if (userRole === 'LABO_FH') {
        this.router.navigate(['/admin/labo/dashboard']);
      } else {
        this.router.navigate(['/booking']);
      }
      return false;
    }
    
    return true;
  }
} 