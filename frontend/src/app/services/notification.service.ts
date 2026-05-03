// src/app/services/notification.service.ts
import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Notification {
  id: number;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notifications: BehaviorSubject<Notification[]> = new BehaviorSubject<Notification[]>([]);
  private idCounter = 0;

  constructor(private ngZone: NgZone) {}

  getNotifications(): Observable<Notification[]> {
    return this.notifications.asObservable();
  }

  success(title: string, message: string, duration: number = 3000): void {
    this.addNotification({ id: this.idCounter++, type: 'success', title, message, duration });
  }

  error(title: string, message: string, duration: number = 5000): void {
    this.addNotification({ id: this.idCounter++, type: 'error', title, message, duration });
  }

  warning(title: string, message: string, duration: number = 4000): void {
    this.addNotification({ id: this.idCounter++, type: 'warning', title, message, duration });
  }

  info(title: string, message: string, duration: number = 3000): void {
    this.addNotification({ id: this.idCounter++, type: 'info', title, message, duration });
  }

  private addNotification(notification: Notification): void {
    // Exécuter dans une zone séparée pour éviter l'erreur ExpressionChangedAfterItHasBeenChecked
    this.ngZone.runOutsideAngular(() => {
      setTimeout(() => {
        this.ngZone.run(() => {
          const current = this.notifications.getValue();
          this.notifications.next([...current, notification]);
        });
      });
    });

    if (notification.duration && notification.duration > 0) {
      setTimeout(() => {
        this.ngZone.run(() => {
          this.removeNotification(notification.id);
        });
      }, notification.duration);
    }
  }

  removeNotification(id: number): void {
    const current = this.notifications.getValue();
    this.notifications.next(current.filter(n => n.id !== id));
  }

  clearAll(): void {
    this.notifications.next([]);
  }
}