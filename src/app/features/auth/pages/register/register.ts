import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { InputText } from 'primeng/inputtext';
import { Password } from 'primeng/password';
import { Button } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { AuthService } from '@features/auth/services/auth-service';
import { signupReq } from '@features/auth/models/requestInterface/signupReq';

@Component({
  selector: 'app-register',
  templateUrl: './register.html',
  styleUrl: './register.css',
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
export class RegisterComponent {
  readonly isSubmitting = signal(false);

  constructor(
    private authService: AuthService,
    private messageService: MessageService,
  ) {}

  name = new FormControl('', { nonNullable: true, validators: [Validators.required] });
  email = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  phoneNumber = new FormControl('', {
    nonNullable: true,
    validators: [
      Validators.required,
      Validators.pattern(/^[+]?[0-9\s\-()]{7,25}$/),
    ],
  });
  password = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(12)],
  });
  confirmPassword = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });

  registerForm = new FormGroup({
    name: this.name,
    email: this.email,
    phoneNumber: this.phoneNumber,
    password: this.password,
    confirmPassword: this.confirmPassword,
  });

  private readonly passwordValue = toSignal(this.password.valueChanges, {
    initialValue: this.password.value,
  });

  readonly hasMinLength = computed(() => (this.passwordValue() ?? '').length >= 12);
  readonly hasUppercase = computed(() => /[A-Z]/.test(this.passwordValue() ?? ''));
  readonly hasLowercase = computed(() => /[a-z]/.test(this.passwordValue() ?? ''));
  readonly hasNumber = computed(() => /[0-9]/.test(this.passwordValue() ?? ''));
  readonly hasSpecial = computed(() => /[^A-Za-z0-9]/.test(this.passwordValue() ?? ''));
  readonly isPasswordStrong = computed(
    () =>
      this.hasMinLength() &&
      this.hasUppercase() &&
      this.hasLowercase() &&
      this.hasNumber() &&
      this.hasSpecial(),
  );

  submit() {
    if (this.isSubmitting()) {
      return;
    }

    const nameVal = this.name.value.trim();
    const emailVal = this.email.value.trim();
    const phoneVal = this.phoneNumber.value.trim();
    const passVal = this.password.value;
    const confirmPassVal = this.confirmPassword.value;

    // Check if user clicked button without entering data
    if (!nameVal && !emailVal && !phoneVal && !passVal && !confirmPassVal) {
      this.registerForm.markAllAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Missing Information',
        detail: 'Please fill in all required fields to create your account.',
      });
      return;
    }

    // Step-by-step specific validation
    if (!nameVal) {
      this.name.markAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Full Name Required',
        detail: 'Please enter your full name.',
      });
      return;
    }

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

    if (!phoneVal) {
      this.phoneNumber.markAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Phone Number Required',
        detail: 'Please enter your phone number.',
      });
      return;
    }

    // Detect if browser autofill mistakenly placed an email in the phone field
    if (phoneVal.includes('@') || this.phoneNumber.invalid) {
      this.phoneNumber.markAsTouched();
      this.messageService.add({
        severity: 'error',
        summary: 'Invalid Phone Number',
        detail: 'Please enter a valid phone number (digits only, e.g. +20 10 0000 0000).',
      });
      return;
    }

    if (!passVal) {
      this.password.markAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Password Required',
        detail: 'Please enter a password.',
      });
      return;
    }

    if (!this.isPasswordStrong()) {
      this.password.markAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Weak Password',
        detail:
          'Password must be at least 12 characters and include uppercase, lowercase, number, and special character.',
      });
      return;
    }

    if (!confirmPassVal) {
      this.confirmPassword.markAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Confirm Password Required',
        detail: 'Please re-enter your password to confirm.',
      });
      return;
    }

    if (passVal !== confirmPassVal) {
      this.confirmPassword.markAsTouched();
      this.messageService.add({
        severity: 'error',
        summary: 'Password Mismatch',
        detail: 'Password and Confirm Password do not match.',
      });
      return;
    }

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      this.messageService.add({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Please fix the errors in the form.',
      });
      return;
    }

    const req: signupReq = {
      name: nameVal,
      email: emailVal,
      phoneNumber: phoneVal,
      password: passVal,
    };

    console.log('Sending Signup Request Payload:', req);

    this.isSubmitting.set(true);

    this.authService
      .signup(req)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (res) => {
          if (res?.data?.accessToken) {
            localStorage.setItem('accessToken', res.data.accessToken);
          }
          this.messageService.add({
            severity: 'success',
            summary: 'Account Created',
            detail: res?.message || 'Your account has been created successfully!',
          });
        },
        error: (err) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Registration Failed',
            detail: err.error?.message || 'Could not complete registration. Please try again.',
          });
        },
      });
  }
}
