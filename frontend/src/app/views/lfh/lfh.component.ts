import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  AdminService, ConfLfh, TechnicienItem, ConfLfhRequest
} from '../../services/admin.service';

@Component({
  selector: 'app-lfh',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './lfh.component.html',
  styleUrl: './lfh.component.scss'
})
export class LfhComponent implements OnInit {

  activeTab: 'en-attente' | 'toutes' = 'en-attente';

  confList:      ConfLfh[]       = [];
  toutesConf:    ConfLfh[]       = [];
  techniciens:   TechnicienItem[] = [];

  isLoading = false;

  // Modal détails
  selectedConf:   ConfLfh | null = null;
  showDetailModal = false;

  // Formulaire remplissage
  formSng   = '';
  formSerie = '';
  formTechId: number = 0;

  // Toast
  toast: { type: 'success' | 'error' | 'warning'; title: string; message: string } | null = null;
  private toastTimer: any;

  // Confirm
  confirmAction: { id: number; action: 'confirmer' | 'refuser'; label: string } | null = null;

  constructor(
    private adminService: AdminService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.isLoading = true;
    this.cdr.detectChanges();

    forkJoin({
      enAttente:   this.adminService.getConfLfhEnAttente().pipe(catchError(() => of([]))),
      toutes:      this.adminService.getAllConfLfh().pipe(catchError(() => of([]))),
      techniciens: this.adminService.getTechniciens().pipe(catchError(() => of([])))
    }).subscribe({
      next: ({ enAttente, toutes, techniciens }) => {
        this.confList    = enAttente    as ConfLfh[];
        this.toutesConf  = toutes       as ConfLfh[];
        this.techniciens = techniciens  as TechnicienItem[];
        this.isLoading   = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openDetail(conf: ConfLfh): void {
    this.selectedConf  = conf;
    this.formSng       = conf.sng   || '';
    this.formSerie     = conf.serie || '';
    this.formTechId    = conf.technicienId || 0;
    this.showDetailModal = true;
    this.cdr.detectChanges();
  }

  closeDetail(): void {
    this.showDetailModal = false;
    this.selectedConf    = null;
    this.cdr.detectChanges();
  }

  saveDetails(): void {
    if (!this.selectedConf) return;
    if (!this.formSng.trim() || !this.formSerie.trim()) {
      this.showToast('warning', 'Champs manquants', 'Veuillez remplir SNG et Série');
      return;
    }
    if (!this.formTechId) {
      this.showToast('warning', 'Technicien requis', 'Veuillez sélectionner un technicien');
      return;
    }

    const req: ConfLfhRequest = {
      sng:          this.formSng.trim(),
      serie:        this.formSerie.trim(),
      technicienId: this.formTechId
    };

    this.isLoading = true;
    this.adminService.updateConfLfhDetails(this.selectedConf.id, req).subscribe({
      next: updated => {
        // Mettre à jour localement
        const idx = this.confList.findIndex(c => c.id === updated.id);
        if (idx !== -1) this.confList[idx] = updated;
        this.selectedConf = updated;
        this.isLoading    = false;
        this.showToast('success', 'Détails sauvegardés', 'SNG, Série et technicien mis à jour');
        this.cdr.detectChanges();
      },
      error: err => {
        this.showToast('error', 'Erreur', err?.error?.error || 'Impossible de sauvegarder');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  askConfirmer(conf: ConfLfh): void {
    this.confirmAction = { id: conf.id, action: 'confirmer', label: conf.reservationReference };
    this.cdr.detectChanges();
  }

  askRefuser(conf: ConfLfh): void {
    this.confirmAction = { id: conf.id, action: 'refuser', label: conf.reservationReference };
    this.cdr.detectChanges();
  }

  executeAction(): void {
    if (!this.confirmAction) return;
    const { id, action } = this.confirmAction;
    this.confirmAction = null;
    this.isLoading     = true;
    this.cdr.detectChanges();

    const req$ = action === 'confirmer'
      ? this.adminService.confirmerLfh(id)
      : this.adminService.refuserLfh(id);

    req$.subscribe({
      next: () => {
        this.isLoading = false;
        this.closeDetail();
        this.loadAll();
        this.showToast(
          'success',
          action === 'confirmer' ? '✅ Confirmée' : '❌ Refusée',
          action === 'confirmer'
            ? 'Réservation confirmée. Le client a été notifié par email.'
            : 'Réservation refusée. Le client a été notifié par email.'
        );
      },
      error: err => {
        this.showToast('error', 'Erreur', err?.error?.error || 'Action impossible');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ── Helpers ───────────────────────────────────────────

  showToast(type: 'success' | 'error' | 'warning', title: string, message: string): void {
    clearTimeout(this.toastTimer);
    this.toast = { type, title, message };
    this.cdr.detectChanges();
    this.toastTimer = setTimeout(() => {
      this.toast = null;
      this.cdr.detectChanges();
    }, 5000);
  }

  dismissToast(): void {
    clearTimeout(this.toastTimer);
    this.toast = null;
    this.cdr.detectChanges();
  }

  getStatutClass(s: string): string {
    const m: Record<string, string> = {
      EN_ATTENTE: 'badge-pending',
      CONFIRMEE:  'badge-confirmed',
      REFUSEE:    'badge-refused'
    };
    return m[s] || '';
  }

  getStatutLabel(s: string): string {
    const m: Record<string, string> = {
      EN_ATTENTE: '⏳ En attente',
      CONFIRMEE:  '✅ Confirmée',
      REFUSEE:    '❌ Refusée'
    };
    return m[s] || s;
  }

  formatDate(d: string): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  get displayList(): ConfLfh[] {
    return this.activeTab === 'en-attente' ? this.confList : this.toutesConf;
  }

  logout(): void { localStorage.clear(); this.router.navigate(['/login']); }
  trackById(_: number, item: any): number { return item.id; }
}