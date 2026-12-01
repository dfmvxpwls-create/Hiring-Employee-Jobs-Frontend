import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HiringApiService } from '@core/services/hiring-api.service';
import { ApplicationDetail } from '@core/models/hiring.models';

@Component({
  selector: 'app-application-tracking',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './application-tracking.html',
  styleUrl: './application-tracking.css',
})
export class ApplicationTracking {
  private readonly api = inject(HiringApiService);
  private readonly route = inject(ActivatedRoute);
  application: ApplicationDetail | null = null;
  loading = true;
  error = '';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id <= 0) { this.error = 'Invalid application reference.'; this.loading = false; return; }
    this.api.getApplication(id).subscribe({
      next: data => { this.application = data; this.loading = false; },
      error: err => { this.error = err.error?.message || 'Could not load application details.'; this.loading = false; },
    });
  }

  downloadCv(): void {
    if (this.application?.cvDownloadUrl) {
      window.open(this.api.getCvUrl(this.application.id), '_blank', 'noopener');
    }
  }
}
