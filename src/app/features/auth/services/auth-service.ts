import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '@env/environment';
import { Observable } from 'rxjs';
import { signupRes } from '../models/responseInterface/signupRes';
import { signupReq } from '../models/requestInterface/signupReq';
import { loginReq } from '../models/requestInterface/loginReq';
import { loginRes } from '../models/responseInterface/loginRes';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(
    private http : HttpClient,
    private router: Router
  ){}

  baseApi: string = `${environment.baseApi}auth`
  signup(signupReq:signupReq):Observable<signupRes>{
    return this.http.post<signupRes>(this.baseApi + "/signup",signupReq)
  }

  login(loginReq:loginReq):Observable<loginRes>{
    return this.http.post<loginRes>(this.baseApi + "/login",loginReq)
  }

}
