// src/app/views/transmission/transmission.component.ts
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  TransmissionService,
  Transmission,
  TransmissionRequest
} from '../../services/transmission.service';

@Component({
  selector: 'app-transmission',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './transmission.component.html',
  styleUrls: ['./transmission.component.scss']
})
export class TransmissionComponent implements OnInit {

  transmissions: Transmission[] = [];
  filtered: Transmission[]      = [];
  searchTerm = '';
  isLoading  = false;

  // Toast
  toast: { type: 'success' | 'error' | 'warning'; title: string; message: string } | null = null;
  private toastTimer: any;

  // Modal form
  showForm   = false;
  editingId: number | null = null;
  formData: TransmissionRequest = { nomTrans: '' };

  // Confirm delete
  confirmDelete: { id: number; nom: string } | null = null;

  constructor(
    private transmissionService: TransmissionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
  }

  // ── Load ─────────────────────────────────────────────

  load(): void {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.transmissionService.getAllTransmissions().pipe(
      catchError(e => { console.error('[Transmission] load ERROR', e); return of([]); })
    ).subscribe(data => {
      this.transmissions = data as Transmission[];
      this.filterList();
      this.isLoading = false;
      this.cdr.detectChanges();
    });
  }

  // ── Filter ───────────────────────────────────────────

  filterList(): void {
    const t = this.searchTerm.toLowerCase();
    this.filtered = !t
      ? [...this.transmissions]
      : this.transmissions.filter(tr => tr.nomTrans.toLowerCase().includes(t));
  }

  // ── CRUD ─────────────────────────────────────────────

  openAdd(): void {
    this.editingId = null;
    this.formData  = { nomTrans: '' };
    this.showForm  = true;
    this.cdr.detectChanges();
  }

  openEdit(tr: Transmission): void {
    this.editingId = tr.id;
    this.formData  = { nomTrans: tr.nomTrans };
    this.showForm  = true;
    this.cdr.detectChanges();
  }

  save(): void {
    const nom = this.formData.nomTrans?.trim();
    if (!nom) { this.showToast('warning', 'Champ manquant', 'Le nom est obligatoire'); return; }

    const isEditing = this.editingId !== null;
    const currentId = this.editingId as number;
    this.isLoading  = true;
    this.cdr.detectChanges();

    const req$ = isEditing
      ? this.transmissionService.updateTransmission(currentId, { nomTrans: nom })
      : this.transmissionService.createTransmission({ nomTrans: nom });

    req$.subscribe({
      next: (saved: Transmission) => {
        if (isEditing) {
          const i = this.transmissions.findIndex(t => t.id === currentId);
          if (i !== -1) this.transmissions[i] = saved;
        } else {
          this.transmissions.push(saved);
        }
        this.filterList();
        this.showForm  = false;
        this.editingId = null;
        this.isLoading = false;
        this.cdr.detectChanges();
        this.showToast('success',
          isEditing ? 'Modifié' : 'Créé',
          `Transmission "${saved.nomTrans}" ${isEditing ? 'modifiée' : 'créée'} avec succès`
        );
      },
      error: (err: any) => {
        this.showToast('error', 'Erreur', err?.error?.error || 'Erreur lors de la sauvegarde');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  askDelete(id: number, nom: string): void {
    this.confirmDelete = { id, nom };
    this.cdr.detectChanges();
  }

  confirmDeleteAction(): void {
    if (!this.confirmDelete) return;
    const { id, nom } = this.confirmDelete;
    this.confirmDelete = null;
    this.isLoading = true;
    this.cdr.detectChanges();

    this.transmissionService.deleteTransmission(id).subscribe({
      next: () => {
        this.transmissions = this.transmissions.filter(t => t.id !== id);
        this.filterList();
        this.isLoading = false;
        this.cdr.detectChanges();
        this.showToast('success', 'Supprimé', `"${nom}" supprimée avec succès`);
      },
      error: (err: any) => {
        this.showToast('error', 'Erreur', err?.error?.error || 'Impossible de supprimer');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  cancelForm(): void {
    this.showForm  = false;
    this.editingId = null;
    this.cdr.detectChanges();
  }

  // ── Toast ────────────────────────────────────────────

  showToast(type: 'success' | 'error' | 'warning', title: string, message: string): void {
    clearTimeout(this.toastTimer);
    this.toast = { type, title, message };
    this.cdr.detectChanges();
    this.toastTimer = setTimeout(() => { this.toast = null; this.cdr.detectChanges(); }, 3500);
  }

  dismissToast(): void {
    clearTimeout(this.toastTimer);
    this.toast = null;
    this.cdr.detectChanges();
  }

  trackById(_: number, item: Transmission): number { return item.id; }
}