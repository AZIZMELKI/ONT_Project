// src/app/views/technicien/technicien.component.ts
import { Component, OnInit, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { TechnicienService, Technicien, TechnicienRequest } from '../../services/technicien.service';

@Component({
  selector: 'app-technicien',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './technicien.component.html',
  styleUrls: ['./technicien.component.scss']
})
export class TechnicienComponent implements OnInit, AfterViewInit {

  techniciens: Technicien[] = [];
  filteredTechniciens: Technicien[] = [];

  isLoading = false;
  searchTerm = '';

  // Toast
  toast: { type: 'success' | 'error' | 'warning'; title: string; message: string } | null = null;
  private toastTimer: any;

  // Modal form
  showForm = false;
  editingId: number | null = null;
  formData: TechnicienRequest = this.emptyForm();

  // Confirm delete
  confirmDelete: { id: number; label: string } | null = null;

  // Stats
  stats = { total: 0, actifs: 0, inactifs: 0 };

  constructor(
    private technicienService: TechnicienService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Ne rien charger ici pour éviter l'erreur ExpressionChanged
  }

  ngAfterViewInit(): void {
    this.loadAll();
  }

  // ── Load ──────────────────────────────────────────────

  loadAll(): void {
    this.isLoading = true;

    forkJoin({
      techniciens: this.technicienService.getAll().pipe(catchError(() => of([])))
    }).subscribe({
      next: ({ techniciens }) => {
        this.techniciens = techniciens as Technicien[];
        this.filteredTechniciens = techniciens as Technicien[];
        this.updateStats();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  updateStats(): void {
    this.stats.total = this.techniciens.length;
    this.stats.actifs = this.techniciens.filter(t => t.enabled).length;
    this.stats.inactifs = this.techniciens.filter(t => !t.enabled).length;
  }

  // ── Filtres ───────────────────────────────────────────

  filterTechniciens(): void {
    const term = this.searchTerm.toLowerCase();
    this.filteredTechniciens = this.techniciens.filter(t =>
      !term ||
      t.nom.toLowerCase().includes(term) ||
      t.email.toLowerCase().includes(term) ||
      t.departementCode.toLowerCase().includes(term)
    );
    this.cdr.detectChanges();
  }

  // ── CRUD ──────────────────────────────────────────────

  openAdd(): void {
    this.editingId = null;
    this.formData = this.emptyForm();
    this.showForm = true;
    this.cdr.detectChanges();
  }

  openEdit(t: Technicien): void {
    this.editingId = t.id;
    this.formData = {
      email: t.email,
      password: '',
      nom: t.nom,
      departementCode: t.departementCode
    };
    this.showForm = true;
    this.cdr.detectChanges();
  }

  save(): void {
    // Nettoyage des champs
    const nom = this.formData.nom?.trim() || '';
    const email = this.formData.email?.trim() || '';
    const dept = this.formData.departementCode?.trim() || '';

    if (!nom) {
      this.showToast('warning', 'Champ manquant', 'Le nom est obligatoire');
      return;
    }
    if (!email) {
      this.showToast('warning', 'Champ manquant', 'L\'email est obligatoire');
      return;
    }
    if (!dept) {
      this.showToast('warning', 'Champ manquant', 'Le code département est obligatoire');
      return;
    }
    if (!this.editingId && (!this.formData.password || this.formData.password.length < 4)) {
      this.showToast('warning', 'Mot de passe requis', 'Au moins 4 caractères');
      return;
    }

    const isEditing = this.editingId !== null;
    const payload = { 
      nom: nom, 
      email: email, 
      departementCode: dept,
      password: this.formData.password || ''
    };

    this.isLoading = true;
    this.cdr.detectChanges();

    const req$ = isEditing
      ? this.technicienService.update(this.editingId!, payload)
      : this.technicienService.create(payload);

    req$.subscribe({
      next: () => {
        this.showForm = false;
        this.editingId = null;
        this.isLoading = false;
        this.showToast(
          'success',
          isEditing ? 'Modifié' : 'Créé',
          `${nom} ${isEditing ? 'modifié' : 'créé'} avec succès`
        );
        this.loadAll();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur:', err);
        const errorMsg = err.error?.error || err.message || 'Erreur lors de la sauvegarde';
        this.showToast('error', 'Erreur', errorMsg);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  askDelete(t: Technicien): void {
    this.confirmDelete = { id: t.id, label: t.nom };
    this.cdr.detectChanges();
  }

  confirmDeleteAction(): void {
    if (!this.confirmDelete) return;
    const { id, label } = this.confirmDelete;
    this.confirmDelete = null;
    this.isLoading = true;
    this.cdr.detectChanges();

    this.technicienService.delete(id).subscribe({
      next: () => {
        this.techniciens = this.techniciens.filter(t => t.id !== id);
        this.filteredTechniciens = this.filteredTechniciens.filter(t => t.id !== id);
        this.updateStats();
        this.isLoading = false;
        this.showToast('success', 'Supprimé', `"${label}" supprimé avec succès`);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.showToast('error', 'Erreur', err?.error?.error || 'Impossible de supprimer');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  toggleStatus(t: Technicien): void {
    const newStatus = !t.enabled;
    this.technicienService.toggleStatus(t.id, newStatus).subscribe({
      next: () => {
        t.enabled = newStatus;
        this.updateStats();
        this.cdr.detectChanges();
        this.showToast('success',
          newStatus ? 'Activé' : 'Désactivé',
          `${t.nom} ${newStatus ? 'activé' : 'désactivé'} avec succès`
        );
      },
      error: (err) => {
        this.showToast('error', 'Erreur', err?.error?.error || 'Impossible de modifier le statut');
      }
    });
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.cdr.detectChanges();
  }

  // ── Toast ─────────────────────────────────────────────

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

  // ── Helpers ───────────────────────────────────────────

  formatDate(d: string): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  getInitials(nom: string): string {
    return nom ? nom.charAt(0).toUpperCase() : '?';
  }

  getActiveCount(): number {
    return this.techniciens.filter(t => t.enabled).length;
  }

  getInactiveCount(): number {
    return this.techniciens.filter(t => !t.enabled).length;
  }

  logout(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  trackById(_: number, item: Technicien): number {
    return item.id;
  }

  private emptyForm(): TechnicienRequest {
    return { email: '', password: '', nom: '', departementCode: '' };
  }
}