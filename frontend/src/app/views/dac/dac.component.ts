import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AdminService, User, Reservation, DashboardStats, UserRequest } from '../../services/admin.service';

@Component({
  selector: 'app-dac',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dac.component.html',
  styleUrls: ['./dac.component.scss']
})
export class DacComponent implements OnInit {

  activeTab: 'dashboard' | 'users' | 'reservations' = 'dashboard';

  users:                User[]        = [];
  reservations:         Reservation[] = [];
  filteredUsers:        User[]        = [];
  filteredReservations: Reservation[] = [];

  isLoading = false;

  toast: { type: 'success' | 'error' | 'warning'; title: string; message: string } | null = null;
  private toastTimer: any;

  searchUserTerm        = '';
  searchReservationTerm = '';
  selectedRole          = '';
  selectedStatus        = '';

  stats: DashboardStats = {
    totalUsers:            0,
    totalReservations:     0,
    pendingReservations:   0,
    validatedReservations: 0,
    refusedReservations:   0,
    cancelledReservations: 0,
    totalRevenue:          0,
    monthlyRevenue:        []
  };

  showUserForm   = false;
  editingUserId: number | null = null;
  userForm: UserRequest = this.emptyUserForm();

  confirmDelete: { id: number; label: string; type: 'user' | 'reservation' } | null = null;

  roles    = ['CLIENT', 'ADMIN_DAC', 'TECHNICIEN', 'LABO_FH'];
  statuses = ['EN_ATTENTE', 'VALIDEE', 'REFUSEE', 'ANNULEE'];

  constructor(
    private adminService: AdminService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAllData();
  }

  // ─── Load ─────────────────────────────────────────────

  loadAllData(): void {
    this.isLoading = true;
    this.cdr.detectChanges();

    forkJoin({
      users: this.adminService.getAllUsers().pipe(
        catchError(e => { console.error('getAllUsers ERROR', e); return of([]); })
      ),
      reservations: this.adminService.getAllReservations().pipe(
        catchError(e => { console.error('getAllReservations ERROR', e); return of([]); })
      ),
      stats: this.adminService.getStats().pipe(
        catchError(e => { console.error('getStats ERROR', e); return of(null); })
      )
    }).subscribe({
      next: ({ users, reservations, stats }) => {
        this.users                = users         as User[];
        this.filteredUsers        = users         as User[];
        this.reservations         = reservations  as Reservation[];
        this.filteredReservations = reservations  as Reservation[];

        if (stats) {
          this.stats = {
            totalUsers:            (stats as any).totalUsers            ?? 0,
            totalReservations:     (stats as any).totalReservations     ?? 0,
            pendingReservations:   (stats as any).pendingReservations   ?? 0,
            validatedReservations: (stats as any).validatedReservations ?? 0,
            refusedReservations:   (stats as any).refusedReservations   ?? 0,
            cancelledReservations: (stats as any).cancelledReservations ?? 0,
            totalRevenue:          (stats as any).totalRevenue          ?? 0,
            monthlyRevenue:        (stats as any).monthlyRevenue        ?? []
          };
        }

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: e => {
        console.error('forkJoin ERROR', e);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  reloadUsers(): void {
    this.adminService.getAllUsers().pipe(
      catchError(e => { console.error('reloadUsers ERROR', e); return of([]); })
    ).subscribe(users => {
      this.users         = users as User[];
      this.filteredUsers = users as User[];
      this.filterUsers();
      this.cdr.detectChanges();
    });
  }

  reloadStats(): void {
    this.adminService.getStats().pipe(
      catchError(e => { console.error('reloadStats ERROR', e); return of(null); })
    ).subscribe(stats => {
      if (stats) {
        this.stats = {
          totalUsers:            (stats as any).totalUsers            ?? 0,
          totalReservations:     (stats as any).totalReservations     ?? 0,
          pendingReservations:   (stats as any).pendingReservations   ?? 0,
          validatedReservations: (stats as any).validatedReservations ?? 0,
          refusedReservations:   (stats as any).refusedReservations   ?? 0,
          cancelledReservations: (stats as any).cancelledReservations ?? 0,
          totalRevenue:          (stats as any).totalRevenue          ?? 0,
          monthlyRevenue:        (stats as any).monthlyRevenue        ?? []
        };
        this.cdr.detectChanges();
      }
    });
  }

  reloadReservations(): void {
    this.adminService.getAllReservations().pipe(
      catchError(e => { console.error('reloadReservations ERROR', e); return of([]); })
    ).subscribe(reservations => {
      this.reservations         = reservations as Reservation[];
      this.filteredReservations = reservations as Reservation[];
      this.filterReservations();
      this.cdr.detectChanges();
    });
  }

  // ─── Filtres ──────────────────────────────────────────

  filterUsers(): void {
    const term = this.searchUserTerm.toLowerCase();
    this.filteredUsers = this.users.filter(u => {
      const matchSearch = !term
        || u.fullname.toLowerCase().includes(term)
        || u.email.toLowerCase().includes(term)
        || u.username.toLowerCase().includes(term);
      return matchSearch && (!this.selectedRole || u.role === this.selectedRole);
    });
  }

  filterReservations(): void {
    const term = this.searchReservationTerm.toLowerCase();
    this.filteredReservations = this.reservations.filter(r => {
      const matchSearch = !term
        || r.reference.toLowerCase().includes(term)
        || r.clientNom.toLowerCase().includes(term)
        || r.destination.toLowerCase().includes(term)
        // ✅ recherche aussi sur transmissionNom
        || (r.transmissionNom || '').toLowerCase().includes(term);
      return matchSearch && (!this.selectedStatus || r.statut === this.selectedStatus);
    });
  }

  // ─── CRUD Utilisateurs ────────────────────────────────

  openAddUserForm(): void {
    this.editingUserId = null;
    this.userForm      = this.emptyUserForm();
    this.showUserForm  = true;
    this.cdr.detectChanges();
  }

  openEditUserForm(user: User): void {
    this.editingUserId = user.id;
    this.userForm = {
      fullname:     user.fullname,
      username:     user.username,
      email:        user.email,
      password:     '',
      telephone:    user.telephone,
      organisation: user.organisation,
      adresse:      user.adresse,
      role:         user.role
    };
    this.showUserForm = true;
    this.cdr.detectChanges();
  }

  saveUser(): void {
    if (!this.userForm.fullname?.trim()) {
      this.showToast('warning', 'Champ manquant', 'Le nom complet est obligatoire'); return;
    }
    if (!this.userForm.email?.trim()) {
      this.showToast('warning', 'Champ manquant', "L'email est obligatoire"); return;
    }
    if (!this.userForm.username?.trim()) {
      this.showToast('warning', 'Champ manquant', "Le nom d'utilisateur est obligatoire"); return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.userForm.email)) {
      this.showToast('warning', 'Email invalide', 'Veuillez entrer une adresse email valide'); return;
    }
    if (!this.editingUserId && (!this.userForm.password || this.userForm.password.length < 4)) {
      this.showToast('warning', 'Mot de passe requis', 'Au moins 4 caractères requis'); return;
    }

    const isEditing = this.editingUserId !== null;
    const currentId = this.editingUserId as number;
    const userData  = { ...this.userForm };
    if (!userData.password) delete userData.password;

    this.isLoading = true;
    this.cdr.detectChanges();

    const req$ = isEditing
      ? this.adminService.updateUser(currentId, userData)
      : this.adminService.createUser(userData);

    req$.subscribe({
      next: () => {
        this.showUserForm  = false;
        this.editingUserId = null;
        this.isLoading     = false;
        this.cdr.detectChanges();
        this.showToast(
          'success',
          isEditing ? 'Utilisateur modifié' : 'Utilisateur créé',
          `${userData.fullname} ${isEditing ? 'modifié' : 'créé'} avec succès`
        );
        this.reloadUsers();
        this.reloadStats();
      },
      error: (err: any) => {
        const msg = err?.message || err?.error?.error || 'Erreur lors de la sauvegarde';
        if (msg.toLowerCase().includes('email')) {
          this.showToast('error', 'Email déjà utilisé',
            `"${this.userForm.email}" est déjà enregistré.`);
        } else if (msg.toLowerCase().includes('username')) {
          this.showToast('error', "Nom d'utilisateur déjà pris",
            `"${this.userForm.username}" est déjà utilisé.`);
        } else {
          this.showToast('error', 'Erreur', msg);
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  askDeleteUser(id: number, name: string): void {
    this.confirmDelete = { id, label: name, type: 'user' };
    this.cdr.detectChanges();
  }

  askDeleteReservation(id: number, reference: string): void {
    this.confirmDelete = { id, label: reference, type: 'reservation' };
    this.cdr.detectChanges();
  }

  confirmDeleteAction(): void {
    if (!this.confirmDelete) return;
    const { id, label, type } = this.confirmDelete;
    this.confirmDelete = null;
    this.isLoading = true;
    this.cdr.detectChanges();

    const req$ = type === 'user'
      ? this.adminService.deleteUser(id)
      : this.adminService.deleteReservation(id);

    req$.subscribe({
      next: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
        if (type === 'user') {
          this.users         = this.users.filter(u => u.id !== id);
          this.filteredUsers = this.filteredUsers.filter(u => u.id !== id);
          this.showToast('success', 'Utilisateur supprimé', `"${label}" supprimé avec succès`);
        } else {
          this.reservations         = this.reservations.filter(r => r.id !== id);
          this.filteredReservations = this.filteredReservations.filter(r => r.id !== id);
          this.showToast('success', 'Réservation supprimée', `"${label}" supprimée avec succès`);
        }
        this.reloadStats();
      },
      error: (err: any) => {
        this.showToast('error', 'Erreur', err?.message || 'Impossible de supprimer');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  toggleUserStatus(user: User): void {
    const newStatus = !user.enabled;
    this.adminService.toggleUserStatus(user.id, newStatus).subscribe({
      next: () => {
        user.enabled = newStatus;
        this.cdr.detectChanges();
        this.showToast('success',
          newStatus ? 'Utilisateur activé' : 'Utilisateur désactivé',
          `${user.fullname} ${newStatus ? 'activé' : 'désactivé'} avec succès`
        );
      },
      error: (err: any) =>
        this.showToast('error', 'Erreur', err?.message || 'Impossible de modifier le statut')
    });
  }

  // ─── CRUD Réservations ────────────────────────────────

  updateReservationStatus(reservation: Reservation, newStatus: string): void {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.adminService.updateReservationStatus(reservation.id, newStatus).subscribe({
      next: () => {
        reservation.statut = newStatus;
        // ✅ Mettre à jour validationStatus localement
        if (newStatus === 'VALIDEE') {
          reservation.validationStatus = 'EN_TRAITEMENT';
        } else if (newStatus === 'REFUSEE') {
          reservation.validationStatus = 'REFUSEE_DAC';
        }
        this.isLoading = false;
        this.cdr.detectChanges();

        // ✅ Message adapté selon le statut
        if (newStatus === 'VALIDEE') {
          this.showToast('success', '✅ Réservation validée',
            `${reservation.reference} transmise au Labo FH pour confirmation.`);
        } else {
          this.showToast('success', '❌ Réservation refusée',
            `${reservation.reference} a été refusée.`);
        }
        this.reloadStats();
      },
      error: (err: any) => {
        this.showToast('error', 'Erreur', err?.message || 'Impossible de modifier le statut');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  cancelForm(): void {
    this.showUserForm  = false;
    this.editingUserId = null;
    this.cdr.detectChanges();
  }

  // ─── Toast ────────────────────────────────────────────

  showToast(type: 'success' | 'error' | 'warning', title: string, message: string): void {
    clearTimeout(this.toastTimer);
    this.toast = { type, title, message };
    this.cdr.detectChanges();
    this.toastTimer = setTimeout(() => {
      this.toast = null;
      this.cdr.detectChanges();
    }, 4000);
  }

  dismissToast(): void {
    clearTimeout(this.toastTimer);
    this.toast = null;
    this.cdr.detectChanges();
  }

  // ─── Utilitaires ──────────────────────────────────────

  getRoleBadgeClass(role: string): string {
    const m: Record<string, string> = {
      'ADMIN_DAC': 'badge-admin', 'CLIENT': 'badge-client',
      'TECHNICIEN': 'badge-tech', 'LABO_FH': 'badge-labo'
    };
    return m[role] || '';
  }

  getRoleLabel(role: string): string {
    const m: Record<string, string> = {
      'ADMIN_DAC': 'Admin DAC', 'CLIENT': 'Client',
      'TECHNICIEN': 'Technicien', 'LABO_FH': 'Labo FH'
    };
    return m[role] || role;
  }

  getStatusClass(statut: string): string {
    const m: Record<string, string> = {
      'VALIDEE': 'status-validated', 'EN_ATTENTE': 'status-pending',
      'REFUSEE': 'status-refused',   'ANNULEE': 'status-cancelled'
    };
    return m[statut] || '';
  }

  getStatusText(statut: string): string {
    const m: Record<string, string> = {
      'VALIDEE': 'Validée', 'EN_ATTENTE': 'En attente',
      'REFUSEE': 'Refusée', 'ANNULEE': 'Annulée'
    };
    return m[statut] || statut;
  }

  // ✅ Texte pour validationStatus
  getValidationText(vs: string): string {
    const m: Record<string, string> = {
      'ATTENTE_DAC':  '⏳ Attente DAC',
      'VALIDEE_DAC':  '✅ Validée DAC',
      'REFUSEE_DAC':  '❌ Refusée DAC',
      'EN_TRAITEMENT':'🔧 En traitement LFH',
      'TERMINEE':     '✔ Terminée'
    };
    return m[vs] || vs;
  }

  getValidationClass(vs: string): string {
    const m: Record<string, string> = {
      'ATTENTE_DAC':   'status-pending',
      'VALIDEE_DAC':   'status-validated',
      'REFUSEE_DAC':   'status-refused',
      'EN_TRAITEMENT': 'status-processing',
      'TERMINEE':      'status-done'
    };
    return m[vs] || '';
  }

  formatDate(d: string): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  getInitials(name: string): string {
    return name ? name.charAt(0).toUpperCase() : '?';
  }

  logout(): void { localStorage.clear(); this.router.navigate(['/login']); }

  setTab(tab: 'dashboard' | 'users' | 'reservations'): void {
    this.activeTab = tab;
    this.cdr.detectChanges();
  }

  private emptyUserForm(): UserRequest {
    return {
      fullname: '', username: '', email: '', password: '',
      telephone: '', organisation: '', adresse: '', role: 'CLIENT'
    };
  }

  trackById(_: number, item: any): number { return item.id; }
}