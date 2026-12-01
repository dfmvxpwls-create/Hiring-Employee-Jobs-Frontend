import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HiringApiService } from '@core/services/hiring-api.service';
import { ApplicationSummary } from '@core/models/hiring.models';

@Component({
  selector: 'app-my-applications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-applications.html',
  styleUrl: './my-applications.css',
})
export class MyApplications {
  private readonly api = inject(HiringApiService);
  private readonly router = inject(Router);
  applications: ApplicationSummary[] = [];
  loading = true;
  error = '';

  ngOnInit(): void { this.load(); }
  load(): void {
    this.loading = true; this.error = '';
    this.api.getMyApplications().subscribe({
      next: rows => { this.applications = rows; this.loading = false; },
      error: err => { this.error = err.error?.message || 'Could not load applications.'; this.loading = false; },
    });
  }
  open(id: number): void { this.router.navigate(['/employee/applications', id]); }
}
