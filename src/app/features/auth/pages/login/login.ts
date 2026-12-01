import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { InputText } from 'primeng/inputtext';
import { Password } from 'primeng/password';
import { Button } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { AuthService } from '@features/auth/services/auth-service';
import { loginReq } from '@features/auth/models/requestInterface/loginReq';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrl: './login.css',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    InputText,
    Password,
    Button,
  ],
})
export class Login {
  readonly showPassword = signal(false);
  readonly isSubmitting = signal(false);

  constructor(
    private authService: AuthService,
    private messageService: MessageService,
  ) {}

  email = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  password = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });

  loginForm = new FormGroup({
    email: this.email,
    password: this.password,
  });

  togglePasswordVisibility() {
    this.showPassword.update((show) => !show);
  }

  submit() {
    if (this.isSubmitting()) {
      return;
    }

    const emailVal = this.email.value.trim();
    const passVal = this.password.value;

    // Check if user clicked button without entering any data
    if (!emailVal && !passVal) {
      this.loginForm.markAllAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Missing Information',
        detail: 'Please enter your email and password.',
      });
      return;
    }

    // Specific validation checks
    if (!emailVal) {
      this.email.markAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Email Required',
        detail: 'Please enter your email address.',
      });
      return;
    }

    if (this.email.invalid) {
      this.email.markAsTouched();
      this.messageService.add({
        severity: 'error',
        summary: 'Invalid Email',
        detail: 'Please enter a valid email address (e.g. you@example.com).',
      });
      return;
    }

    if (!passVal) {
      this.password.markAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Password Required',
        detail: 'Please enter your password.',
      });
      return;
    }

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.messageService.add({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Please fix the errors in the form.',
      });
      return;
    }

    const req: loginReq = {
      email: emailVal,
      password: passVal,
    };

    this.isSubmitting.set(true);

    this.authService
      .login(req)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (res) => {
          if (res?.data?.accessToken) {
            localStorage.setItem('accessToken', res.data.accessToken);
          }
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: res?.message || 'Signed in successfully!',
          });
        },
        error: (err) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Login Failed',
            detail: err.error?.message || 'Invalid email or password. Please try again.',
          });
        },
      });
  }
}
