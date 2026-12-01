
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HiringApiService } from '@core/services/hiring-api.service';
import { EmploymentType, Job } from '@core/models/hiring.models';

@Component({
  selector: 'app-jobs-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './jobs-list.html',
  styleUrl: './jobs-list.css',
})
export class JobsList implements OnInit {
  private readonly api = inject(HiringApiService);
  private readonly router = inject(Router);

  jobs: Job[] = [];
  keyword = '';
  location = '';
  employmentType: EmploymentType | '' = '';

  loading = false;
  error = '';
  page = 0;
  totalPages = 0;

  ngOnInit(): void {
    this.loadJobs();
  }

  loadJobs(): void {
    this.loading = true;
    this.error = '';

    this.api.getJobs({
      q: this.keyword,
      location: this.location,
      employmentType: this.employmentType || undefined,
      page: this.page,
      size: 10,
    }).subscribe({
      next: (response) => {
        this.jobs = response.content;
        this.totalPages = response.totalPages;
        this.loading = false;
      },
      error: (err) => {
        this.error =
          err.error?.message || 'Could not load jobs.';
        this.loading = false;
      },
    });
  }

  search(): void {
    this.page = 0;
    this.loadJobs();
  }

  openJob(job: Job): void {
    this.router.navigate(['/employee/jobs', job.processId]);
  }

  previousPage(): void {
    if (this.page > 0) {
      this.page--;
      this.loadJobs();
    }
  }

  nextPage(): void {
    if (this.page + 1 < this.totalPages) {
      this.page++;
      this.loadJobs();
    }
  }
}
