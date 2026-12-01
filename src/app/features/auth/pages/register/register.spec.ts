import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';
import { MessageService } from 'primeng/api';
import { AuthService } from '@features/auth/services/auth-service';
import { RegisterComponent } from './register';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let messageService: MessageService;
  let authServiceMock: { signup: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    authServiceMock = {
      signup: vi.fn().mockReturnValue(
        of({ status: 200, message: 'Account created', data: { accessToken: 'mock-token' } })
      ),
    };

    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [
        provideRouter([]),
        MessageService,
        { provide: AuthService, useValue: authServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    messageService = TestBed.inject(MessageService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have invalid form initially', () => {
    expect(component.registerForm.valid).toBe(false);
  });

  it('should show toast warning when clicking submit with empty data', () => {
    const addSpy = vi.spyOn(messageService, 'add');
    component.submit();
    expect(addSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        severity: 'warn',
        summary: 'Missing Information',
      })
    );
    expect(authServiceMock.signup).not.toHaveBeenCalled();
  });

  it('should show toast error when password and confirm password do not match', () => {
    const addSpy = vi.spyOn(messageService, 'add');
    component.name.setValue('Omar Farouk');
    component.email.setValue('omar@example.com');
    component.phoneNumber.setValue('+201000000000');
    component.password.setValue('StrongPass123!@#');
    component.confirmPassword.setValue('DifferentPass123!@#');

    component.submit();
    expect(addSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        severity: 'error',
        summary: 'Password Mismatch',
      })
    );
    expect(authServiceMock.signup).not.toHaveBeenCalled();
  });

  it('should validate password rules reactively', () => {
    component.password.setValue('short');
    expect(component.hasMinLength()).toBe(false);
    expect(component.hasUppercase()).toBe(false);
    expect(component.hasLowercase()).toBe(true);
    expect(component.hasNumber()).toBe(false);
    expect(component.hasSpecial()).toBe(false);

    component.password.setValue('Abcdef123456!');
    expect(component.hasMinLength()).toBe(true);
    expect(component.hasUppercase()).toBe(true);
    expect(component.hasLowercase()).toBe(true);
    expect(component.hasNumber()).toBe(true);
    expect(component.hasSpecial()).toBe(true);
  });

  it('should be valid and call authService when required fields are filled', () => {
    const addSpy = vi.spyOn(messageService, 'add');
    component.name.setValue('Omar Farouk');
    component.email.setValue('omar@example.com');
    component.phoneNumber.setValue('+201000000000');
    component.password.setValue('StrongPass123!@#');
    component.confirmPassword.setValue('StrongPass123!@#');

    expect(component.registerForm.valid).toBe(true);
    component.submit();

    expect(authServiceMock.signup).toHaveBeenCalledWith({
      name: 'Omar Farouk',
      email: 'omar@example.com',
      phoneNumber: '+201000000000',
      password: 'StrongPass123!@#',
    });
    expect(addSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        severity: 'success',
      })
    );
  });

  it('should prevent duplicate signup requests while loading', () => {
    const responseSubject = new Subject<{ status: number; message: string; data: { accessToken: string } }>();
    authServiceMock.signup.mockReturnValue(responseSubject.asObservable());

    component.name.setValue('Omar Farouk');
    component.email.setValue('omar@example.com');
    component.phoneNumber.setValue('+201000000000');
    component.password.setValue('StrongPass123!@#');
    component.confirmPassword.setValue('StrongPass123!@#');

    component.submit();
    expect(component.isSubmitting()).toBe(true);
    expect(authServiceMock.signup).toHaveBeenCalledTimes(1);

    // Subsequent click before response completes
    component.submit();
    expect(authServiceMock.signup).toHaveBeenCalledTimes(1);

    // Response returns
    responseSubject.next({ status: 200, message: 'Created', data: { accessToken: 'token' } });
    responseSubject.complete();
    expect(component.isSubmitting()).toBe(false);
  });
});
