import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  TechnicienPortailService, TechAffectation, Mission
} from '../../services/technicien-portail.service';

@Component({
  selector: 'app-technicien-portail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './technicien-portail.component.html',
  styleUrls: ['./technicien-portail.component.scss']
})
export class TechnicienPortailComponent implements OnInit {

  technicienId = 0;
  technicienNom = '';

  activeTab: 'affectations' | 'missions' = 'affectations';

  affectations: TechAffectation[] = [];
  missions: Mission[] = [];

  isLoading = false;

  // Modal mission
  showMissionForm = false;
  editingMissionId: number | null = null;
  selectedAffectation: TechAffectation | null = null;

  missionForm: Mission = this.emptyMission(0);

  // Toast
  toast: { type: 'success' | 'error' | 'warning'; title: string; message: string } | null = null;
  private toastTimer: any;

  // Confirm terminer
  confirmTerminer: { id: number; label: string } | null = null;

  constructor(
    private service: TechnicienPortailService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = localStorage.getItem('technicienId');
    const nom = localStorage.getItem('technicienNom');

    if (!id) {
      this.router.navigate(['/login']);
      return;
    }

    this.technicienId = parseInt(id);
    this.technicienNom = nom || 'Technicien';

    this.loadAll();
  }

  loadAll(): void {
    this.isLoading = true;
    this.cdr.detectChanges();

    forkJoin({
      affectations: this.service.getAffectations(this.technicienId).pipe(catchError(() => of([]))),
      missions: this.service.getMissions(this.technicienId).pipe(catchError(() => of([])))
    }).subscribe({
      next: ({ affectations, missions }) => {
        this.affectations = affectations as TechAffectation[];
        this.missions = missions as Mission[];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openCreateMission(aff: TechAffectation): void {
    this.selectedAffectation = aff;
    this.editingMissionId = null;
    this.missionForm = this.emptyMission(aff.reservationId);

    this.missionForm.client = aff.clientNom;
    this.missionForm.transmission = aff.transmissionNom;
    this.missionForm.destination = aff.destination;
    this.missionForm.sng = aff.sng;
    this.missionForm.dateDeb = aff.dateReservation;
    this.missionForm.date = aff.dateReservation;
    this.missionForm.cout = aff.coutTotal;

    this.showMissionForm = true;
    this.cdr.detectChanges();
  }

  openEditMission(m: Mission): void {
    this.editingMissionId = m.id!;
    this.missionForm = { ...m };
    this.showMissionForm = true;
    this.cdr.detectChanges();
  }

  saveMission(): void {
    if (!this.missionForm.dateDeb || !this.missionForm.heureDeb) {
      this.showToast('warning', 'Champs manquants', 'Date et heure de début obligatoires');
      return;
    }
    if (!this.missionForm.dateFin || !this.missionForm.heureFin) {
      this.showToast('warning', 'Champs manquants', 'Date et heure de fin obligatoires');
      return;
    }
    if (!this.missionForm.description?.trim()) {
      this.showToast('warning', 'Description requise', 'Veuillez décrire la mission');
      return;
    }

    this.isLoading = true;
    this.cdr.detectChanges();

    const isEditing = this.editingMissionId !== null;

    const req$ = isEditing
      ? this.service.updateMission(this.editingMissionId!, this.technicienId, this.missionForm)
      : this.service.createMission(this.technicienId, this.missionForm);

    req$.subscribe({
      next: () => {
        this.showMissionForm = false;
        this.isLoading = false;
        this.showToast('success',
          isEditing ? 'Mission mise à jour' : 'Mission lancée',
          isEditing ? 'Modifications sauvegardées' : 'Mission créée avec succès'
        );
        this.loadAll();
      },
      error: (err) => {
        this.showToast('error', 'Erreur', err?.error?.error || 'Impossible de sauvegarder');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  askTerminer(m: Mission): void {
    this.confirmTerminer = { id: m.id!, label: m.client + ' — ' + m.destination };
    this.cdr.detectChanges();
  }

  confirmTerminerAction(): void {
    if (!this.confirmTerminer) return;
    const { id } = this.confirmTerminer;
    this.confirmTerminer = null;
    this.isLoading = true;
    this.cdr.detectChanges();

    this.service.terminerMission(id, this.technicienId).subscribe({
      next: () => {
        this.isLoading = false;
        this.showToast('success', 'Mission terminée', 'La mission a été clôturée avec succès');
        this.loadAll();
      },
      error: (err) => {
        this.showToast('error', 'Erreur', err?.error?.error || 'Impossible de terminer');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  cancelForm(): void {
    this.showMissionForm = false;
    this.editingMissionId = null;
    this.selectedAffectation = null;
    this.cdr.detectChanges();
  }

  hasMission(reservationId: number): boolean {
    return this.missions.some(m => m.reservationId === reservationId);
  }

  getMissionForReservation(reservationId: number): Mission | undefined {
    return this.missions.find(m => m.reservationId === reservationId);
  }

  getEtatClass(etat: number): string {
    return etat === 0 ? 'etat-encours' : etat === 1 ? 'etat-terminee' : 'etat-annulee';
  }

  getEtatLabel(etat: number): string {
    return etat === 0 ? 'En cours' : etat === 1 ? 'Terminée' : 'Annulée';
  }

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

  formatDate(d: string): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  formatTime(t: string): string {
    if (!t) return '—';
    return t.substring(0, 5);
  }

  logout(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  trackById(_: number, item: any): number {
    return item.id;
  }

  private emptyMission(reservationId: number): Mission {
    return {
      reservationId,
      client: '',
      transmission: '',
      destination: '',
      sng: '',
      dateDeb: '',
      heureDeb: '08:00',
      dateFin: '',
      heureFin: '17:00',
      date: '',
      distance: 0,
      description: '',
      totDate: '',
      cout: 0,
      nbrTerm: 1
    };
  }
}