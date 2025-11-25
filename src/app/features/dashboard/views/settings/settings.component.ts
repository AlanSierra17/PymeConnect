import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Tipos de canales
type ChannelType = 'whatsapp' | 'email' | 'instagram' | 'facebook';

interface Channel {
  id: ChannelType;
  name: string;
  icon: string;
  color: string;
  connected: boolean;
  account?: string;
  connectedAt?: Date;
  messagesCount?: number;
}

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  companyName: string;
  companyAddress: string;
  companyPhone: string;
  companyEmail: string;
  logo?: string;
  timezone: string;
}

interface NotificationSettings {
  emailNotifications: boolean;
  smsNotifications: boolean;
  pushNotifications: boolean;
  notifyNewMessages: boolean;
  notifyNewClients: boolean;
  notifyReminders: boolean;
  notifySystemUpdates: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
}

interface AutomationSettings {
  autoResponseEnabled: boolean;
  autoResponseMessage: string;
  autoResponseDelay: number;
  aiSuggestionsEnabled: boolean;
  autoAssignEnabled: boolean;
  workingHoursEnabled: boolean;
  workingHoursStart: string;
  workingHoursEnd: string;
  workingDays: string[];
}

interface SecuritySettings {
  twoFactorEnabled: boolean;
  sessionTimeout: number;
  passwordChangeRequired: boolean;
  loginNotifications: boolean;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})
export class SettingsComponent implements OnInit {
  // Sección activa
  activeSection: string = 'channels';
  
  // Canales
  channels: Channel[] = [];
  
  // Formularios de configuración
  userProfile: UserProfile = {
    name: 'Alan Sierra',
    email: 'alan.sierra@pymeconnect.com',
    phone: '+57 300 123 4567',
    companyName: 'PymeConnect SAS',
    companyAddress: 'Calle 123 #45-67, Bogotá',
    companyPhone: '+57 (1) 234 5678',
    companyEmail: 'info@pymeconnect.com',
    timezone: 'America/Bogota'
  };
  
  notificationSettings: NotificationSettings = {
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    notifyNewMessages: true,
    notifyNewClients: true,
    notifyReminders: true,
    notifySystemUpdates: false,
    quietHoursEnabled: false,
    quietHoursStart: '22:00',
    quietHoursEnd: '08:00'
  };
  
  automationSettings: AutomationSettings = {
    autoResponseEnabled: false,
    autoResponseMessage: '¡Hola! Gracias por tu mensaje. Te responderemos pronto.',
    autoResponseDelay: 5,
    aiSuggestionsEnabled: true,
    autoAssignEnabled: false,
    workingHoursEnabled: true,
    workingHoursStart: '08:00',
    workingHoursEnd: '18:00',
    workingDays: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']
  };
  
  securitySettings: SecuritySettings = {
    twoFactorEnabled: false,
    sessionTimeout: 30,
    passwordChangeRequired: false,
    loginNotifications: true
  };
  
  // Opciones
  timezones = [
    'America/Bogota',
    'America/Mexico_City',
    'America/New_York',
    'America/Los_Angeles',
    'Europe/Madrid'
  ];
  
  weekDays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  
  sessionTimeouts = [
    { label: '15 minutos', value: 15 },
    { label: '30 minutos', value: 30 },
    { label: '1 hora', value: 60 },
    { label: '2 horas', value: 120 },
    { label: 'No expirar', value: 0 }
  ];
  
  // Modal de conexión
  showConnectionModal: boolean = false;
  selectedChannel: Channel | null = null;
  connectionForm = {
    accountId: '',
    apiKey: '',
    apiSecret: ''
  };
  
  // Estado de guardado
  savingChanges: boolean = false;

  ngOnInit(): void {
    this.loadChannels();
    this.loadSettings();
  }

  loadChannels(): void {
    this.channels = [
      {
        id: 'whatsapp',
        name: 'WhatsApp Business',
        icon: '💬',
        color: '#25D366',
        connected: true,
        account: '+57 300 123 4567',
        connectedAt: new Date('2024-11-01'),
        messagesCount: 245
      },
      {
        id: 'email',
        name: 'Correo Electrónico',
        icon: '📧',
        color: '#EA4335',
        connected: true,
        account: 'soporte@pymeconnect.com',
        connectedAt: new Date('2024-10-15'),
        messagesCount: 128
      },
      {
        id: 'instagram',
        name: 'Instagram',
        icon: '📷',
        color: '#E4405F',
        connected: false
      },
      {
        id: 'facebook',
        name: 'Facebook Messenger',
        icon: '👥',
        color: '#1877F2',
        connected: false
      }
    ];
  }

  loadSettings(): void {
    // Cargar configuraciones desde localStorage o API
    const savedProfile = localStorage.getItem('userProfile');
    if (savedProfile) {
      this.userProfile = JSON.parse(savedProfile);
    }
    
    const savedNotifications = localStorage.getItem('notificationSettings');
    if (savedNotifications) {
      this.notificationSettings = JSON.parse(savedNotifications);
    }
    
    const savedAutomation = localStorage.getItem('automationSettings');
    if (savedAutomation) {
      this.automationSettings = JSON.parse(savedAutomation);
    }
    
    const savedSecurity = localStorage.getItem('securitySettings');
    if (savedSecurity) {
      this.securitySettings = JSON.parse(savedSecurity);
    }
  }

  changeSection(section: string): void {
    this.activeSection = section;
  }

  openConnectionModal(channel: Channel): void {
    this.selectedChannel = channel;
    this.connectionForm = {
      accountId: '',
      apiKey: '',
      apiSecret: ''
    };
    this.showConnectionModal = true;
  }

  closeConnectionModal(): void {
    this.showConnectionModal = false;
    this.selectedChannel = null;
  }

  connectChannel(): void {
    if (!this.selectedChannel) return;
    
    // Simular conexión - En producción, esto haría una llamada a la API
    this.selectedChannel.connected = true;
    this.selectedChannel.account = this.connectionForm.accountId;
    this.selectedChannel.connectedAt = new Date();
    this.selectedChannel.messagesCount = 0;
    
    alert(`Canal ${this.selectedChannel.name} conectado exitosamente`);
    this.closeConnectionModal();
  }

  disconnectChannel(channel: Channel): void {
    if (confirm(`¿Estás seguro de que deseas desconectar ${channel.name}?`)) {
      channel.connected = false;
      channel.account = undefined;
      channel.connectedAt = undefined;
      channel.messagesCount = undefined;
      
      alert(`Canal ${channel.name} desconectado`);
    }
  }

  testChannel(channel: Channel): void {
    if (!channel.connected) {
      alert('Este canal no está conectado');
      return;
    }
    
    alert(`Enviando mensaje de prueba a ${channel.name}...`);
    // Simular envío de mensaje de prueba
    setTimeout(() => {
      alert(`✓ Mensaje de prueba enviado correctamente a ${channel.account}`);
    }, 1000);
  }

  saveProfile(): void {
    this.savingChanges = true;
    
    // Simular guardado - En producción, esto haría una llamada a la API
    setTimeout(() => {
      localStorage.setItem('userProfile', JSON.stringify(this.userProfile));
      this.savingChanges = false;
      alert('Perfil actualizado exitosamente');
    }, 1000);
  }

  saveNotificationSettings(): void {
    this.savingChanges = true;
    
    setTimeout(() => {
      localStorage.setItem('notificationSettings', JSON.stringify(this.notificationSettings));
      this.savingChanges = false;
      alert('Configuración de notificaciones guardada');
    }, 1000);
  }

  saveAutomationSettings(): void {
    this.savingChanges = true;
    
    setTimeout(() => {
      localStorage.setItem('automationSettings', JSON.stringify(this.automationSettings));
      this.savingChanges = false;
      alert('Configuración de automatización guardada');
    }, 1000);
  }

  saveSecuritySettings(): void {
    this.savingChanges = true;
    
    setTimeout(() => {
      localStorage.setItem('securitySettings', JSON.stringify(this.securitySettings));
      this.savingChanges = false;
      alert('Configuración de seguridad guardada');
    }, 1000);
  }

  toggleWorkingDay(day: string): void {
    const index = this.automationSettings.workingDays.indexOf(day);
    if (index > -1) {
      this.automationSettings.workingDays.splice(index, 1);
    } else {
      this.automationSettings.workingDays.push(day);
    }
  }

  isWorkingDay(day: string): boolean {
    return this.automationSettings.workingDays.includes(day);
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  changePassword(): void {
    // Redirigir a cambio de contraseña o abrir modal
    alert('Funcionalidad de cambio de contraseña - Implementar según requerimientos');
  }

  exportData(): void {
    alert('Exportando datos del sistema...');
    // Implementar exportación de datos
  }

  requestDataDeletion(): void {
    if (confirm('¿Estás seguro? Esta acción eliminará todos tus datos de forma permanente.')) {
      alert('Solicitud de eliminación de datos enviada. Te contactaremos pronto.');
    }
  }
}
