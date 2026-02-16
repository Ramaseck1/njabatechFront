import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ModalConfig {
  title: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  showCancel?: boolean;
  showConfirmButtons?: boolean;
  confirmText?: string;
  cancelText?: string;
}

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-overlay" *ngIf="isVisible" (click)="onOverlayClick($event)">
      <div class="modal-container" [ngClass]="config?.type">
        <div class="modal-header">
          <h3 class="modal-title">{{ config?.title }}</h3>
          <button class="modal-close" (click)="close()">×</button>
        </div>
        
        <div class="modal-body">
          <div class="modal-icon" [ngClass]="getIconClass()">
            {{ getIcon() }}
          </div>
          <p class="modal-message">{{ config?.message }}</p>
        </div>
        
        <div class="modal-footer">
          <button 
            *ngIf="config?.showConfirmButtons" 
            class="modal-btn modal-btn-cancel" 
            (click)="cancel()"
          >
            {{ config?.cancelText || 'Annuler' }}
          </button>
          <button 
            class="modal-btn modal-btn-confirm" 
            [ngClass]="config?.type"
            (click)="confirm()"
          >
            {{ config?.confirmText || 'OK' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./modal.scss']
})
export class ModalComponent {
  @Input() isVisible = false;
  @Input() config?: ModalConfig;
  @Output() onConfirm = new EventEmitter<void>();
  @Output() onCancel = new EventEmitter<void>();
  @Output() onClose = new EventEmitter<void>();

  getIcon(): string {
    switch (this.config?.type) {
      case 'success': return '✓';
      case 'error': return '✕';
      case 'warning': return '⚠';
      case 'info': return 'ℹ';
      default: return 'ℹ';
    }
  }

  getIconClass(): string {
    return `modal-icon-${this.config?.type || 'info'}`;
  }

  confirm(): void {
    this.onConfirm.emit();
    this.close();
  }

  cancel(): void {
    this.onCancel.emit();
    this.close();
  }

  close(): void {
    this.onClose.emit();
  }

  onOverlayClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }
} 