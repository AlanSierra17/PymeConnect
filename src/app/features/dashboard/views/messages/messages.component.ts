import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Tipos de canales soportados
type MessageChannel = 'whatsapp' | 'email' | 'instagram' | 'facebook';

// Estados de conversación
type ConversationStatus = 'Nueva' | 'En Progreso' | 'Pendiente' | 'Resuelta' | 'Cerrada';

// Tipos de mensaje
type MessageType = 'Recibido' | 'Enviado';

// Prioridad del mensaje
type MessagePriority = 'Alta' | 'Media' | 'Baja';

interface Message {
  id: string;
  conversationId: string;
  clientId: string;
  clientName: string;
  clientAvatar?: string;
  channel: MessageChannel;
  content: string;
  timestamp: Date;
  type: MessageType;
  isRead: boolean;
  attachments?: string[];
}

interface Conversation {
  id: string;
  clientId: string;
  clientName: string;
  clientAvatar?: string;
  channel: MessageChannel;
  status: ConversationStatus;
  priority: MessagePriority;
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
  messages: Message[];
}

interface QuickReplyTemplate {
  id: string;
  title: string;
  content: string;
  channel?: MessageChannel;
}

interface AIsuggestion {
  id: string;
  content: string;
  confidence: number;
}

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.css']
})
export class MessagesComponent implements OnInit {
  // Estado de la vista
  conversations: Conversation[] = [];
  filteredConversations: Conversation[] = [];
  selectedConversation: Conversation | null = null;
  
  // Filtros
  searchTerm: string = '';
  filterChannel: string = 'all';
  filterStatus: string = 'all';
  filterType: string = 'all';
  
  // Mensaje nuevo
  newMessage: string = '';
  
  // Templates y sugerencias
  quickReplyTemplates: QuickReplyTemplate[] = [];
  aiSuggestions: AIsuggestion[] = [];
  showTemplates: boolean = false;
  showAISuggestions: boolean = false;
  
  // Estadísticas
  stats = {
    totalConversations: 0,
    unreadMessages: 0,
    activeConversations: 0,
    resolvedToday: 0
  };
  
  // Canales disponibles
  channels: MessageChannel[] = ['whatsapp', 'email', 'instagram', 'facebook'];
  statuses: ConversationStatus[] = ['Nueva', 'En Progreso', 'Pendiente', 'Resuelta', 'Cerrada'];

  ngOnInit(): void {
    this.loadConversations();
    this.loadQuickReplyTemplates();
    this.applyFilters();
    this.calculateStats();
  }

  loadConversations(): void {
    // Datos de ejemplo - En producción vendría de un servicio/API
    this.conversations = [
      {
        id: '1',
        clientId: '1',
        clientName: 'María Rodríguez',
        clientAvatar: '👩',
        channel: 'whatsapp',
        status: 'Nueva',
        priority: 'Alta',
        lastMessage: 'Hola, necesito información sobre mi pedido #1234',
        lastMessageTime: new Date(Date.now() - 5 * 60000),
        unreadCount: 3,
        messages: [
          {
            id: 'm1',
            conversationId: '1',
            clientId: '1',
            clientName: 'María Rodríguez',
            channel: 'whatsapp',
            content: 'Hola, buenos días',
            timestamp: new Date(Date.now() - 15 * 60000),
            type: 'Recibido',
            isRead: true
          },
          {
            id: 'm2',
            conversationId: '1',
            clientId: '1',
            clientName: 'María Rodríguez',
            channel: 'whatsapp',
            content: 'Necesito información sobre mi pedido #1234',
            timestamp: new Date(Date.now() - 10 * 60000),
            type: 'Recibido',
            isRead: true
          },
          {
            id: 'm3',
            conversationId: '1',
            clientId: '1',
            clientName: 'María Rodríguez',
            channel: 'whatsapp',
            content: '¿Cuándo llegará?',
            timestamp: new Date(Date.now() - 5 * 60000),
            type: 'Recibido',
            isRead: false
          }
        ]
      },
      {
        id: '2',
        clientId: '2',
        clientName: 'Carlos Mendoza',
        clientAvatar: '👨',
        channel: 'email',
        status: 'En Progreso',
        priority: 'Media',
        lastMessage: 'Gracias por la información, estaré pendiente',
        lastMessageTime: new Date(Date.now() - 30 * 60000),
        unreadCount: 0,
        messages: [
          {
            id: 'm4',
            conversationId: '2',
            clientId: '2',
            clientName: 'Carlos Mendoza',
            channel: 'email',
            content: 'Buenos días, quisiera cotizar productos para mi empresa',
            timestamp: new Date(Date.now() - 60 * 60000),
            type: 'Recibido',
            isRead: true
          },
          {
            id: 'm5',
            conversationId: '2',
            clientId: 'system',
            clientName: 'Yo',
            channel: 'email',
            content: 'Buenos días Carlos, con gusto te envío nuestra lista de precios',
            timestamp: new Date(Date.now() - 45 * 60000),
            type: 'Enviado',
            isRead: true
          },
          {
            id: 'm6',
            conversationId: '2',
            clientId: '2',
            clientName: 'Carlos Mendoza',
            channel: 'email',
            content: 'Gracias por la información, estaré pendiente',
            timestamp: new Date(Date.now() - 30 * 60000),
            type: 'Recibido',
            isRead: true
          }
        ]
      },
      {
        id: '3',
        clientId: '3',
        clientName: 'Ana Gómez',
        clientAvatar: '👩',
        channel: 'instagram',
        status: 'Pendiente',
        priority: 'Baja',
        lastMessage: '¿Tienen envío a domicilio?',
        lastMessageTime: new Date(Date.now() - 2 * 60 * 60000),
        unreadCount: 1,
        messages: [
          {
            id: 'm7',
            conversationId: '3',
            clientId: '3',
            clientName: 'Ana Gómez',
            channel: 'instagram',
            content: '¿Tienen envío a domicilio?',
            timestamp: new Date(Date.now() - 2 * 60 * 60000),
            type: 'Recibido',
            isRead: false
          }
        ]
      },
      {
        id: '4',
        clientId: '4',
        clientName: 'Distribuidora El Sol',
        clientAvatar: '🏢',
        channel: 'whatsapp',
        status: 'Resuelta',
        priority: 'Alta',
        lastMessage: 'Perfecto, muchas gracias por la ayuda',
        lastMessageTime: new Date(Date.now() - 24 * 60 * 60000),
        unreadCount: 0,
        messages: [
          {
            id: 'm8',
            conversationId: '4',
            clientId: '4',
            clientName: 'Distribuidora El Sol',
            channel: 'whatsapp',
            content: 'Necesito modificar mi pedido urgente',
            timestamp: new Date(Date.now() - 25 * 60 * 60000),
            type: 'Recibido',
            isRead: true
          },
          {
            id: 'm9',
            conversationId: '4',
            clientId: 'system',
            clientName: 'Yo',
            channel: 'whatsapp',
            content: 'Claro, dime qué necesitas modificar',
            timestamp: new Date(Date.now() - 24.5 * 60 * 60000),
            type: 'Enviado',
            isRead: true
          },
          {
            id: 'm10',
            conversationId: '4',
            clientId: '4',
            clientName: 'Distribuidora El Sol',
            channel: 'whatsapp',
            content: 'Perfecto, muchas gracias por la ayuda',
            timestamp: new Date(Date.now() - 24 * 60 * 60000),
            type: 'Recibido',
            isRead: true
          }
        ]
      }
    ];
  }

  loadQuickReplyTemplates(): void {
    this.quickReplyTemplates = [
      {
        id: 't1',
        title: 'Saludo inicial',
        content: '¡Hola! Gracias por contactarnos. ¿En qué podemos ayudarte hoy?'
      },
      {
        id: 't2',
        title: 'Consulta de pedido',
        content: 'Con gusto te ayudo con la información de tu pedido. ¿Podrías compartirme el número de pedido?'
      },
      {
        id: 't3',
        title: 'Horario de atención',
        content: 'Nuestro horario de atención es de lunes a viernes de 8:00 AM a 6:00 PM y sábados de 9:00 AM a 1:00 PM.'
      },
      {
        id: 't4',
        title: 'Información de envíos',
        content: 'Realizamos envíos a todo el país. El tiempo de entrega es de 2-5 días hábiles según la ciudad.'
      },
      {
        id: 't5',
        title: 'Despedida',
        content: '¡Gracias por contactarnos! Si tienes alguna otra pregunta, no dudes en escribirnos.'
      }
    ];
  }

  generateAISuggestions(): void {
    // Simulación de sugerencias de IA basadas en el contexto
    if (this.selectedConversation) {
      const lastMessage = this.selectedConversation.messages[this.selectedConversation.messages.length - 1];
      
      // Simulación simple de IA
      this.aiSuggestions = [
        {
          id: 'ai1',
          content: `Hola ${this.selectedConversation.clientName}, gracias por tu mensaje. Revisaré tu solicitud de inmediato.`,
          confidence: 0.92
        },
        {
          id: 'ai2',
          content: 'Entiendo tu situación. Déjame verificar la información y te respondo enseguida.',
          confidence: 0.87
        },
        {
          id: 'ai3',
          content: '¿Podrías proporcionarme más detalles para poder ayudarte mejor?',
          confidence: 0.78
        }
      ];
    }
  }

  applyFilters(): void {
    this.filteredConversations = this.conversations.filter(conv => {
      const matchesSearch = !this.searchTerm || 
        conv.clientName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        conv.lastMessage.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesChannel = this.filterChannel === 'all' || conv.channel === this.filterChannel;
      const matchesStatus = this.filterStatus === 'all' || conv.status === this.filterStatus;
      
      let matchesType = true;
      if (this.filterType === 'unread') {
        matchesType = conv.unreadCount > 0;
      } else if (this.filterType === 'high-priority') {
        matchesType = conv.priority === 'Alta';
      }
      
      return matchesSearch && matchesChannel && matchesStatus && matchesType;
    });
    
    // Ordenar por última actividad
    this.filteredConversations.sort((a, b) => 
      b.lastMessageTime.getTime() - a.lastMessageTime.getTime()
    );
  }

  calculateStats(): void {
    this.stats.totalConversations = this.conversations.length;
    this.stats.unreadMessages = this.conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);
    this.stats.activeConversations = this.conversations.filter(c => 
      c.status === 'Nueva' || c.status === 'En Progreso'
    ).length;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    this.stats.resolvedToday = this.conversations.filter(c => 
      c.status === 'Resuelta' && c.lastMessageTime >= today
    ).length;
  }

  selectConversation(conversation: Conversation): void {
    this.selectedConversation = conversation;
    this.markAsRead(conversation);
    this.generateAISuggestions();
  }

  markAsRead(conversation: Conversation): void {
    conversation.unreadCount = 0;
    conversation.messages.forEach(msg => msg.isRead = true);
    this.calculateStats();
  }

  sendMessage(): void {
    if (!this.newMessage.trim() || !this.selectedConversation) return;
    
    const message: Message = {
      id: `m${Date.now()}`,
      conversationId: this.selectedConversation.id,
      clientId: 'system',
      clientName: 'Yo',
      channel: this.selectedConversation.channel,
      content: this.newMessage,
      timestamp: new Date(),
      type: 'Enviado',
      isRead: true
    };
    
    this.selectedConversation.messages.push(message);
    this.selectedConversation.lastMessage = this.newMessage;
    this.selectedConversation.lastMessageTime = new Date();
    
    this.newMessage = '';
    this.showTemplates = false;
    this.showAISuggestions = false;
    
  }

  handleKeyDown(event: KeyboardEvent): void {
    // Si se presiona Enter sin Shift, enviar el mensaje
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
    // Si se presiona Enter con Shift, permitir salto de línea (comportamiento por defecto)
  }

  useTemplate(template: QuickReplyTemplate): void {
    this.newMessage = template.content;
    this.showTemplates = false;
  }

  useAISuggestion(suggestion: AIsuggestion): void {
    this.newMessage = suggestion.content;
    this.showAISuggestions = false;
  }

  changeConversationStatus(status: ConversationStatus): void {
    if (this.selectedConversation) {
      this.selectedConversation.status = status;
      this.calculateStats();
    }
  }

  getChannelIcon(channel: MessageChannel): string {
    const icons = {
      'whatsapp': '💬',
      'email': '📧',
      'instagram': '📷',
      'facebook': '👥'
    };
    return icons[channel] || '💬';
  }

  getChannelColor(channel: MessageChannel): string {
    const colors = {
      'whatsapp': '#25D366',
      'email': '#EA4335',
      'instagram': '#E4405F',
      'facebook': '#1877F2'
    };
    return colors[channel] || '#6b7280';
  }

  getStatusClass(status: ConversationStatus): string {
    const classes = {
      'Nueva': 'status-new',
      'En Progreso': 'status-progress',
      'Pendiente': 'status-pending',
      'Resuelta': 'status-resolved',
      'Cerrada': 'status-closed'
    };
    return classes[status] || '';
  }

  getPriorityClass(priority: MessagePriority): string {
    const classes = {
      'Alta': 'priority-high',
      'Media': 'priority-medium',
      'Baja': 'priority-low'
    };
    return classes[priority] || '';
  }

  formatTime(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Ahora';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;
    
    return new Date(date).toLocaleDateString('es-CO', { month: 'short', day: 'numeric' });
  }

  formatMessageTime(date: Date): string {
    return new Date(date).toLocaleTimeString('es-CO', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }
}
