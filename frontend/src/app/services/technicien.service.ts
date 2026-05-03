import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface Technicien {
  id:              number;
  email:           string;
  nom:             string;
  departementCode: string;
  enabled:         boolean;
  createdAt:       string;
}

export interface TechnicienRequest {
  email:           string;
  password?:       string;
  nom:             string;
  departementCode: string;
}

@Injectable({ providedIn: 'root' })
export class TechnicienService {

  private api = 'http://localhost:8082/api/technicien';

  constructor(private http: HttpClient) {}

  private handleError(error: HttpErrorResponse) {
    let msg = 'Une erreur est survenue';
    if (error.error?.error)        msg = error.error.error;
    else if (error.error?.message) msg = error.error.message;
    else if (typeof error.error === 'string') msg = error.error;
    return throwError(() => ({ message: msg, status: error.status }));
  }

  getAll(): Observable<Technicien[]> {
    return this.http.get<Technicien[]>(this.api).pipe(catchError(this.handleError));
  }

  getById(id: number): Observable<Technicien> {
    return this.http.get<Technicien>(`${this.api}/${id}`).pipe(catchError(this.handleError));
  }

  create(req: TechnicienRequest): Observable<any> {
    return this.http.post(this.api, req).pipe(catchError(this.handleError));
  }

  update(id: number, req: TechnicienRequest): Observable<any> {
    return this.http.put(`${this.api}/${id}`, req).pipe(catchError(this.handleError));
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.api}/${id}`).pipe(catchError(this.handleError));
  }

  toggleStatus(id: number, enabled: boolean): Observable<any> {
    return this.http.patch(`${this.api}/${id}/status?enabled=${enabled}`, {})
      .pipe(catchError(this.handleError));
  }
}