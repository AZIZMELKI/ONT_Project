// src/app/components/notification/notification.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, Notification } from '../../app/services/notification.service';  // ← CORRIGÉ
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="notification-container">
      <div *ngFor="let notif of notifications" 
           class="notification"
           [class.notification-success]="notif.type === 'success'"
           [class.notification-error]="notif.type === 'error'"
           [class.notification-warning]="notif.type === 'warning'"
           [class.notification-info]="notif.type === 'info'"
           (click)="removeNotification(notif.id)">
        <div class="notification-icon">
          <span *ngIf="notif.type === 'success'">✅</span>
          <span *ngIf="notif.type === 'error'">❌</span>
          <span *ngIf="notif.type === 'warning'">⚠️</span>
          <span *ngIf="notif.type === 'info'">ℹ️</span>
        </div>
        <div class="notification-content">
          <div class="notification-title">{{ notif.title }}</div>
          <div class="notification-message">{{ notif.message }}</div>
        </div>
        <button class="notification-close" (click)="removeNotification(notif.id); $event.stopPropagation()">✖</button>
      </div>
    </div>
  `,
  styles: [`
    .notification-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-width: 420px;
      pointer-events: none;
    }

    .notification {
      pointer-events: all;
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 16px 20px;
      border-radius: 12px;
      background: white;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
      cursor: pointer;
      animation: slideIn 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
      transition: all 0.3s ease;
      border-left: 4px solid;
    }

    .notification:hover {
      transform: translateX(-8px) scale(1.02);
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.25);
    }

    @keyframes slideIn {
      from {
        transform: translateX(120%) scale(0.8);
        opacity: 0;
      }
      to {
        transform: translateX(0) scale(1);
        opacity: 1;
      }
    }

    .notification-success {
      border-left-color: #10b981;
      background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
    }
    .notification-success .notification-title { color: #065f46; font-weight: 600; }
    .notification-success .notification-icon { font-size: 24px; }

    .notification-error {
      border-left-color: #ef4444;
      background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
    }
    .notification-error .notification-title { color: #991b1b; font-weight: 600; }
    .notification-error .notification-icon { font-size: 24px; }

    .notification-warning {
      border-left-color: #f59e0b;
      background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
    }
    .notification-warning .notification-title { color: #92400e; font-weight: 600; }
    .notification-warning .notification-icon { font-size: 24px; }

    .notification-info {
      border-left-color: #3b82f6;
      background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
    }
    .notification-info .notification-title { color: #1e40af; font-weight: 600; }
    .notification-info .notification-icon { font-size: 24px; }

    .notification-icon {
      flex-shrink: 0;
      font-size: 22px;
    }

    .notification-content {
      flex: 1;
      min-width: 0;
    }

    .notification-title {
      font-weight: 600;
      font-size: 15px;
      margin-bottom: 4px;
      line-height: 1.4;
    }

    .notification-message {
      font-size: 14px;
      color: #4b5563;
      line-height: 1.5;
      word-wrap: break-word;
    }

    .notification-close {
      flex-shrink: 0;
      background: none;
      border: none;
      cursor: pointer;
      color: #9ca3af;
      font-size: 16px;
      padding: 4px;
      opacity: 0.6;
      transition: all 0.2s;
      border-radius: 4px;
    }

    .notification-close:hover {
      opacity: 1;
      background: rgba(0, 0, 0, 0.05);
    }

    @media (max-width: 640px) {
      .notification-container {
        left: 10px;
        right: 10px;
        max-width: none;
      }
      
      .notification {
        padding: 14px 16px;
      }
      
      .notification-title {
        font-size: 14px;
      }
      
      .notification-message {
        font-size: 13px;
      }
    }
  `]
})
export class NotificationComponent implements OnInit, OnDestroy {
  notifications: Notification[] = [];
  private subscription: Subscription | null = null;

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.subscription = this.notificationService.getNotifications().subscribe(
      notifications => this.notifications = notifications
    );
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  removeNotification(id: number): void {
    this.notificationService.removeNotification(id);
  }
}
