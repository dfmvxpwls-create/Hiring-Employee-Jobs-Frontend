import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HiringApiService } from '@core/services/hiring-api.service';

@Component({
  selector: 'app-apply-job',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './apply-job.html',
  styleUrl: './apply-job.css',
})
export class ApplyJob {
  private readonly api = inject(HiringApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  processId = 0;
  skills = '';
  referral = '';
  linkedin = '';
  portfolio = '';
  cvFile: File | null = null;
  loading = false;
  error = '';
  success = '';

  ngOnInit(): void {
    this.processId = Number(this.route.snapshot.paramMap.get('jobId'));
    if (!Number.isInteger(this.processId) || this.processId <= 0) this.error = 'Invalid job reference.';
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (!file) { this.cvFile = null; return; }
    const allowed = ['application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(file.type)) {
      this.error = 'CV must be a PDF, DOC, or DOCX file.'; this.cvFile = null; input.value = ''; return;
    }
    this.error = ''; this.cvFile = file;
  }

  submit(): void {
    if (!this.processId || this.loading) return;
    this.error = ''; this.success = ''; this.loading = true;
    const socialLinks: Record<string, string> = {};
    if (this.linkedin.trim()) socialLinks['LinkedIn'] = this.linkedin.trim();
    if (this.portfolio.trim()) socialLinks['Portfolio'] = this.portfolio.trim();

    this.api.createApplication({
      processId: this.processId,
      skills: this.skills.trim(),
      referral: this.referral.trim(),
      socialLinks,
    }).subscribe({
      next: application => {
        if (!this.cvFile) {
          this.loading = false;
          this.router.navigate(['/employee/applications', application.id]);
          return;
        }
        this.api.uploadCv(application.id, this.cvFile).subscribe({
          next: () => this.router.navigate(['/employee/applications', application.id]),
          error: err => {
            this.loading = false;
            this.error = err.error?.message || 'Application was created, but CV upload failed. You can retry from support.';
          },
        });
      },
      error: err => {
        this.error = err.error?.message || 'Could not submit your application.';
        this.loading = false;
      },
    });
  }
}
