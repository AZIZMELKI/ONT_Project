import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  ReservationService, ReservationRequest, ReservationResponse,
  UserProfile, Transmission, PrixSng, OccupiedSlots
} from '../../../services/reservation.service';

interface CalendarDay {
  date:        string;
  day:         number;
  isEmpty:     boolean;
  isPartial:   boolean;
  isFull:      boolean;
  isPast:      boolean;
  occupiedIds: number[];
}

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking.component.html',
  styleUrls: ['./booking.component.scss']
})
export class BookingComponent implements OnInit {

  userId   = 0;
  userName = '';
  userProfile: UserProfile | null = null;

  activeTab          = 'accueil';
  isUserDropdownOpen = false;

  transmissions: Transmission[]       = [];
  prixMap:       Map<number, PrixSng> = new Map();

  selectedDate:           string = '';
  selectedHour:           string = '09:00';
  selectedTransmissionId: number = 0;
  selectedMinutes:        number = 60;
  destination:            string = '';

  durationOptions = [
    { label: '20 min', value: 20  },
    { label: '30 min', value: 30  },
    { label: '45 min', value: 45  },
    { label: '1h',     value: 60  },
    { label: '1h30',   value: 90  },
    { label: '2h',     value: 120 },
    { label: '3h',     value: 180 },
    { label: '4h',     value: 240 },
  ];

  currentYear:  number;
  currentMonth: number;
  calendarDays: CalendarDay[] = [];
  monthNames = ['Janvier','Février','Mars','Avril','Mai','Juin',
                'Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
  daysOfWeek = ['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'];

  occupiedSlots: OccupiedSlots = {};

  reservations:   ReservationResponse[] = [];
  isLoading       = false;
  successMessage  = '';
  errorMessage    = '';

  availableTransmissionsForDate: Transmission[] = [];
  occupiedIdsForSelectedDate:    number[]        = [];

  constructor(
    private router: Router,
    private reservationService: ReservationService,
    private cdr: ChangeDetectorRef
  ) {
    const now = new Date();
    this.currentYear  = now.getFullYear();
    this.currentMonth = now.getMonth();
  }

  ngOnInit(): void {
    const storedId   = localStorage.getItem('userId');
    const storedName = localStorage.getItem('userName');

    if (!storedId) { this.router.navigate(['/login']); return; }

    this.userId   = parseInt(storedId);
    this.userName = storedName || 'Utilisateur';

    this.loadUserProfile();
    this.loadReservations();
    this.loadTransmissions();
    this.loadPrix();

    const d = new Date();
    d.setDate(d.getDate() + 1);
    this.selectedDate = d.toISOString().split('T')[0];
  }

  // ── Chargement données ────────────────────────────────

  loadUserProfile(): void {
    this.reservationService.getProfile(this.userId).subscribe({
      next: p => { this.userProfile = p; this.userName = p.fullname; this.cdr.detectChanges(); },
      error: e => console.error('Erreur profil', e)
    });
  }

  loadReservations(): void {
    this.reservationService.getUserReservations(this.userId).subscribe({
      next: r => { this.reservations = r; this.cdr.detectChanges(); },
      error: e => console.error('Erreur réservations', e)
    });
  }

  loadTransmissions(): void {
    this.reservationService.getAllTransmissions().subscribe({
      next: list => {
        this.transmissions = list;
        // ✅ Ne pas auto-sélectionner ici, on attend que la date soit choisie
        this.cdr.detectChanges();
      },
      error: e => console.error('Erreur transmissions', e)
    });
  }

  loadPrix(): void {
    this.reservationService.getAllPrixSng().subscribe({
      next: list => {
        this.prixMap.clear();
        list.forEach(p => this.prixMap.set(p.transmissionId, p));
        this.loadOccupiedSlots();
      },
      error: e => {
        console.error('Erreur prix', e);
        this.loadOccupiedSlots();
      }
    });
  }

  loadOccupiedSlots(): void {
    const from = new Date();
    const to   = new Date();
    to.setMonth(to.getMonth() + 3);

    const fromStr = from.toISOString().split('T')[0];
    const toStr   = to.toISOString().split('T')[0];

    this.reservationService.getOccupiedSlots(fromStr, toStr).subscribe({
      next: slots => {
        this.occupiedSlots = slots;
        this.buildCalendar();
        // ✅ Recalculer les dispo pour la date déjà sélectionnée
        this.refreshOccupiedForSelectedDate();
        this.cdr.detectChanges();
      },
      error: e => {
        console.error('Erreur occupied-slots', e);
        this.buildCalendar();
      }
    });
  }

  // ✅ Méthode centralisée pour mettre à jour les dispo de la date sélectionnée
  private refreshOccupiedForSelectedDate(): void {
    if (!this.selectedDate) {
      this.occupiedIdsForSelectedDate    = [];
      this.availableTransmissionsForDate = [...this.transmissions];
      return;
    }
    this.occupiedIdsForSelectedDate = this.occupiedSlots[this.selectedDate] || [];
    this.availableTransmissionsForDate = this.transmissions.filter(
      t => !this.occupiedIdsForSelectedDate.includes(t.id)
    );
    // ✅ Si la transmission sélectionnée est occupée, auto-sélectionner une dispo
    if (this.occupiedIdsForSelectedDate.includes(this.selectedTransmissionId)) {
      this.selectedTransmissionId = this.availableTransmissionsForDate.length > 0
        ? this.availableTransmissionsForDate[0].id
        : 0;
    }
    // ✅ Si aucune transmission sélectionnée, prendre la première dispo
    if (!this.selectedTransmissionId && this.availableTransmissionsForDate.length > 0) {
      this.selectedTransmissionId = this.availableTransmissionsForDate[0].id;
    }
  }

  // ── Calendrier ────────────────────────────────────────

  buildCalendar(): void {
    const firstDay       = new Date(this.currentYear, this.currentMonth, 1);
    const startDow       = firstDay.getDay();
    const daysInMonth    = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();
    const today          = new Date();
    today.setHours(0, 0, 0, 0);
    const totalTransmissions = this.transmissions.length;

    this.calendarDays = [];

    for (let i = 0; i < startDow; i++) {
      this.calendarDays.push({
        date: '', day: 0, isEmpty: true,
        isPartial: false, isFull: false, isPast: false, occupiedIds: []
      });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj    = new Date(this.currentYear, this.currentMonth, d);
      const dateStr    = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const occupiedIds = this.occupiedSlots[dateStr] || [];
      const isPast     = dateObj < today;

      this.calendarDays.push({
        date:        dateStr,
        day:         d,
        isEmpty:     false,
        isPast:      isPast,
        occupiedIds: occupiedIds,
        isPartial:   !isPast && occupiedIds.length > 0 && occupiedIds.length < totalTransmissions,
        isFull:      !isPast && totalTransmissions > 0 && occupiedIds.length >= totalTransmissions
      });
    }
  }

  prevMonth(): void {
    if (this.currentMonth === 0) { this.currentMonth = 11; this.currentYear--; }
    else this.currentMonth--;
    this.buildCalendar();
  }

  nextMonth(): void {
    if (this.currentMonth === 11) { this.currentMonth = 0; this.currentYear++; }
    else this.currentMonth++;
    this.buildCalendar();
  }

  get currentMonthLabel(): string {
    return `${this.monthNames[this.currentMonth]} ${this.currentYear}`;
  }

  // ✅ Sélection via calendrier
  selectDate(day: CalendarDay): void {
    if (day.isEmpty || day.isPast || day.isFull) return;
    this.selectedDate = day.date;
    this.refreshOccupiedForSelectedDate();
    this.cdr.detectChanges();
  }

  // ✅ Appelé quand l'utilisateur tape une date dans l'input
  onDateInputChange(): void {
    this.refreshOccupiedForSelectedDate();
    this.cdr.detectChanges();
  }

  isDateSelected(day: CalendarDay): boolean {
    return day.date === this.selectedDate;
  }

  // ✅ trackBy correct pour calendarDays (pas de id)
  trackByDate(_: number, day: CalendarDay): string {
    return day.date || 'empty-' + _;
  }

  trackById(_: number, item: any): number {
    return item.id;
  }

  // ── Calcul coût ───────────────────────────────────────

  get selectedPrix(): PrixSng | undefined {
    return this.prixMap.get(this.selectedTransmissionId);
  }

  get prixUnitaire(): number  { return this.selectedPrix?.cout  || 0; }
  get dureeReference(): number { return this.selectedPrix?.duree || 1; }
  get prixParMinute(): number  { return this.dureeReference > 0 ? this.prixUnitaire / this.dureeReference : 0; }
  get coutCalcule(): number    { return Math.round(this.prixParMinute * this.selectedMinutes * 1000) / 1000; }
  get dureeEnHeures(): number  { return this.selectedMinutes / 60; }

  // ── Réservation ───────────────────────────────────────

  bookReservation(): void {
    if (!this.selectedDate) {
      this.showError('Veuillez sélectionner une date'); return;
    }
    if (!this.selectedTransmissionId) {
      this.showError('Veuillez sélectionner un type de transmission'); return;
    }
    if (!this.destination.trim()) {
      this.showError('Veuillez entrer une destination'); return;
    }

    // ✅ Vérification fraîche depuis occupiedSlots (pas depuis la variable stale)
    const currentOccupied = this.occupiedSlots[this.selectedDate] || [];
    if (currentOccupied.includes(this.selectedTransmissionId)) {
      this.showError('Ce service est déjà réservé pour cette date'); return;
    }

    this.isLoading = true;
    this.cdr.detectChanges();

    const payload: ReservationRequest = {
      dateReservation:  this.selectedDate,
      heureReservation: this.selectedHour,
      transmissionId:   this.selectedTransmissionId,
      dureeHeures:      this.dureeEnHeures,
      destination:      this.destination.trim(),
      notes:            'Réservation portail client'
    };

    this.reservationService.createReservation(this.userId, payload).subscribe({
      next: saved => {
        this.showSuccess('Réservation créée avec succès ! Référence : ' + saved.reference);
        this.destination = '';
        this.isLoading   = false;

        // ✅ Mettre à jour occupiedSlots localement
        if (!this.occupiedSlots[this.selectedDate]) {
          this.occupiedSlots[this.selectedDate] = [];
        }
        if (!this.occupiedSlots[this.selectedDate].includes(this.selectedTransmissionId)) {
          this.occupiedSlots[this.selectedDate].push(this.selectedTransmissionId);
        }

        this.buildCalendar();
        this.refreshOccupiedForSelectedDate();
        this.loadReservations();
        this.cdr.detectChanges();
      },
      error: err => {
        this.showError(err?.error?.message || err?.error?.error || 'Erreur lors de la réservation');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  cancelReservation(reservationId: number): void {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) return;
    this.reservationService.cancelReservation(reservationId, this.userId).subscribe({
      next: () => {
        this.showSuccess('Réservation annulée');
        this.loadReservations();
        this.loadOccupiedSlots();
      },
      error: () => this.showError("Impossible d'annuler la réservation")
    });
  }

  updateProfile(): void {
    if (!this.userProfile) return;
    this.reservationService.updateProfile(this.userId, this.userProfile).subscribe({
      next: () => this.showSuccess('Profil mis à jour'),
      error: () => this.showError('Erreur lors de la mise à jour')
    });
  }

  // ── Helpers UI ────────────────────────────────────────

  showSuccess(msg: string): void {
    this.successMessage = msg;
    this.cdr.detectChanges();
    setTimeout(() => { this.successMessage = ''; this.cdr.detectChanges(); }, 4000);
  }

  showError(msg: string): void {
    this.errorMessage = msg;
    this.cdr.detectChanges();
    setTimeout(() => { this.errorMessage = ''; this.cdr.detectChanges(); }, 4000);
  }

  // ✅ Le client voit un statut basé sur validationStatus (workflow réel)
getStatusText(res: any): string {
  // Si annulée par le client
  if (res.statut === 'ANNULEE') return '🚫 Annulée';
  // Si refusée (DAC ou LFH)
  if (res.statut === 'REFUSEE' || res.validationStatus === 'REFUSEE_DAC') return '❌ Refusée';
  // Workflow normal basé sur validationStatus
  const m: Record<string, string> = {
    'ATTENTE_DAC':   '⏳ En attente de validation',
    'VALIDEE_DAC':   '🔧 En cours de traitement',
    'EN_TRAITEMENT': '🔧 En cours de traitement LFH',
    'TERMINEE':      '✅ Confirmée'
  };
  return (res.validationStatus && m[res.validationStatus])
    ? m[res.validationStatus]
    : '⏳ En attente';
}

getStatusClass(res: any): string {
  if (res.statut === 'ANNULEE') return 'status-cancelled';
  if (res.statut === 'REFUSEE' || res.validationStatus === 'REFUSEE_DAC') return 'status-refused';
  const m: Record<string, string> = {
    'ATTENTE_DAC':   'status-pending',
    'VALIDEE_DAC':   'status-processing',
    'EN_TRAITEMENT': 'status-processing',
    'TERMINEE':      'status-validated'
  };
  return (res.validationStatus && m[res.validationStatus])
    ? m[res.validationStatus]
    : 'status-pending';
}

  formatDate(d: string): string {
    return new Date(d).toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  getHourOptions(): string[] {
    return Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0') + ':00');
  }

  isTransmissionAvailable(id: number): boolean {
    // ✅ Toujours lire depuis occupiedSlots frais, pas depuis la variable stale
    const currentOccupied = this.occupiedSlots[this.selectedDate] || [];
    return !currentOccupied.includes(id);
  }

  toggleUserDropdown(): void { this.isUserDropdownOpen = !this.isUserDropdownOpen; }
  closeUserDropdown(): void  { setTimeout(() => { this.isUserDropdownOpen = false; }, 200); }
  logout(): void             { localStorage.clear(); this.router.navigate(['/login']); }
}