import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { TranslateService } from '@ngx-translate/core';
import { CookieService } from 'ngx-cookie-service';
import { AppService } from 'src/app/service/app.service';
import { AuthService } from 'src/app/service/auth.service';
import { PreAuthService } from 'src/app/service/pre-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-customer-login',
  templateUrl: './customer-login.component.html',
  styleUrls: ['./customer-login.component.css']
})
export class CustomerLoginComponent {
  store: any;
  customerAuthParams!: FormGroup;
  isSubmitForm: boolean = false;
  otpRequired: boolean = false;
  otpval = '';
  otpValidate = false;
  us_phone: any;
  us_email: any;
  userRoleLevel: any;
  otp: string[] = ['', '', '', ''];
  signin: boolean = false;

    constructor(
      private cookieService: CookieService,
      public translate: TranslateService,
      public storeData: Store<any>,
      public router: Router,
      private appSetting: AppService,
      public fb: FormBuilder,
      public authService: PreAuthService,
      private featureService: AuthService
    ) {
    this.customerAuthParams = this.fb.group({
      customerEmail: ['', [Validators.required, Validators.maxLength(100), Validators.email]],
      customerPassword: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(30)]]
    });

    }
  changeLanguage(item: any) {
    this.translate.use(item.code);
    this.appSetting.toggleLanguage(item);
    if (this.store.locale?.toLowerCase() === 'ae') {
      this.storeData.dispatch({ type: 'toggleRTL', payload: 'rtl' });
    } else {
      this.storeData.dispatch({ type: 'toggleRTL', payload: 'ltr' });
    }
    window.location.reload();
  }
  customerLoginSubmit() {
    this.isSubmitForm = true;
    this.signin = true;
    if (this.customerAuthParams.valid) {
      this.authService.customer_login(this.customerAuthParams.value).subscribe((rData: any) => {
        if (rData.status == "Success") {

          this.showMessage('Login Authorized', 'success');
          localStorage.setItem("userId", btoa(btoa(btoa(rData.data.customerId))));
          localStorage.setItem("companyId", btoa(btoa(btoa(rData.data?.customerCompany?.companyId))));
          localStorage.setItem("userToken", btoa(btoa(btoa(rData.data.customertoken))));
          localStorage.setItem("userName", btoa(btoa(btoa(rData.data.customerContactName?rData.data.customerContactName:rData.data.customerCompanyName))));
          localStorage.setItem("userEmail", btoa(btoa(btoa(rData.data.customerContactEmail))));
          localStorage.removeItem("userType");
          localStorage.setItem("userType", btoa(btoa("1")));
        //   const expiry = new Date();
        //   expiry.setHours(expiry.getHours() + 15);
        //    this.cookieService.set(
        //   'AUTH_TOKEN',
        //   rData.data.customertoken,
        //   expiry,     // expires in 7 days
        //   '/',   // path
        //   '',    // domain (current domain)
        //   true,  // secure
        //   'Strict' // sameSite
        // );
        this.router.navigateByUrl("/access-module/customer-dash");
        }else {
          this.isSubmitForm = false;
          this.signin = false;
          this.showMessage('Invalid Credentials', 'error');
        }
      });
    } else {
      this.isSubmitForm = false;
      this.signin = false;
      this.showMessage('Please fill proper values', 'error');
    }
  }

    showMessage(msg = '', type = 'success') {
      const toast: any = Swal.mixin({
        toast: true,
        position: 'top',
        showConfirmButton: false,
        timer: 3000,
        customClass: { container: 'toast' },
      });
      toast.fire({
        icon: type,
        title: msg,
        padding: '10px 20px',
      });
    }
}
