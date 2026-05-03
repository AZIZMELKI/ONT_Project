// src/app/views/cout-transmission/cout-transmission.component.ts
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  TransmissionService,
  Transmission,
  PrixSng,
  PrixSngRequest
} from '../../services/transmission.service';

interface PrixRow {
  id: number;
  transmissionId: number;
  transmissionNom: string;
  cout: number;
  duree: number;
}

@Component({
  selector: 'app-cout-transmission',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cout-transmission.component.html',
  styleUrls: ['./cout-transmission.component.scss']
})
export class CoutTransmissionComponent implements OnInit {

  prixRows: PrixRow[] = [];
  isLoading = false;

  // ── Toast ─────────────────────────────────────────────
  toast: { type: 'success' | 'error' | 'warning'; title: string; message: string } | null = null;
  private toastTimer: any;

  // ── Modal ─────────────────────────────────────────────
  showModal      = false;
  modalTrans: Transmission | null = null;
  editingPrixId: number | null    = null;

  inputMinutes = 0;
  inputCout    = 0;

  get calculatedTotal(): number {
    const c = Number(this.inputCout);
    const m = Number(this.inputMinutes);
    return c > 0 && m > 0 ? c * m : 0;
  }

  constructor(
    private transmissionService: TransmissionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAll();
  }

  // ── Load ─────────────────────────────────────────────

  loadAll(): void {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.transmissionService.getAllTransmissions().pipe(
      catchError(e => {
        console.error('[loadAll] getAllTransmissions ERROR', e);
        return of([]);
      })
    ).subscribe(trans => {
      const transmissions = trans as Transmission[];

      this.transmissionService.getAllPrix().pipe(
        catchError(e => {
          console.error('[loadAll] getAllPrix ERROR', e);
          return of([]);
        })
      ).subscribe(prix => {
        const prixList = prix as PrixSng[];

        // Une ligne par transmission — avec ou sans prix existant
        this.prixRows = transmissions.map(tr => {
          const existing = prixList.find(p => p.transmissionId === tr.id);
          if (existing) {
            return {
              id:              existing.id,
              transmissionId:  tr.id,
              transmissionNom: tr.nomTrans,
              cout:            existing.cout,
              duree:           existing.duree
            };
          }
          return {
            id:              0,
            transmissionId:  tr.id,
            transmissionNom: tr.nomTrans,
            cout:            0,
            duree:           0
          };
        });

        this.isLoading = false;
        this.cdr.detectChanges();
      });
    });
  }

  // ── Modal ────────────────────────────────────────────

  openModal(row: PrixRow): void {
    this.modalTrans = { id: row.transmissionId, nomTrans: row.transmissionNom };

    if (row.id > 0) {
      // Prix existant → pré-remplir
      this.editingPrixId = row.id;
      this.inputMinutes  = row.duree;
      // Recalculer le prix unitaire stocké
      this.inputCout = row.duree > 0
        ? Math.round(row.cout / row.duree)
        : row.cout;
    } else {
      this.editingPrixId = null;
      this.inputMinutes  = 0;
      this.inputCout     = 0;
    }

    this.showModal = true;
    this.cdr.detectChanges();
  }

  closeModal(): void {
    this.showModal  = false;
    this.modalTrans = null;
    this.cdr.detectChanges();
  }

  recalculate(): void {
    this.cdr.detectChanges();
  }

  saveModal(): void {
    if (!this.modalTrans) return;

    const cout    = Number(this.inputCout);
    const minutes = Number(this.inputMinutes);
    const total   = cout * minutes;

    console.log('[saveModal] cout:', cout, '| minutes:', minutes, '| total:', total);

    if (!cout || cout <= 0) {
      this.showToast('warning', 'Champ manquant', 'Le prix unitaire est obligatoire');
      return;
    }
    if (!minutes || minutes <= 0) {
      this.showToast('warning', 'Champ manquant', 'Les minutes sont obligatoires');
      return;
    }

    const payload: PrixSngRequest = {
      transmissionId: this.modalTrans.id,
      cout:           total,    // prix × minutes → stocké dans cout
      duree:          minutes   // minutes → stocké dans duree
    };

    console.log('[saveModal] payload:', JSON.stringify(payload));

    this.isLoading = true;
    this.cdr.detectChanges();

    const req$ = this.editingPrixId
      ? this.transmissionService.updatePrix(this.editingPrixId, payload)
      : this.transmissionService.createPrix(payload);

    req$.subscribe({
      next: (saved: PrixSng) => {
        console.log('[saveModal] ✅ saved:', saved);

        // Mettre à jour la ligne localement
        const idx = this.prixRows.findIndex(r => r.transmissionId === this.modalTrans!.id);
        if (idx !== -1) {
          this.prixRows[idx] = {
            id:              saved.id,
            transmissionId:  saved.transmissionId,
            transmissionNom: saved.transmissionNom,
            cout:            saved.cout,
            duree:           saved.duree
          };
        }

        this.isLoading = false;
        this.showModal = false;
        this.cdr.detectChanges();

        this.showToast('success', 'Enregistré',
          `${this.modalTrans!.nomTrans} — ${total} DT pour ${minutes} minutes`
        );
      },
      error: (err: any) => {
        console.error('[saveModal] ❌ err:', err);
        const msg = err?.error?.error
                 || err?.error?.message
                 || err?.message
                 || 'Erreur inconnue';
        this.showToast('error', `Erreur ${err?.status || ''}`, msg);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ── Toast ────────────────────────────────────────────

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

  // ── TrackBy ──────────────────────────────────────────
  trackByRowId(_: number, row: PrixRow): number {
    return row.transmissionId;
  }
}