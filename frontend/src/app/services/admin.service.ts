// src/app/services/admin.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

// ── Interfaces existantes ──────────────────────────────

export interface User {
  id:           number;
  fullname:     string;
  username:     string;
  email:        string;
  telephone:    string;
  organisation: string;
  adresse:      string;
  role:         string;
  createdAt:    string;
  enabled:      boolean;
}

export interface Reservation {
  id:                number;
  reference:         string;
  dateReservation:   string;
  heureReservation:  string;
  transmissionId?:   number;
  transmissionNom?:  string;
  dureeHeures:       number;
  destination:       string;
  coutTotal:         number;
  tarifHoraire:      number;
  statut:            string;
  validationStatus?: string;
  dateCreation:      string;
  clientId:          number;
  clientNom:         string;
  clientOrganisation: string;
  notes?:            string;
}

export interface UserRequest {
  fullname:     string;
  username:     string;
  email:        string;
  password?:    string;
  telephone:    string;
  organisation: string;
  adresse:      string;
  role:         string;
}

export interface DashboardStats {
  totalUsers:            number;
  totalReservations:     number;
  pendingReservations:   number;
  validatedReservations: number;
  refusedReservations:   number;
  cancelledReservations: number;
  totalRevenue:          number;
  monthlyRevenue:        { month: string; amount: number }[];
}

// ── Nouvelles interfaces LFH ──────────────────────────

export interface ConfLfh {
  id:                   number;
  reservationId:        number;
  reservationReference: string;
  clientNom:            string;
  clientEmail:          string;
  clientOrganisation:   string;
  dateReservation:      string;
  heureReservation:     string;
  transmissionNom:      string;
  destination:          string;
  coutTotal:            number;
  statut:               string;
  validationStatus:     string;
  sng:                  string;
  serie:                string;
  technicienId?:        number;
  technicienNom?:       string;
  statutConfLfh:        string;
  dateConfirmation?:    string;
  dateCreation:         string;
}

export interface TechnicienItem {
  id:              number;
  nom:             string;
  email:           string;
  departementCode: string;
}

export interface ConfLfhRequest {
  sng:          string;
  serie:        string;
  technicienId: number;
}

// ── Service ───────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class AdminService {

  private apiUrl = 'http://localhost:8082/api/admin';
  private lfhUrl = 'http://localhost:8082/api/lfh';

  constructor(private http: HttpClient) {}

  // ── Error handler ─────────────────────────────────────

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Une erreur est survenue';

    console.error('Erreur HTTP complète:', error);

    if (error.error instanceof ErrorEvent) {
      errorMessage = error.error.message;
    } else {
      if (error.error && typeof error.error === 'object') {
        if (error.error.error)        errorMessage = error.error.error;
        else if (error.error.message) errorMessage = error.error.message;
        else if (error.error.errors && Array.isArray(error.error.errors))
          errorMessage = error.error.errors.join(', ');
      } else if (typeof error.error === 'string') {
        errorMessage = error.error;
      } else {
        errorMessage = `Erreur ${error.status}: ${error.statusText}`;
      }
    }

    return throwError(() => ({ message: errorMessage, status: error.status }));
  }

  // ── Dashboard ─────────────────────────────────────────

  getStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/stats`).pipe(
      catchError(this.handleError)
    );
  }

  // ── Utilisateurs ──────────────────────────────────────

  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`).pipe(
      catchError(this.handleError)
    );
  }

  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  createUser(userData: UserRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/users`, userData).pipe(
      catchError(this.handleError)
    );
  }

  updateUser(id: number, userData: UserRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/${id}`, userData).pipe(
      catchError(this.handleError)
    );
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/users/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  toggleUserStatus(id: number, enabled: boolean): Observable<any> {
    return this.http.patch(
      `${this.apiUrl}/users/${id}/status?enabled=${enabled}`, {}
    ).pipe(catchError(this.handleError));
  }

  changeUserRole(id: number, role: string): Observable<any> {
    return this.http.patch(
      `${this.apiUrl}/users/${id}/role?role=${role}`, {}
    ).pipe(catchError(this.handleError));
  }

  // ── Réservations ──────────────────────────────────────

  getAllReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/reservations`).pipe(
      catchError(this.handleError)
    );
  }

  getReservationById(id: number): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.apiUrl}/reservations/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  updateReservationStatus(id: number, statut: string): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/reservations/${id}/status?statut=${statut}`, {}
    ).pipe(catchError(this.handleError));
  }

  deleteReservation(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/reservations/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  // ── LFH ───────────────────────────────────────────────

  getAllConfLfh(): Observable<ConfLfh[]> {
    return this.http.get<ConfLfh[]>(`${this.lfhUrl}`).pipe(
      catchError(this.handleError)
    );
  }

  getConfLfhEnAttente(): Observable<ConfLfh[]> {
    return this.http.get<ConfLfh[]>(`${this.lfhUrl}/en-attente`).pipe(
      catchError(this.handleError)
    );
  }

  updateConfLfhDetails(id: number, req: ConfLfhRequest): Observable<ConfLfh> {
    return this.http.put<ConfLfh>(`${this.lfhUrl}/${id}/details`, req).pipe(
      catchError(this.handleError)
    );
  }

  confirmerLfh(id: number): Observable<ConfLfh> {
    return this.http.put<ConfLfh>(`${this.lfhUrl}/${id}/confirmer`, {}).pipe(
      catchError(this.handleError)
    );
  }

  refuserLfh(id: number): Observable<ConfLfh> {
    return this.http.put<ConfLfh>(`${this.lfhUrl}/${id}/refuser`, {}).pipe(
      catchError(this.handleError)
    );
  }

  getTechniciens(): Observable<TechnicienItem[]> {
    return this.http.get<TechnicienItem[]>(`${this.lfhUrl}/techniciens`).pipe(
      catchError(this.handleError)
    );
  }
}