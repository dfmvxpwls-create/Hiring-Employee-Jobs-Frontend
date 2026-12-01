import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HiringApiService } from '@core/services/hiring-api.service';
import { Job } from '@core/models/hiring.models';

@Component({
  selector: 'app-job-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './job-details.html',
  styleUrl: './job-details.css',
})
export class JobDetails {
  private readonly api = inject(HiringApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  job: Job | null = null;
  loading = true;
  error = '';

  ngOnInit(): void {
    const processId = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(processId) || processId <= 0) {
      this.error = 'Invalid job reference.'; this.loading = false; return;
    }
    this.api.getJob(processId).subscribe({
      next: job => { this.job = job; this.loading = false; },
      error: err => { this.error = err.error?.message || 'Could not load this job.'; this.loading = false; },
    });
  }

  apply(): void {
    if (this.job) this.router.navigate(['/employee/applications/apply', this.job.processId]);
  }
  back(): void { this.router.navigate(['/employee/jobs']); }
}
