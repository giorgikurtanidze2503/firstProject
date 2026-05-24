import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Service } from '../service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings {
  showPasswordConfirm = false;
  showPasswordForm = false;
  showDeleteConfirm = false;
  constructor(private router: Router , private tools:Service) {}
  passwordData = {
    oldPassword: '',
    newPassword: ''
  };

  togglePasswordConfirm() {
    if (this.showPasswordForm) {
      this.showPasswordForm = false;
      this.showPasswordConfirm = false;
    } else {
      this.showPasswordConfirm = !this.showPasswordConfirm;
    }
  }

  confirmPasswordChange() {
    this.showPasswordConfirm = false;
    this.showPasswordForm = true;
  }

  cancelPasswordChange() {
    this.showPasswordConfirm = false;
    this.showPasswordForm = false;
    this.resetPasswordData();
  }

  onSubmitPassword() {
    if (this.passwordData.oldPassword && this.passwordData.newPassword) {
      this.tools.changePassword(this.passwordData.oldPassword, this.passwordData.newPassword).subscribe({
        next: () => {
          alert('Password changed successfully now you need to log in again.');
          this.cancelPasswordChange();
          this.router.navigate(['/Main']);
          localStorage.clear()
        },
        error: (error) => {
          console.error('Failed to change password:', error);
          alert('Failed to change password. Please try again.');
        }
      });
    } else {
      alert('Please fill in both fields.');
    }
  }

  toggleDeleteConfirm() {
    this.showDeleteConfirm = !this.showDeleteConfirm;
  }

  confirmDelete() {
    this.tools.deleteAccount().subscribe({
      next: () => {
        alert('Account deleted successfully');
        window.location.reload();
      },
      error: (error) => {
        console.error('Failed to delete account:', error);
        alert('Failed to delete account. Please try again.');
      }
    });
  }

  resetPasswordData() {
    this.passwordData = {
      oldPassword: '',
      newPassword: ''
    };
  }
}
