import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import {
  AdminService,
  AdminUser,
  AdminMessage,
  AdminSubscriber,
  AdminOrder
} from '../../core/services/admin.service';

@Component({
  selector: 'app-admin',
  imports: [TranslatePipe, DatePipe],
  templateUrl: './admin.html',
  styleUrl: './admin.scss'
})
export class AdminComponent implements OnInit {
  private adminService = inject(AdminService);

  activeTab = signal<'users' | 'messages' | 'subscribers' | 'orders'>('messages');

  users = signal<AdminUser[]>([]);
  messages = signal<AdminMessage[]>([]);
  subscribers = signal<AdminSubscriber[]>([]);
  orders = signal<AdminOrder[]>([]);
  loading = signal(true);

  ngOnInit() {
    this.loadAll();
  }

  loadAll() {
    this.loading.set(true);

    this.adminService.listUsers().subscribe({
      next: (res) => this.users.set(res.users),
      error: () => {}
    });

    this.adminService.listMessages().subscribe({
      next: (res) => this.messages.set(res.messages),
      error: () => {}
    });

    this.adminService.listSubscribers().subscribe({
      next: (res) => this.subscribers.set(res.subscribers),
      error: () => {}
    });

    this.adminService.listOrders().subscribe({
      next: (res) => this.orders.set(res.orders),
      error: () => {},
      complete: () => this.loading.set(false)
    });
  }

  setTab(tab: 'users' | 'messages' | 'subscribers' | 'orders') {
    this.activeTab.set(tab);
  }

  markRead(msg: AdminMessage) {
    this.adminService.markMessageRead(msg.id).subscribe({
      next: () => this.loadAll()
    });
  }

  deleteMessage(id: number) {
    if (!confirm('Ta bort meddelandet?')) return;
    this.adminService.deleteMessage(id).subscribe({
      next: () => this.loadAll()
    });
  }

  changeRole(user: AdminUser, role: string) {
    this.adminService.updateUserRole(user.id, role).subscribe({
      next: () => this.loadAll()
    });
  }
}
