import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  documentType: 'CC' | 'NIT' | 'CE' | 'Pasaporte';
  documentNumber: string;
  createdAt: Date;
  totalOrders: number;
  lastOrderDate?: Date;
  status: 'Activo' | 'Inactivo';
  notes?: string;
}

interface ClientForm {
  name: string;
  email: string;
  phone: string;
  address: string;
  documentType: 'CC' | 'NIT' | 'CE' | 'Pasaporte';
  documentNumber: string;
  status: 'Activo' | 'Inactivo';
  notes: string;
}

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.css']
})
export class ClientsComponent implements OnInit {
  clients: Client[] = [];
  filteredClients: Client[] = [];
  searchTerm: string = '';
  filterStatus: string = 'all';
  showModal: boolean = false;
  isEditMode: boolean = false;
  currentClient: Client | null = null;

  clientForm: ClientForm = {
    name: '',
    email: '',
    phone: '',
    address: '',
    documentType: 'CC',
    documentNumber: '',
    status: 'Activo',
    notes: ''
  };

  statuses: Array<'Activo' | 'Inactivo'> = ['Activo', 'Inactivo'];
  documentTypes: Array<'CC' | 'NIT' | 'CE' | 'Pasaporte'> = ['CC', 'NIT', 'CE', 'Pasaporte'];

  stats = {
    totalClients: 0,
    activeClients: 0,
    inactiveClients: 0,
    newThisMonth: 0
  };

  ngOnInit(): void {
    this.loadClients();
    this.applyFilters();
    this.calculateStats();
  }

  loadClients(): void {
    // Datos de ejemplo - En producción, esto vendría de un servicio/API
    this.clients = [
      {
        id: '1',
        name: 'María Rodríguez',
        email: 'maria.rodriguez@email.com',
        phone: '+57 300 123 4567',
        address: 'Calle 123 #45-67, Bogotá',
        documentType: 'CC',
        documentNumber: '1234567890',
        createdAt: new Date('2024-01-15'),
        totalOrders: 15,
        lastOrderDate: new Date('2024-11-20'),
        status: 'Activo',
        notes: 'Cliente preferencial con descuentos especiales'
      },
      {
        id: '2',
        name: 'Distribuidora El Sol S.A.S',
        email: 'contacto@elsol.com',
        phone: '+57 310 987 6543',
        address: 'Av. Principal #10-20, Medellín',
        documentType: 'NIT',
        documentNumber: '900123456-7',
        createdAt: new Date('2024-03-10'),
        totalOrders: 42,
        lastOrderDate: new Date('2024-11-22'),
        status: 'Activo',
        notes: 'Requiere factura electrónica'
      },
      {
        id: '3',
        name: 'Carlos Mendoza',
        email: 'carlos.mendoza@email.com',
        phone: '+57 320 555 1234',
        address: 'Carrera 50 #30-15, Cali',
        documentType: 'CC',
        documentNumber: '9876543210',
        createdAt: new Date('2024-02-05'),
        totalOrders: 8,
        lastOrderDate: new Date('2024-10-15'),
        status: 'Activo'
      },
      {
        id: '4',
        name: 'Ana Gómez',
        email: 'ana.gomez@email.com',
        phone: '+57 315 222 3344',
        address: 'Calle 80 #15-30, Barranquilla',
        documentType: 'CE',
        documentNumber: 'CE123456',
        createdAt: new Date('2023-12-01'),
        totalOrders: 3,
        lastOrderDate: new Date('2024-08-20'),
        status: 'Inactivo',
        notes: 'No ha realizado pedidos en los últimos 3 meses'
      }
    ];
  }

  applyFilters(): void {
    this.filteredClients = this.clients.filter(client => {
      const matchesSearch = !this.searchTerm ||
        client.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        client.email.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        client.phone.includes(this.searchTerm) ||
        client.documentNumber.includes(this.searchTerm);

      const matchesStatus = this.filterStatus === 'all' || client.status === this.filterStatus;

      return matchesSearch && matchesStatus;
    });

    // Ordenar por fecha de creación (más recientes primero)
    this.filteredClients.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  calculateStats(): void {
    this.stats.totalClients = this.clients.length;
    this.stats.activeClients = this.clients.filter(c => c.status === 'Activo').length;
    this.stats.inactiveClients = this.clients.filter(c => c.status === 'Inactivo').length;

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    this.stats.newThisMonth = this.clients.filter(c => {
      const createdDate = new Date(c.createdAt);
      return createdDate.getMonth() === currentMonth && createdDate.getFullYear() === currentYear;
    }).length;
  }

  openCreateModal(): void {
    this.isEditMode = false;
    this.currentClient = null;
    this.resetForm();
    this.showModal = true;
  }

  openEditModal(client: Client): void {
    this.isEditMode = true;
    this.currentClient = client;
    this.clientForm = {
      name: client.name,
      email: client.email,
      phone: client.phone,
      address: client.address,
      documentType: client.documentType,
      documentNumber: client.documentNumber,
      status: client.status,
      notes: client.notes || ''
    };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.resetForm();
  }

  resetForm(): void {
    this.clientForm = {
      name: '',
      email: '',
      phone: '',
      address: '',
      documentType: 'CC',
      documentNumber: '',
      status: 'Activo',
      notes: ''
    };
  }

  saveClient(): void {
    if (!this.isFormValid()) {
      alert('Por favor completa todos los campos obligatorios');
      return;
    }

    if (this.isEditMode && this.currentClient) {
      // Actualizar cliente existente
      const index = this.clients.findIndex(c => c.id === this.currentClient!.id);
      if (index !== -1) {
        this.clients[index] = {
          ...this.clients[index],
          ...this.clientForm
        };
        alert('Cliente actualizado exitosamente');
      }
    } else {
      // Crear nuevo cliente
      const newClient: Client = {
        id: Date.now().toString(),
        ...this.clientForm,
        createdAt: new Date(),
        totalOrders: 0
      };
      this.clients.push(newClient);
      alert('Cliente creado exitosamente');
    }

    this.applyFilters();
    this.calculateStats();
    this.closeModal();
  }

  deleteClient(client: Client): void {
    if (confirm(`¿Estás seguro de que deseas eliminar al cliente "${client.name}"?`)) {
      this.clients = this.clients.filter(c => c.id !== client.id);
      this.applyFilters();
      this.calculateStats();
      alert('Cliente eliminado exitosamente');
    }
  }

  isFormValid(): boolean {
    return !!(
      this.clientForm.name.trim() &&
      this.clientForm.email.trim() &&
      this.clientForm.phone.trim() &&
      this.clientForm.address.trim() &&
      this.clientForm.documentNumber.trim()
    );
  }

  getStatusClass(status: string): string {
    return status === 'Activo' ? 'status-active' : 'status-inactive';
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getDocumentTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      'CC': 'Cédula de Ciudadanía',
      'NIT': 'NIT',
      'CE': 'Cédula de Extranjería',
      'Pasaporte': 'Pasaporte'
    };
    return labels[type] || type;
  }
}
