// src/app/views/sng/sng.component.ts
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { SngService, Sng, SngRequest, SngStats } from '../../services/sng.service';

@Component({
  selector: 'app-sng',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sng.component.html',
  styleUrls: ['./sng.component.scss']
})
export class SngComponent implements OnInit {

  sngs: Sng[] = [];
  filteredSngs: Sng[] = [];
  stats: SngStats = { total: 0, disponibles: 0, nonDisponibles: 0 };

  isLoading = false;
  searchTerm = '';
  filterDisponible = '';

  toast: { type: 'success' | 'error' | 'warning'; title: string; message: string } | null = null;
  private toastTimer: any;

  showForm = false;
  editingId: number | null = null;
  formData: SngRequest = this.emptyForm();

  confirmDelete: { id: number; code: string } | null = null;

  constructor(
    private sngService: SngService,
    private cdr: ChangeDetectorRef   // ✅ inject ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAllData();
  }

  // ─── Load ────────────────────────────────────────────

  loadAllData(): void {
    this.isLoading = true;
    forkJoin({
      sngs:  this.sngService.getAllSng().pipe(catchError(() => of([]))),
      stats: this.sngService.getStats().pipe(
        catchError(() => of({ total: 0, disponibles: 0, nonDisponibles: 0 }))
      )
    }).subscribe({
      next: ({ sngs, stats }) => {
        this.sngs         = sngs as Sng[];
        this.filteredSngs = sngs as Sng[];
        this.stats        = stats as SngStats;
        this.isLoading    = false;
        this.filterSngs();
        this.cdr.detectChanges();  // ✅ forcer la mise à jour du DOM
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ─── Filter ──────────────────────────────────────────

  filterSngs(): void {
    const term = this.searchTerm.toLowerCase();
    this.filteredSngs = this.sngs.filter(s => {
      const matchSearch = !term
        || s.sng.toLowerCase().includes(term)
        || s.marque.toLowerCase().includes(term)
        || s.matricule.toLowerCase().includes(term)
        || s.departementCode.toLowerCase().includes(term);

      const matchDispo = !this.filterDisponible
        || (this.filterDisponible === 'disponible'    &&  s.disponible)
        || (this.filterDisponible === 'nonDisponible' && !s.disponible);

      return matchSearch && matchDispo;
    });
  }

  // ─── CRUD ────────────────────────────────────────────

  openAddForm(): void {
    this.editingId = null;
    this.formData  = this.emptyForm();
    this.showForm  = true;
    this.cdr.detectChanges();
  }

  openEditForm(sng: Sng): void {
    this.editingId = sng.idSng;
    this.formData  = {
      sng:             sng.sng,
      marque:          sng.marque,
      matricule:       sng.matricule,
      disponible:      sng.disponible,
      departementCode: sng.departementCode
    };
    this.showForm = true;
    this.cdr.detectChanges();
  }

  saveSng(): void {
    this.formData.sng             = this.formData.sng?.trim()             || '';
    this.formData.marque          = this.formData.marque?.trim()          || '';
    this.formData.matricule       = this.formData.matricule?.trim()       || '';
    this.formData.departementCode = this.formData.departementCode?.trim() || '';

    if (!this.formData.sng)             { this.showToast('warning', 'Champ manquant', 'Le code SNG est obligatoire');        return; }
    if (!this.formData.marque)          { this.showToast('warning', 'Champ manquant', 'La marque est obligatoire');          return; }
    if (!this.formData.matricule)       { this.showToast('warning', 'Champ manquant', 'Le matricule est obligatoire');       return; }
    if (!this.formData.departementCode) { this.showToast('warning', 'Champ manquant', 'Le code département est obligatoire'); return; }

    const isEditing = this.editingId !== null;
    const currentId = this.editingId as number;

    this.isLoading = true;
    this.cdr.detectChanges();

    const req$ = isEditing
      ? this.sngService.updateSng(currentId, this.formData)
      : this.sngService.createSng(this.formData);

    req$.subscribe({
      next: (saved: Sng) => {
        if (isEditing) {
          const i = this.sngs.findIndex(s => s.idSng === currentId);
          if (i !== -1) { this.sngs[i] = saved; }
        } else {
          this.sngs.push(saved);
          this.stats.total++;
          saved.disponible ? this.stats.disponibles++ : this.stats.nonDisponibles++;
        }

        this.filterSngs();

        // ✅ Reset état
        this.showForm  = false;
        this.editingId = null;
        this.isLoading = false;

        // ✅ Forcer Angular à re-render le DOM immédiatement
        this.cdr.detectChanges();

        this.showToast(
          'success',
          isEditing ? 'SNG modifié' : 'SNG créé',
          isEditing ? 'Modifié avec succès' : 'Créé avec succès'
        );
      },
      error: (err: any) => {
        this.showToast('error', 'Erreur', err?.error?.error || 'Erreur lors de la sauvegarde');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ─── Delete ──────────────────────────────────────────

  askDelete(id: number, code: string): void {
    this.confirmDelete = { id, code };
    this.cdr.detectChanges();
  }

  confirmDeleteAction(): void {
    if (!this.confirmDelete) return;
    const { id, code } = this.confirmDelete;
    this.confirmDelete = null;
    this.isLoading = true;
    this.cdr.detectChanges();

    this.sngService.deleteSng(id).subscribe({
      next: () => {
        const deleted = this.sngs.find(s => s.idSng === id);
        if (deleted) {
          this.stats.total--;
          deleted.disponible ? this.stats.disponibles-- : this.stats.nonDisponibles--;
        }
        this.sngs         = this.sngs.filter(s => s.idSng !== id);
        this.filteredSngs = this.filteredSngs.filter(s => s.idSng !== id);
        this.isLoading    = false;
        this.cdr.detectChanges();
        this.showToast('success', 'Supprimé', `"${code}" supprimé avec succès`);
      },
      error: (err: any) => {
        this.showToast('error', 'Erreur', err?.error?.error || 'Impossible de supprimer');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ─── Toggle disponibilité ────────────────────────────

  toggleDisponibilite(sng: Sng): void {
    const newStatus = !sng.disponible;
    this.sngService.updateDisponibilite(sng.idSng, newStatus).subscribe({
      next: () => {
        sng.disponible         = newStatus;
        sng.disponibiliteTexte = newStatus ? 'Disponible' : 'Non disponible';
        newStatus
          ? (this.stats.disponibles++, this.stats.nonDisponibles--)
          : (this.stats.disponibles--, this.stats.nonDisponibles++);
        this.cdr.detectChanges();
        this.showToast('success', 'Statut modifié',
          `"${sng.sng}" est maintenant ${newStatus ? 'disponible' : 'non disponible'}`);
      },
      error: () => this.showToast('error', 'Erreur', 'Impossible de modifier la disponibilité')
    });
  }

  cancelForm(): void {
    this.showForm  = false;
    this.editingId = null;
    this.cdr.detectChanges();
  }

  // ─── Toast ───────────────────────────────────────────

  showToast(type: 'success' | 'error' | 'warning', title: string, message: string): void {
    clearTimeout(this.toastTimer);
    this.toast = { type, title, message };
    this.cdr.detectChanges();
    this.toastTimer = setTimeout(() => {
      this.toast = null;
      this.cdr.detectChanges();
    }, 3500);
  }

  dismissToast(): void {
    clearTimeout(this.toastTimer);
    this.toast = null;
    this.cdr.detectChanges();
  }

  // ─── Helpers ─────────────────────────────────────────

  private emptyForm(): SngRequest {
    return { sng: '', marque: '', matricule: '', disponible: true, departementCode: '' };
  }

  trackById(_: number, item: Sng): number { return item.idSng; }
}