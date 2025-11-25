import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

/**
 * Login component for enterprise authentication
 * Handles user credentials input and navigation
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  showPassword: boolean = false;
  rememberMe: boolean = false;
  errorMessage: string = '';

  // Credenciales válidas para el MVP
  private readonly VALID_EMAIL = 'alan.sierra@pymeconnect.com';
  private readonly VALID_PASSWORD = 'alan.sierra@pymeconnect.com';

  constructor(private router: Router) {
    // Limpiar sesión al cargar login
    sessionStorage.clear();
    localStorage.removeItem('user');
  }

  /**
   * Handles the login form submission
   * Validates credentials and redirects to dashboard
   */
  onLogin(): void {
    this.errorMessage = '';

    // Validar campos vacíos
    if (!this.email || !this.password) {
      this.errorMessage = 'Por favor ingresa tu correo y contraseña';
      return;
    }

    // Validar credenciales
    if (this.email === this.VALID_EMAIL && this.password === this.VALID_PASSWORD) {
      // Credenciales correctas - crear sesión
      const user = {
        email: this.email,
        name: 'Alan Sierra',
        role: 'Administrador',
        loginTime: new Date().toISOString()
      };

      // Guardar en sessionStorage
      sessionStorage.setItem('user', JSON.stringify(user));

      // Si "Recordarme" está activado, también guardar en localStorage
      if (this.rememberMe) {
        localStorage.setItem('user', JSON.stringify(user));
      }

      // Redirigir al dashboard
      this.router.navigate(['/dashboard/home']);
    } else {
      // Credenciales incorrectas
      this.errorMessage = 'Correo o contraseña incorrectos';
      this.password = ''; // Limpiar contraseña
    }
  }

  /**
   * Navigates to forgot password page
   */
  onForgotPassword(): void {
    this.router.navigate(['/auth/forgot-password']);
  }
}
