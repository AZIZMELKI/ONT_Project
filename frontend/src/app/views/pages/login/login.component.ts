import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { IconDirective } from '@coreui/icons-angular';
import {
  ButtonDirective,
  CardBodyComponent,
  CardComponent,
  CardGroupComponent,
  ColComponent,
  ContainerComponent,
  FormControlDirective,
  FormDirective,
  InputGroupComponent,
  InputGroupTextDirective,
  RowComponent
} from '@coreui/angular';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.component.html',
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
    RouterModule,
    ContainerComponent,
    RowComponent,
    ColComponent,
    CardGroupComponent,
    CardComponent,
    CardBodyComponent,
    FormDirective,
    InputGroupComponent,
    InputGroupTextDirective,
    IconDirective,
    FormControlDirective,
    ButtonDirective
  ]
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  errorMessage: string = '';
  loading: boolean = false;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  onSubmit() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Veuillez remplir tous les champs';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    // 1. Essayer la connexion standard (client, admin, labo)
    this.http.post('http://localhost:8082/api/auth/login', {
      email: this.email,
      password: this.password
    }).subscribe({
      next: (response: any) => {
        this.loading = false;
        if (response.success) {
          this.handleLoginSuccess(response);
        }
      },
      error: () => {
        this.tryTechnicienLogin();
      }
    });
  }

  private tryTechnicienLogin(): void {
    this.http.post('http://localhost:8082/api/technicien/login', {
      email: this.email,
      password: this.password
    }).subscribe({
      next: (response: any) => {
        this.loading = false;
        if (response.success) {
          this.handleTechnicienLoginSuccess(response);
        } else {
          this.errorMessage = response.message || 'Email ou mot de passe incorrect';
        }
      },
      error: (error) => {
        this.loading = false;
        if (error.status === 401) {
          this.errorMessage = 'Email ou mot de passe incorrect';
        } else if (error.status === 0) {
          this.errorMessage = 'Impossible de contacter le serveur';
        } else {
          this.errorMessage = error.error?.error || 'Erreur de connexion';
        }
      }
    });
  }

  private handleLoginSuccess(response: any): void {
    // Stocker les infos utilisateur
    const user = {
      id: response.userId,
      email: response.email,
      name: response.fullname || response.username,
      role: response.role,

    };
    
    localStorage.setItem('token', response.token || '');
    localStorage.setItem('userId', response.userId?.toString() || '');
    localStorage.setItem('userEmail', response.email || '');
    localStorage.setItem('userName', response.fullname || response.username || '');
    localStorage.setItem('userRole', response.role || '');
    localStorage.setItem('user', JSON.stringify(user));


    // Redirection selon le rôle
    switch (response.role) {
      case 'ADMIN_DAC':
        this.router.navigate(['/admin/dashboard']);
        break;
      case 'LABO_FH':
        this.router.navigate(['/admin/labo/dashboard']);
        break;
      default:
        this.router.navigate(['/booking']);
    }
  }

  private handleTechnicienLoginSuccess(response: any): void {
    // Stocker les infos du technicien
    const user = {
      id: response.id,
      email: response.email,
      name: response.nom,
      role: 'TECHNICIEN',

    };
    
    localStorage.setItem('token', 'technicien-token');
    localStorage.setItem('userId', response.id?.toString() || '');
    localStorage.setItem('userEmail', response.email || '');
    localStorage.setItem('userName', response.nom || '');
    localStorage.setItem('userRole', 'TECHNICIEN');
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('technicienId', response.id?.toString() || '');
    localStorage.setItem('technicienNom', response.nom || '');
    this.router.navigate(['/technicien-portail']);
  }
}