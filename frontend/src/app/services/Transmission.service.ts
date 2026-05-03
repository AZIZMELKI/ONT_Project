// src/app/services/transmission.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Transmission {
  id: number;
  nomTrans: string;
}

export interface TransmissionRequest {
  nomTrans: string;
}

export interface PrixSng {
  id: number;
  transmissionId: number;
  transmissionNom: string;
  cout: number;
  duree: number;
}

export interface PrixSngRequest {
  transmissionId: number;
  cout: number;
  duree: number;
}

@Injectable({ providedIn: 'root' })
export class TransmissionService {
  private baseUrl     = 'http://localhost:8082/api/transmission';
  private prixBaseUrl = 'http://localhost:8082/api/prix-sng';

  constructor(private http: HttpClient) {}

  // ── Transmission ──────────────────────────────────────
  getAllTransmissions(): Observable<Transmission[]> {
    return this.http.get<Transmission[]>(this.baseUrl);
  }

  createTransmission(data: TransmissionRequest): Observable<Transmission> {
    return this.http.post<Transmission>(this.baseUrl, data);
  }

  updateTransmission(id: number, data: TransmissionRequest): Observable<Transmission> {
    return this.http.put<Transmission>(`${this.baseUrl}/${id}`, data);
  }

  deleteTransmission(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  // ── PrixSng ───────────────────────────────────────────
  getAllPrix(): Observable<PrixSng[]> {
    return this.http.get<PrixSng[]>(this.prixBaseUrl);
  }

  getPrixByTransmission(transmissionId: number): Observable<PrixSng[]> {
    return this.http.get<PrixSng[]>(`${this.prixBaseUrl}/by-transmission/${transmissionId}`);
  }

  createPrix(data: PrixSngRequest): Observable<PrixSng> {
    return this.http.post<PrixSng>(this.prixBaseUrl, data);
  }

  updatePrix(id: number, data: PrixSngRequest): Observable<PrixSng> {
    return this.http.put<PrixSng>(`${this.prixBaseUrl}/${id}`, data);
  }

  deletePrix(id: number): Observable<any> {
    return this.http.delete(`${this.prixBaseUrl}/${id}`);
  }
}