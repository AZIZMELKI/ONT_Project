// src/app/services/sng.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Sng {
  idSng: number;
  sng: string;
  marque: string;
  matricule: string;
  disponible: boolean;
  disponibiliteTexte: string;
  departementCode: string;
}

export interface SngRequest {
  sng: string;
  marque: string;
  matricule: string;
  disponible: boolean;
  departementCode: string;
}

export interface SngStats {
  total: number;
  disponibles: number;
  nonDisponibles: number;
}

@Injectable({ providedIn: 'root' })
export class SngService {
  private apiUrl = 'http://localhost:8082/api/sng';

  constructor(private http: HttpClient) {}

  getAllSng(): Observable<Sng[]> {
    return this.http.get<Sng[]>(this.apiUrl);
  }

  getStats(): Observable<SngStats> {
    return this.http.get<SngStats>(`${this.apiUrl}/stats`);
  }

  getSngDisponibles(): Observable<Sng[]> {
    return this.http.get<Sng[]>(`${this.apiUrl}/disponibles`);
  }

  getSngNonDisponibles(): Observable<Sng[]> {
    return this.http.get<Sng[]>(`${this.apiUrl}/non-disponibles`);
  }

  searchSng(keyword: string): Observable<Sng[]> {
    return this.http.get<Sng[]>(`${this.apiUrl}/search`, { params: { keyword } });
  }

  // ✅ Le backend retourne directement SngResponseDTO (pas de wrapper {sng: ...})
  createSng(data: SngRequest): Observable<Sng> {
    return this.http.post<Sng>(this.apiUrl, data);
  }

  updateSng(id: number, data: SngRequest): Observable<Sng> {
    return this.http.put<Sng>(`${this.apiUrl}/${id}`, data);
  }

  // updateDisponibilite retourne un wrapper {success, message, sng}
  // → on utilise map pour extraire le sng
  updateDisponibilite(id: number, disponible: boolean): Observable<Sng> {
    return this.http.patch<any>(
      `${this.apiUrl}/${id}/disponibilite`,
      {},
      { params: { disponible: String(disponible) } }
    );
  }

  deleteSng(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}