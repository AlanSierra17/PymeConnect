import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../../../core/services/order.service';
import { InventoryService } from '../../../../core/services/inventory.service';

/**
 * Home overview component
 * Displays overview and quick access cards
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  userEmail: string = '';
  userName: string = 'Usuario';
  userRole: string = 'Administrador';

  quickAccessCards = [
    {
      path: '/dashboard/users',
      icon: '👥',
      title: 'Usuarios',
      description: 'Gestión de usuarios del sistema',
      color: '#667eea',
      count: 0,
      countLabel: 'usuarios activos'
    },
    {
      path: '/dashboard/clients',
      icon: '🤝',
      title: 'Clientes',
      description: 'Administrar clientes y contactos',
      color: '#f687b3',
      count: 4,
      countLabel: 'clientes registrados'
    },
    {
      path: '/dashboard/messages',
      icon: '💬',
      title: 'Mensajes',
      description: 'Bandeja de mensajes multicanal',
      color: '#4fd1c5',
      count: 4,
      countLabel: 'conversaciones activas'
    },
    {
      path: '/dashboard/calendar',
      icon: '📅',
      title: 'Calendario',
      description: 'Agenda de citas y recordatorios',
      color: '#fc8181',
      count: 5,
      countLabel: 'eventos próximos'
    },
    {
      path: '/dashboard/settings',
      icon: '⚙️',
      title: 'Configuración',
      description: 'Ajustes y preferencias del sistema',
      color: '#a78bfa',
      count: 2,
      countLabel: 'canales conectados'
    }
  ];

  statsCards = [
    { label: 'Total Clientes', value: '4', icon: '👥', trend: '+25%', color: '#667eea' },
    { label: 'Mensajes Hoy', value: '12', icon: '💬', trend: '+18%', color: '#4fd1c5' },
    { label: 'Eventos Próximos', value: '5', icon: '📅', trend: '+10%', color: '#fc8181' },
    { label: 'Canales Activos', value: '2', icon: '🔌', trend: '100%', color: '#48bb78' }
  ];

  constructor(
    private orderService: OrderService,
    private inventoryService: InventoryService
  ) { }

  ngOnInit(): void {
    this.loadUserInfo();
    this.loadStatistics();
  }

  /**
   * Loads user information from session
   */
  loadUserInfo(): void {
    const userSession = sessionStorage.getItem('user');
    if (userSession) {
      const user = JSON.parse(userSession);
      this.userEmail = user.email;
      this.userName = user.name || 'Alan Sierra';
      this.userRole = user.role || 'Administrador';
    }
  }

  /**
   * Loads statistics from local storage
   */
  loadStatistics(): void {
    // Clients from localStorage
    const savedProfile = localStorage.getItem('userProfile');
    if (savedProfile) {
      const profile = JSON.parse(savedProfile);
      this.quickAccessCards[1].count = 4; // Número de clientes de ejemplo
    }

    // Messages statistics
    this.statsCards[1].value = '12'; // Mensajes recibidos hoy
    this.quickAccessCards[2].count = 4; // Conversaciones activas

    // Calendar events
    this.statsCards[2].value = '5'; // Eventos próximos
    this.quickAccessCards[3].count = 5;

    // Connected channels
    this.statsCards[3].value = '2'; // WhatsApp y Email conectados
    this.quickAccessCards[4].count = 2;
  }

  /**
   * Gets greeting based on time of day
   */
  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 18) return 'Buenas tardes';
    return 'Buenas noches';
  }

  /**
   * Gets current date formatted
   */
  getCurrentDate(): string {
    return new Date().toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}
