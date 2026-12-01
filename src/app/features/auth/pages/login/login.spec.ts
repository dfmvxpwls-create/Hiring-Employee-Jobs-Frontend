import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';
import { MessageService } from 'primeng/api';
import { AuthService } from '@features/auth/services/auth-service';
import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let messageService: MessageService;
  let authServiceMock: { login: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    authServiceMock = {
      login: vi.fn().mockReturnValue(
        of({ status: 200, message: 'Logged in successfully', data: { accessToken: 'mock-token' } })
      ),
    };

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        MessageService,
        { provide: AuthService, useValue: authServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    messageService = TestBed.inject(MessageService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have invalid form initially', () => {
    expect(component.loginForm.valid).toBe(false);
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
    expect(authServiceMock.login).not.toHaveBeenCalled();
  });

  it('should show toast error when email is invalid', () => {
    const addSpy = vi.spyOn(messageService, 'add');
    component.email.setValue('invalid-email');
    component.password.setValue('password123');
    component.submit();
    expect(addSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        severity: 'error',
        summary: 'Invalid Email',
      })
    );
    expect(authServiceMock.login).not.toHaveBeenCalled();
  });

  it('should be valid and call authService when email and password are provided', () => {
    const addSpy = vi.spyOn(messageService, 'add');
    component.email.setValue('user@example.com');
    component.password.setValue('password123');
    expect(component.loginForm.valid).toBe(true);

    component.submit();
    expect(authServiceMock.login).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'password123',
    });
    expect(addSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        severity: 'success',
      })
    );
  });

  it('should prevent duplicate submission while already submitting', () => {
    const responseSubject = new Subject<{ status: number; message: string; data: { accessToken: string } }>();
    authServiceMock.login.mockReturnValue(responseSubject.asObservable());

    component.email.setValue('user@example.com');
    component.password.setValue('password123');

    component.submit();
    expect(component.isSubmitting()).toBe(true);
    expect(authServiceMock.login).toHaveBeenCalledTimes(1);

    // Click again while request is still pending
    component.submit();
    expect(authServiceMock.login).toHaveBeenCalledTimes(1);

    // Once response returns, isSubmitting becomes false
    responseSubject.next({ status: 200, message: 'Done', data: { accessToken: 'token' } });
    responseSubject.complete();
    expect(component.isSubmitting()).toBe(false);
  });

  it('should toggle password visibility', () => {
    expect(component.showPassword()).toBe(false);
    component.togglePasswordVisibility();
    expect(component.showPassword()).toBe(true);
    component.togglePasswordVisibility();
    expect(component.showPassword()).toBe(false);
  });
});
