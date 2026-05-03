import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TechAffectation {
  id:                   number;
  reservationId:        number;
  reservationReference: string;
  clientNom:            string;
  clientEmail:          string;
  dateReservation:      string;
  heureReservation:     string;
  transmissionNom:      string;
  destination:          string;
  coutTotal:            number;
  sng:                  string;
  serie:                string;
  statutConfLfh:        string;
  dateConfirmation?:    string;
}

export interface Mission {
  id?:             number;
  reservationId:   number;
  client:          string;
  transmission:    string;
  destination:     string;
  sng:             string;
  dateDeb:         string;
  heureDeb:        string;
  dateFin:         string;
  heureFin:        string;
  date:            string;
  distance:        number;
  description:     string;
  totDate:         string;
  cout:            number;
  etat?:           number;
  etatLabel?:      string;
  nbrTerm:         number;
  departementCode?: string;
  technicienNom?:  string;
  dateCreation?:   string;
}

@Injectable({ providedIn: 'root' })
export class TechnicienPortailService {

  private api     = 'http://localhost:8082/api';
  private lfhApi  = 'http://localhost:8082/api/lfh';

  constructor(private http: HttpClient) {}

  // Affectations du technicien (via LFH)
  getAffectations(technicienId: number): Observable<TechAffectation[]> {
    return this.http.get<TechAffectation[]>(
      `${this.lfhApi}/technicien/${technicienId}`
    );
  }

  // Missions du technicien
  getMissions(technicienId: number): Observable<Mission[]> {
    return this.http.get<Mission[]>(
      `${this.api}/missions/technicien/${technicienId}`
    );
  }

  // Créer une mission
  createMission(technicienId: number, mission: Mission): Observable<Mission> {
    return this.http.post<Mission>(
      `${this.api}/missions/technicien/${technicienId}`, mission
    );
  }

  // Mettre à jour
  updateMission(missionId: number, technicienId: number, mission: Mission): Observable<Mission> {
    return this.http.put<Mission>(
      `${this.api}/missions/${missionId}/technicien/${technicienId}`, mission
    );
  }

  // Terminer
  terminerMission(missionId: number, technicienId: number): Observable<Mission> {
    return this.http.put<Mission>(
      `${this.api}/missions/${missionId}/terminer/${technicienId}`, {}
    );
  }
}