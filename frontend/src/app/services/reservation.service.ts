// src/app/services/reservation.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface LoginRequest  { email: string; password: string; }
export interface LoginResponse {
  success: boolean; token?: string; message?: string; role?: string;
  username?: string; email?: string; userId?: number; fullname?: string;
}

export interface ReservationRequest {
  dateReservation:  string;
  heureReservation: string;
  transmissionId:   number;
  dureeHeures:      number;
  destination:      string;
  notes?:           string;
}

export interface ReservationResponse {
  id:                  number;
  reference:           string;
  dateReservation:     string;
  heureReservation:    string;
  transmissionId?:     number;
  transmissionNom?:    string;
  dureeHeures:         number;
  destination:         string;
  coutTotal:           number;
  tarifHoraire:        number;
  statut:              string;
  validationStatus?:   string;
  dateCreation:        string;
  clientId?:           number;
  clientNom?:          string;
  clientOrganisation?: string;
  notes?:              string;
}

export interface UserProfile {
  id: number; fullname: string; username: string; email: string;
  telephone: string; organisation: string; adresse: string;
  role: string; createdAt: string; enabled: boolean;
}

export interface Transmission { id: number; nomTrans: string; }

export interface PrixSng {
  id: number; transmissionId: number; transmissionNom: string;
  cout: number; duree: number;
}

// ✅ Map date → liste des transmissionIds occupés
export type OccupiedSlots = { [date: string]: number[] };

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private api = 'http://localhost:8082/api';

  constructor(private http: HttpClient) {}

  // ── Auth ──────────────────────────────────────────────
  login(c: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.api}/auth/login`, c);
  }
  register(d: any): Observable<any> {
    return this.http.post(`${this.api}/auth/register`, d);
  }
  getProfile(userId: number): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.api}/auth/profile/${userId}`);
  }
  updateProfile(userId: number, d: any): Observable<any> {
    return this.http.put(`${this.api}/auth/profile/${userId}`, d);
  }

  // ── Réservations ──────────────────────────────────────
  createReservation(userId: number, r: ReservationRequest): Observable<ReservationResponse> {
    return this.http.post<ReservationResponse>(`${this.api}/reservations/create/${userId}`, r);
  }
  getUserReservations(userId: number): Observable<ReservationResponse[]> {
    return this.http.get<ReservationResponse[]>(`${this.api}/reservations/user/${userId}`);
  }
  cancelReservation(reservationId: number, userId: number): Observable<any> {
    return this.http.delete(`${this.api}/reservations/${reservationId}/cancel/${userId}`);
  }
  countUserReservations(userId: number): Observable<any> {
    return this.http.get(`${this.api}/reservations/count/${userId}`);
  }

  // ✅ Calendrier dynamique
  getOccupiedSlots(from: string, to: string): Observable<OccupiedSlots> {
    const params = new HttpParams().set('from', from).set('to', to);
    return this.http.get<OccupiedSlots>(`${this.api}/reservations/occupied-slots`, { params });
  }

  getOccupiedOnDate(date: string): Observable<number[]> {
    const params = new HttpParams().set('date', date);
    return this.http.get<number[]>(`${this.api}/reservations/occupied-on-date`, { params });
  }

  checkAvailability(date: string, transmissionId: number): Observable<any> {
    const params = new HttpParams()
      .set('date', date)
      .set('transmissionId', transmissionId.toString());
    return this.http.get(`${this.api}/reservations/check-availability`, { params });
  }

  // ── Transmissions & Prix ──────────────────────────────
  getAllTransmissions(): Observable<Transmission[]> {
    return this.http.get<Transmission[]>(`${this.api}/transmission`);
  }
  getAllPrixSng(): Observable<PrixSng[]> {
    return this.http.get<PrixSng[]>(`${this.api}/prix-sng`);
  }
}