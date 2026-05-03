import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  // ==========================================
  // FRONT OFFICE - Routes publiques
  // ==========================================
  {
    path: '',
    loadComponent: () => import('./layouts/public-layout.component').then(m => m.PublicLayoutComponent),
    children: [
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full'
      },
      {
        path: 'home',
        loadComponent: () => import('./views/public-pages/home/home.component').then(m => m.HomeComponent),
        data: { title: 'Accueil' }
      },
      {
        path: 'booking',
        loadComponent: () => import('./views/public-pages/booking/booking.component').then(m => m.BookingComponent),
        data: { title: 'Réservation' }
      },
      {
        path: 'contact',
        loadComponent: () => import('./views/public-pages/contact/contact.component').then(m => m.ContactComponent),
        data: { title: 'Contact' }
      },
      {
        path: 'lfh',
        loadComponent: () => import('./views/lfh/lfh.component').then(m => m.LfhComponent),
        data: { title: 'Laboratoire FH' }
      }
    ]
  },

  // ==========================================
// TECHNICIEN - Portail
// ==========================================
{
  path: 'technicien-portail',
  loadComponent: () => import('./views/technicien-portail/technicien-portail.component').then(m => m.TechnicienPortailComponent),
  canActivate: [AuthGuard],
  data: { title: 'Espace Technicien', role: 'TECHNICIEN' }  // ✅ Ajouter le rôle requis
},

  // ==========================================
  // BACK OFFICE - Routes admin (AVEC PREFIXE /admin)
  // ==========================================
  {
    path: 'admin',
    loadComponent: () => import('./layout').then(m => m.DefaultLayoutComponent),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadChildren: () => import('./views/dashboard/routes').then((m) => m.routes)
      },
      {
        path: 'theme',
        loadChildren: () => import('./views/theme/routes').then((m) => m.routes)
      },
      {
        path: 'base',
        loadChildren: () => import('./views/base/routes').then((m) => m.routes)
      },
      {
        path: 'buttons',
        loadChildren: () => import('./views/buttons/routes').then((m) => m.routes)
      },
      {
        path: 'forms',
        loadChildren: () => import('./views/forms/routes').then((m) => m.routes)
      },
      {
        path: 'notifications',
        loadChildren: () => import('./views/notifications/routes').then((m) => m.routes)
      },
      {
        path: 'widgets',
        loadChildren: () => import('./views/widgets/routes').then((m) => m.routes)
      },
      {
        path: 'charts',
        loadChildren: () => import('./views/charts/routes').then((m) => m.routes)
      },
      {
        path: 'dac',
        loadComponent: () => import('./views/dac/dac.component').then(m => m.DacComponent),
        data: { title: 'DAC Dashboard' }
      },
      {
        path: 'sng',
        loadComponent: () => import('./views/sng/sng.component').then(m => m.SngComponent),
        data: { title: 'Gestion des SNG' }
      },
      {
        path: 'transmission',
        loadComponent: () => import('./views/transmission/transmission.component').then(m => m.TransmissionComponent),
        data: { title: 'Gestion des Transmissions' }
      },
      {
        path: 'coutTransmission',
        loadComponent: () => import('./views/cout-transmission/cout-transmission.component').then(m => m.CoutTransmissionComponent),
        data: { title: 'Coût des Transmissions' }
      },
      {
        path: 'technicien',
        loadComponent: () => import('./views/technicien/technicien.component').then(m => m.TechnicienComponent),
        data: { title: 'Gestion des Techniciens' }
      }
    ]
  },

  // ==========================================
  // PAGES D'AUTHENTIFICATION
  // ==========================================
  {
    path: 'login',
    loadComponent: () => import('./views/pages/login/login.component').then(m => m.LoginComponent),
    data: { title: 'Login Page' }
  },
  {
    path: 'register',
    loadComponent: () => import('./views/pages/register/register.component').then(m => m.RegisterComponent),
    data: { title: 'Register Page' }
  },
  {
    path: '404',
    loadComponent: () => import('./views/pages/page404/page404.component').then(m => m.Page404Component),
    data: { title: 'Page 404' }
  },
  {
    path: '500',
    loadComponent: () => import('./views/pages/page500/page500.component').then(m => m.Page500Component),
    data: { title: 'Page 500' }
  },

  // ==========================================
  // REDIRECTION
  // ==========================================
  { path: '**', redirectTo: 'home' }
]; 