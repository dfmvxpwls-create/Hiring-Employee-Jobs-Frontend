import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ApplicationDetail, ApplicationSummary, CreateApplicationRequest,
  EmploymentType, Job, PagedResponse, CvResponse
} from '../models/hiring.models';

@Injectable({ providedIn: 'root' })
export class HiringApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api';

  getJobs(filters: {
    q?: string; location?: string; employmentType?: EmploymentType;
    page?: number; size?: number;
  } = {}): Observable<PagedResponse<Job>> {
    let params = new HttpParams()
      .set('page', filters.page ?? 0)
      .set('size', filters.size ?? 10);
    if (filters.q?.trim()) params = params.set('q', filters.q.trim());
    if (filters.location?.trim()) params = params.set('location', filters.location.trim());
    if (filters.employmentType) params = params.set('employmentType', filters.employmentType);
    return this.http.get<PagedResponse<Job>>(`${this.baseUrl}/jobs`, { params });
  }

  getJob(processId: number): Observable<Job> {
    return this.http.get<Job>(`${this.baseUrl}/jobs/${processId}`);
  }

  createApplication(request: CreateApplicationRequest): Observable<ApplicationDetail> {
    return this.http.post<ApplicationDetail>(`${this.baseUrl}/applications`, request);
  }

  uploadCv(applicationId: number, file: File): Observable<CvResponse> {
    const body = new FormData();
    body.append('cv', file);
    return this.http.post<CvResponse>(
      `${this.baseUrl}/applications/${applicationId}/cv`, body
    );
  }

  getMyApplications(): Observable<ApplicationSummary[]> {
    return this.http.get<ApplicationSummary[]>(`${this.baseUrl}/applications`);
  }

  getApplication(applicationId: number): Observable<ApplicationDetail> {
    return this.http.get<ApplicationDetail>(`${this.baseUrl}/applications/${applicationId}`);
  }

  getCvUrl(applicationId: number): string {
    return `${this.baseUrl}/applications/${applicationId}/cv`;
  }
}
