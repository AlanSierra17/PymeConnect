import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Tipos de eventos
type EventType = 'Cita' | 'Recordatorio' | 'Tarea' | 'Reunión';

// Prioridad del evento
type EventPriority = 'Alta' | 'Media' | 'Baja';

// Estado del evento
type EventStatus = 'Pendiente' | 'En Progreso' | 'Completado' | 'Cancelado';

// Vistas disponibles
type CalendarView = 'day' | 'week' | 'month';

interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  type: EventType;
  priority: EventPriority;
  status: EventStatus;
  startDate: Date;
  endDate: Date;
  startTime: string;
  endTime: string;
  clientId?: string;
  clientName?: string;
  messageId?: string;
  location?: string;
  reminderMinutes: number;
  notified: boolean;
  color: string;
  allDay: boolean;
}

interface EventForm {
  title: string;
  description: string;
  type: EventType;
  priority: EventPriority;
  status: EventStatus;
  date: string;
  startTime: string;
  endTime: string;
  clientId: string;
  clientName: string;
  location: string;
  reminderMinutes: number;
  allDay: boolean;
}

interface Client {
  id: string;
  name: string;
}

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.css']
})
export class CalendarComponent implements OnInit {
  // Vista actual
  currentView: CalendarView = 'week';
  currentDate: Date = new Date();
  
  // Eventos
  events: CalendarEvent[] = [];
  filteredEvents: CalendarEvent[] = [];
  selectedEvent: CalendarEvent | null = null;
  
  // Modal
  showModal: boolean = false;
  isEditMode: boolean = false;
  
  // Formulario
  eventForm: EventForm = this.getEmptyForm();
  
  // Filtros
  filterType: string = 'all';
  filterStatus: string = 'all';
  searchTerm: string = '';
  
  // Clientes disponibles (simulado)
  availableClients: Client[] = [];
  
  // Tipos y opciones
  eventTypes: EventType[] = ['Cita', 'Recordatorio', 'Tarea', 'Reunión'];
  priorities: EventPriority[] = ['Alta', 'Media', 'Baja'];
  statuses: EventStatus[] = ['Pendiente', 'En Progreso', 'Completado', 'Cancelado'];
  reminderOptions = [
    { label: 'Sin recordatorio', value: 0 },
    { label: '5 minutos antes', value: 5 },
    { label: '15 minutos antes', value: 15 },
    { label: '30 minutos antes', value: 30 },
    { label: '1 hora antes', value: 60 },
    { label: '1 día antes', value: 1440 }
  ];
  
  // Estadísticas
  stats = {
    todayEvents: 0,
    upcomingEvents: 0,
    pendingTasks: 0,
    completedToday: 0
  };
  
  // Vista de calendario
  weekDays: Date[] = [];
  dayHours: string[] = [];
  monthDays: Date[] = [];

  ngOnInit(): void {
    this.loadClients();
    this.loadEvents();
    this.generateWeekDays();
    this.generateDayHours();
    this.generateMonthDays();
    this.applyFilters();
    this.calculateStats();
    this.checkReminders();
    
    // Verificar recordatorios cada minuto
    setInterval(() => this.checkReminders(), 60000);
  }

  loadClients(): void {
    // Datos de ejemplo - En producción vendría de un servicio
    this.availableClients = [
      { id: '1', name: 'María Rodríguez' },
      { id: '2', name: 'Carlos Mendoza' },
      { id: '3', name: 'Ana Gómez' },
      { id: '4', name: 'Distribuidora El Sol' }
    ];
  }

  loadEvents(): void {
    // Datos de ejemplo
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    this.events = [
      {
        id: '1',
        title: 'Reunión con María Rodríguez',
        description: 'Revisar propuesta de servicios y cotización',
        type: 'Reunión',
        priority: 'Alta',
        status: 'Pendiente',
        startDate: today,
        endDate: today,
        startTime: '10:00',
        endTime: '11:00',
        clientId: '1',
        clientName: 'María Rodríguez',
        location: 'Oficina principal',
        reminderMinutes: 30,
        notified: false,
        color: '#3b82f6',
        allDay: false
      },
      {
        id: '2',
        title: 'Llamada de seguimiento - Carlos',
        description: 'Seguimiento a cotización enviada',
        type: 'Cita',
        priority: 'Media',
        status: 'Pendiente',
        startDate: today,
        endDate: today,
        startTime: '14:00',
        endTime: '14:30',
        clientId: '2',
        clientName: 'Carlos Mendoza',
        location: 'Videollamada',
        reminderMinutes: 15,
        notified: false,
        color: '#10b981',
        allDay: false
      },
      {
        id: '3',
        title: 'Enviar propuesta a Distribuidora',
        description: 'Preparar y enviar propuesta comercial',
        type: 'Tarea',
        priority: 'Alta',
        status: 'En Progreso',
        startDate: today,
        endDate: today,
        startTime: '16:00',
        endTime: '17:00',
        clientId: '4',
        clientName: 'Distribuidora El Sol',
        location: '',
        reminderMinutes: 60,
        notified: false,
        color: '#f59e0b',
        allDay: false
      },
      {
        id: '4',
        title: 'Recordar: Renovación contrato Ana Gómez',
        description: 'Contactar para renovación de contrato anual',
        type: 'Recordatorio',
        priority: 'Media',
        status: 'Pendiente',
        startDate: tomorrow,
        endDate: tomorrow,
        startTime: '09:00',
        endTime: '09:15',
        clientId: '3',
        clientName: 'Ana Gómez',
        location: '',
        reminderMinutes: 1440,
        notified: false,
        color: '#8b5cf6',
        allDay: false
      },
      {
        id: '5',
        title: 'Conferencia de ventas',
        description: 'Presentación de estrategias Q1 2025',
        type: 'Reunión',
        priority: 'Alta',
        status: 'Pendiente',
        startDate: tomorrow,
        endDate: tomorrow,
        startTime: '15:00',
        endTime: '17:00',
        location: 'Sala de conferencias',
        reminderMinutes: 60,
        notified: false,
        color: '#ef4444',
        allDay: false
      }
    ];
  }

  generateWeekDays(): void {
    this.weekDays = [];
    const start = this.getStartOfWeek(this.currentDate);
    
    for (let i = 0; i < 7; i++) {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      this.weekDays.push(day);
    }
  }

  generateDayHours(): void {
    this.dayHours = [];
    for (let hour = 0; hour < 24; hour++) {
      this.dayHours.push(`${hour.toString().padStart(2, '0')}:00`);
    }
  }

  generateMonthDays(): void {
    this.monthDays = [];
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    
    // Primer día del mes
    const firstDay = new Date(year, month, 1);
    // Último día del mes
    const lastDay = new Date(year, month + 1, 0);
    
    // Días del mes anterior para completar la primera semana
    const startDay = firstDay.getDay();
    for (let i = startDay - 1; i >= 0; i--) {
      const day = new Date(firstDay);
      day.setDate(day.getDate() - (i + 1));
      this.monthDays.push(day);
    }
    
    // Días del mes actual
    for (let i = 1; i <= lastDay.getDate(); i++) {
      this.monthDays.push(new Date(year, month, i));
    }
    
    // Días del mes siguiente para completar la última semana
    const remainingDays = 42 - this.monthDays.length; // 6 semanas x 7 días
    for (let i = 1; i <= remainingDays; i++) {
      const day = new Date(lastDay);
      day.setDate(day.getDate() + i);
      this.monthDays.push(day);
    }
  }

  getStartOfWeek(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  }

  applyFilters(): void {
    this.filteredEvents = this.events.filter(event => {
      const matchesSearch = !this.searchTerm ||
        event.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        event.description.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (event.clientName && event.clientName.toLowerCase().includes(this.searchTerm.toLowerCase()));
      
      const matchesType = this.filterType === 'all' || event.type === this.filterType;
      const matchesStatus = this.filterStatus === 'all' || event.status === this.filterStatus;
      
      return matchesSearch && matchesType && matchesStatus;
    });
  }

  calculateStats(): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    this.stats.todayEvents = this.events.filter(e => 
      this.isSameDay(e.startDate, today)
    ).length;
    
    this.stats.upcomingEvents = this.events.filter(e => 
      e.startDate > today && e.status === 'Pendiente'
    ).length;
    
    this.stats.pendingTasks = this.events.filter(e => 
      e.type === 'Tarea' && e.status === 'Pendiente'
    ).length;
    
    this.stats.completedToday = this.events.filter(e => 
      e.status === 'Completado' && this.isSameDay(e.endDate, today)
    ).length;
  }

  checkReminders(): void {
    const now = new Date();
    
    this.events.forEach(event => {
      if (event.notified || event.reminderMinutes === 0) return;
      
      const eventDateTime = new Date(event.startDate);
      const [hours, minutes] = event.startTime.split(':');
      eventDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      
      const reminderTime = new Date(eventDateTime.getTime() - event.reminderMinutes * 60000);
      
      if (now >= reminderTime && now < eventDateTime) {
        this.showNotification(event);
        event.notified = true;
      }
    });
  }

  showNotification(event: CalendarEvent): void {
    // Notificación del navegador
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`Recordatorio: ${event.title}`, {
        body: `${event.description}\nInicia: ${event.startTime}`,
        icon: '/assets/logo.png'
      });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          this.showNotification(event);
        }
      });
    }
    
    // También mostrar alerta en la aplicación
    alert(`⏰ Recordatorio: ${event.title}\n${event.description}\nInicia: ${event.startTime}`);
  }

  changeView(view: CalendarView): void {
    this.currentView = view;
    if (view === 'week') this.generateWeekDays();
    if (view === 'month') this.generateMonthDays();
  }

  previousPeriod(): void {
    if (this.currentView === 'day') {
      this.currentDate.setDate(this.currentDate.getDate() - 1);
    } else if (this.currentView === 'week') {
      this.currentDate.setDate(this.currentDate.getDate() - 7);
      this.generateWeekDays();
    } else if (this.currentView === 'month') {
      this.currentDate.setMonth(this.currentDate.getMonth() - 1);
      this.generateMonthDays();
    }
    this.currentDate = new Date(this.currentDate);
  }

  nextPeriod(): void {
    if (this.currentView === 'day') {
      this.currentDate.setDate(this.currentDate.getDate() + 1);
    } else if (this.currentView === 'week') {
      this.currentDate.setDate(this.currentDate.getDate() + 7);
      this.generateWeekDays();
    } else if (this.currentView === 'month') {
      this.currentDate.setMonth(this.currentDate.getMonth() + 1);
      this.generateMonthDays();
    }
    this.currentDate = new Date(this.currentDate);
  }

  today(): void {
    this.currentDate = new Date();
    if (this.currentView === 'week') this.generateWeekDays();
    if (this.currentView === 'month') this.generateMonthDays();
  }

  getEventsForDay(day: Date): CalendarEvent[] {
    return this.filteredEvents.filter(event => 
      this.isSameDay(event.startDate, day)
    );
  }

  getEventsForHour(day: Date, hour: string): CalendarEvent[] {
    return this.filteredEvents.filter(event => {
      if (!this.isSameDay(event.startDate, day)) return false;
      const eventHour = event.startTime.split(':')[0].padStart(2, '0');
      return hour.startsWith(eventHour);
    });
  }

  isSameDay(date1: Date, date2: Date): boolean {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  }

  isToday(date: Date): boolean {
    return this.isSameDay(date, new Date());
  }

  isCurrentMonth(date: Date): boolean {
    return date.getMonth() === this.currentDate.getMonth();
  }

  openCreateModal(): void {
    this.isEditMode = false;
    this.selectedEvent = null;
    this.eventForm = this.getEmptyForm();
    this.showModal = true;
  }

  openEditModal(event: CalendarEvent): void {
    this.isEditMode = true;
    this.selectedEvent = event;
    this.eventForm = {
      title: event.title,
      description: event.description,
      type: event.type,
      priority: event.priority,
      status: event.status,
      date: this.formatDateForInput(event.startDate),
      startTime: event.startTime,
      endTime: event.endTime,
      clientId: event.clientId || '',
      clientName: event.clientName || '',
      location: event.location || '',
      reminderMinutes: event.reminderMinutes,
      allDay: event.allDay
    };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedEvent = null;
    this.eventForm = this.getEmptyForm();
  }

  saveEvent(): void {
    if (!this.isFormValid()) {
      alert('Por favor completa todos los campos obligatorios');
      return;
    }

    const eventDate = new Date(this.eventForm.date);
    const client = this.availableClients.find(c => c.id === this.eventForm.clientId);
    
    if (this.isEditMode && this.selectedEvent) {
      // Actualizar evento existente
      const index = this.events.findIndex(e => e.id === this.selectedEvent!.id);
      if (index !== -1) {
        this.events[index] = {
          ...this.events[index],
          title: this.eventForm.title,
          description: this.eventForm.description,
          type: this.eventForm.type,
          priority: this.eventForm.priority,
          status: this.eventForm.status,
          startDate: eventDate,
          endDate: eventDate,
          startTime: this.eventForm.startTime,
          endTime: this.eventForm.endTime,
          clientId: this.eventForm.clientId || undefined,
          clientName: client?.name,
          location: this.eventForm.location,
          reminderMinutes: this.eventForm.reminderMinutes,
          allDay: this.eventForm.allDay,
          notified: false,
          color: this.getColorByType(this.eventForm.type)
        };
      }
      alert('Evento actualizado exitosamente');
    } else {
      // Crear nuevo evento
      const newEvent: CalendarEvent = {
        id: Date.now().toString(),
        title: this.eventForm.title,
        description: this.eventForm.description,
        type: this.eventForm.type,
        priority: this.eventForm.priority,
        status: this.eventForm.status,
        startDate: eventDate,
        endDate: eventDate,
        startTime: this.eventForm.startTime,
        endTime: this.eventForm.endTime,
        clientId: this.eventForm.clientId || undefined,
        clientName: client?.name,
        location: this.eventForm.location,
        reminderMinutes: this.eventForm.reminderMinutes,
        notified: false,
        color: this.getColorByType(this.eventForm.type),
        allDay: this.eventForm.allDay
      };
      this.events.push(newEvent);
      alert('Evento creado exitosamente');
    }

    this.applyFilters();
    this.calculateStats();
    this.closeModal();
  }

  deleteEvent(event: CalendarEvent): void {
    if (confirm(`¿Estás seguro de que deseas eliminar "${event.title}"?`)) {
      this.events = this.events.filter(e => e.id !== event.id);
      this.applyFilters();
      this.calculateStats();
      alert('Evento eliminado exitosamente');
    }
  }

  getEmptyForm(): EventForm {
    const now = new Date();
    return {
      title: '',
      description: '',
      type: 'Cita',
      priority: 'Media',
      status: 'Pendiente',
      date: this.formatDateForInput(now),
      startTime: '09:00',
      endTime: '10:00',
      clientId: '',
      clientName: '',
      location: '',
      reminderMinutes: 15,
      allDay: false
    };
  }

  isFormValid(): boolean {
    return !!(
      this.eventForm.title.trim() &&
      this.eventForm.date &&
      this.eventForm.startTime &&
      this.eventForm.endTime
    );
  }

  getColorByType(type: EventType): string {
    const colors = {
      'Cita': '#10b981',
      'Recordatorio': '#8b5cf6',
      'Tarea': '#f59e0b',
      'Reunión': '#3b82f6'
    };
    return colors[type] || '#6b7280';
  }

  getEventTypeClass(type: EventType): string {
    return `event-type-${type.toLowerCase()}`;
  }

  getPriorityClass(priority: EventPriority): string {
    const classes = {
      'Alta': 'priority-high',
      'Media': 'priority-medium',
      'Baja': 'priority-low'
    };
    return classes[priority];
  }

  getStatusClass(status: EventStatus): string {
    const classes = {
      'Pendiente': 'status-pending',
      'En Progreso': 'status-progress',
      'Completado': 'status-completed',
      'Cancelado': 'status-cancelled'
    };
    return classes[status];
  }

  formatDateForInput(date: Date): string {
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-CO', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  formatShortDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-CO', {
      month: 'short',
      day: 'numeric'
    });
  }

  getDayName(date: Date): string {
    return new Date(date).toLocaleDateString('es-CO', { weekday: 'short' });
  }

  getDayNumber(date: Date): number {
    return new Date(date).getDate();
  }

  getMonthYear(): string {
    return this.currentDate.toLocaleDateString('es-CO', {
      month: 'long',
      year: 'numeric'
    });
  }
}
