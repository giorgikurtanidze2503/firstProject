import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Service } from '../service';
import { User } from '../user';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header implements OnInit {
  private router = inject(Router);
  private fb = inject(FormBuilder);

  isSearchVisible = signal(false);
  isMenuOpen = signal(false);
  searchQuery = '';
  isAuthModalOpen = signal(false);
  authMode = signal<'login' | 'signup' | 'reset'>('login');
  isProfileMenuOpen = signal(false);
  loginForm: FormGroup;
  signupForm: FormGroup;
  resetForm: FormGroup;
  isLogged = signal(false);
  user = signal<User>({} as User);

  constructor(private tools: Service , private routes: Router) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
    this.signupForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      age: [null, [Validators.required, Validators.min(1), Validators.max(120)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      address: ['', [Validators.required]],
      phone: ['', [Validators.required, Validators.pattern('^[0-9+ ]+$')]],
      zipcode: ['', [Validators.required]],
      avatar: ['', [Validators.required]],
      gender: ['MALE', [Validators.required]],
    });
    this.resetForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  ngOnInit() {
    const token = localStorage.getItem('access_token');
    if (token) {
      this.getUser(token);
    }
  }

  toggleSearch() {
    this.isSearchVisible.update((ragac) => !ragac);
    if (this.isSearchVisible()) {
      this.isMenuOpen.set(false);
    }
  }

  onSearch() {
    if (this.searchQuery.trim()) {
      this.router.navigate(['Search', this.searchQuery]);
      this.isSearchVisible.set(false);
    }
  }

  toggleMenu() {
    this.isMenuOpen.update((ragac) => !ragac);
    if (this.isMenuOpen()) {
      this.isSearchVisible.set(false);
    }
  }

  openAuthModal() {
    this.isAuthModalOpen.set(true);
    this.isMenuOpen.set(false);
  }

  closeAuthModal() {
    this.isAuthModalOpen.set(false);
  }

  toggleAuthMode() {
    this.authMode.update((mode) => (mode === 'login' ? 'signup' : 'login'));
  }

  setAuthMode(mode: 'login' | 'signup' | 'reset') {
    this.authMode.set(mode);
  }

  onLoginSubmit() {
    if (this.loginForm.valid) {
      this.tools.signin(this.loginForm.value.email, this.loginForm.value.password).subscribe({
        next: (response: any) => {
          localStorage.setItem('access_token', response.access_token);
          localStorage.setItem('refresh_token', response.refresh_token);
          this.getUser(response.access_token);
          this.closeAuthModal();
        },
        error: (error: any) => {
          console.error('Login failed:', error);
          this.isLogged.set(false);
          alert('Login failed. Please check your credentials and try again.');
        },
      });
    } else {
      this.loginForm.markAllAsTouched();
    }
  }

  onSignupSubmit() {
    if (this.signupForm.valid) {
      this.tools
        .signUp(
          this.signupForm.value.firstName,
          this.signupForm.value.lastName,
          this.signupForm.value.age,
          this.signupForm.value.email,
          this.signupForm.value.password,
          this.signupForm.value.address,
          this.signupForm.value.phone,
          this.signupForm.value.zipcode,
          this.signupForm.value.avatar,
          this.signupForm.value.gender,
        )
        .subscribe({
          next: (response: any) => {
            this.closeAuthModal();
            alert('Account created successfully!');
            this.authMode.set('login');
          },
          error: (error: any) => {
            console.error('Signup failed:', error);
            alert('Signup failed. Please try again.');
          },
        });
    } else {
      this.signupForm.markAllAsTouched();
    }
  }

  onResetSubmit() {
    if (this.resetForm.valid) {
      const email = this.resetForm.value.email;
      this.tools.recovery(email).subscribe({
        next: () => {
          alert(`Instructions to reset account have been sent to ${email}`);
          this.closeAuthModal();
          this.resetForm.reset();
        },
        error: (error) => {
          console.error('Failed to send recovery email:', error);
          alert('Failed to send recovery email. Please check if the email is registered.');
        }
      });
    } else {
      this.resetForm.markAllAsTouched();
    }
  }

  logout() {
    this.isLogged.set(false);
    this.user.set({} as User);
    this.isProfileMenuOpen.set(false);
    this.router.navigate(['/Main']);
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }

  toggleProfileMenu() {
    this.isProfileMenuOpen.update((open) => !open);
  }

  getUser(token: string) {
    this.tools.getSelf(token).subscribe({
      next: (response: User) => {
        this.user.set(response);
        this.isLogged.set(true);
      },
      error: (error: any) => {
        this.logout();
        console.error('Failed to fetch user data:', error);
      },
    });
  }
}
