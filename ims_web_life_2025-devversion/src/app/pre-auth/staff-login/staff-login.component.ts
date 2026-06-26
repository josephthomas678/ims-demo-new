import { trigger, transition, style, animate } from '@angular/animations';
import { Component, OnInit } from '@angular/core';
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
  selector: 'app-staff-login',
  templateUrl: './staff-login.component.html',
  styleUrls: ['./staff-login.component.css'],
  animations: [
    trigger('toggleAnimation', [
      transition(':enter', [style({ opacity: 0, transform: 'scale(0.95)' }), animate('100ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))]),
      transition(':leave', [animate('75ms', style({ opacity: 0, transform: 'scale(0.95)' }))]),
    ]),
  ],
})

export class StaffLoginComponent implements OnInit {
  store: any;
  userAuthParams!: FormGroup;
  isSubmitForm: boolean = false;
  otpRequired: boolean = false;
  otpval = '';
  otpValidate = false;
  us_phone: any;
  us_email: any;
  userRoleLevel: any;
  otp: string[] = ['', '', '', ''];
  signin: boolean = false;
  verifyOTP: boolean = false;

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
    this.initStore();
    this.userAuthParams = this.fb.group({
      userName: ['', [Validators.required, Validators.maxLength(100), Validators.email]],
      userPassword: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(30)]],
      userOTP: ['']
    });
  }

  // ngOnInit(): void {
  //   if (localStorage.getItem('userToken') != null) {
  //     this.router.navigateByUrl("/access-module/otpVerification");
  //   }
  // }
  ngOnInit(): void {
  const token = this.cookieService.get('AUTH_TOKEN'); // whatever name you set

  if (token) {
    // Optional: validate token expiry here
    this.router.navigateByUrl("/access-module/user-dash"); 
  }
}

  preventInvalidInput(event: KeyboardEvent) {
    const allowedKeys = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'];
    const isCtrlA = event.ctrlKey && event.key === 'a';
    const isCtrlC = event.ctrlKey && event.key === 'c';
    const isCtrlV = event.ctrlKey && event.key === 'v';
    const isCtrlX = event.ctrlKey && event.key === 'x';
    if (
      (!/^\d$/.test(event.key) && event.key !== '.' &&
        !allowedKeys.includes(event.key) &&
        !isCtrlA && !isCtrlC && !isCtrlV && !isCtrlX)
    ) {
      event.preventDefault();
    }
    const input = event.target as HTMLInputElement;
    if (event.key === '.' && input.value.includes('.')) {
      event.preventDefault();
    }
  }

  async initStore() {
    this.storeData
      .select((d) => d.index)
      .subscribe((d) => {
        this.store = d;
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

  staffLoginSubmit() {
    this.isSubmitForm = true;
    this.signin = true;
    if (this.userAuthParams.valid) {
      this.authService.staff_login(this.userAuthParams.value).subscribe((rData: any) => {
        if (rData.status == "Success") {
          
          this.userRoleLevel = rData.data.userRole.roleLevelFlag;
          // if (this.userRoleLevel != 5) {
          //   this.otpValidate = true;
          //   this.otpRequired = true;
          //   this.us_phone = rData.data.userPhoneCode + rData.data.userPhone;
          //   this.showMessage('OTP verification required', 'info');
          // } else {
          this.otpValidate = false;
          this.otpRequired = false;
          this.showMessage('Login Authorized', 'success');
          localStorage.setItem("userId", btoa(btoa(btoa(rData.data.userId))));
          localStorage.setItem("userIsExport", rData.data.userIsExport);
          localStorage.setItem("userToken", btoa(btoa(btoa(rData.data.userToken))));
          localStorage.setItem("userName", btoa(btoa(btoa(rData.data.userName))));
          localStorage.setItem("userEmail", btoa(btoa(btoa(rData.data.userEmail))));
          localStorage.setItem("userRole", btoa(btoa(JSON.stringify(rData.data.userRole))));
          localStorage.removeItem("userType");
          localStorage.setItem("userType", btoa(btoa("0")));
          localStorage.setItem("userCompanies", btoa(btoa(JSON.stringify(rData.data.userAllowedCompanies))));
          localStorage.setItem("userBranches", btoa(btoa(JSON.stringify(rData.data.userAllowedBranches))));
          localStorage.setItem("userDepartment", btoa(btoa(btoa(JSON.stringify(rData.data.userDepartment)))));
          if (this.userRoleLevel == 5) {
            localStorage.setItem("usercompanyId", btoa(btoa(JSON.stringify(rData.data.userAllowedBranches[0]?.userBranchMasterId?.branchCompanyId))));
            localStorage.setItem("selectedCompanyId", btoa(btoa(btoa(JSON.stringify(rData.data.userAllowedBranches[0]?.userBranchMasterId?.branchCompanyId)))));
          }
          const expiry = new Date();
          expiry.setHours(expiry.getHours() + 15);
           this.cookieService.set(
          'AUTH_TOKEN',
          rData.data.userToken,
          expiry,     // expires in 7 days
          '/',   // path
          '',    // domain (current domain)
          true,  // secure
          'Strict' // sameSite
        );
          const jwtDetails = this.decodeToken(rData.data.userToken);
          this.toggleRoleFeatures(rData.data.userFeaturesMappings, jwtDetails);
          this.router.navigateByUrl("/access-module/user-dash");
          this.isSubmitForm = false;
          this.signin = false;
          // }
        } else if (rData.status == "OTP") {
          this.otpValidate = true;
          this.otpRequired = true;
          this.us_email = rData.data.userEmail;
          this.isSubmitForm = false;
          this.signin = false;
          this.showMessage('OTP verification required', 'info');
        } else {
          this.otpValidate = false;
          this.otpRequired = false;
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

  toggleRoleFeatures(userRole: any, jwtDetails: any) {
    const userAllowedFeatures: any = [];
    
    if (userRole.length) {
      for (const element of userRole) {
        userAllowedFeatures.push(this.transformFeatureObject(element));
      }
    }
    this.featureService.setPermissions(userAllowedFeatures, jwtDetails.roleLevel);
  }

  transformFeatureObject(featureObj: any): any {
    console.log(featureObj);
    return {
      [featureObj.userFeatureDetail.featureId]: {
        featureAddFlag: featureObj.userFeatureAddAction,
        featureEditFlag: featureObj.userFeatureEditAction,
        featureViewFlag: featureObj.userFeatureViewAction,
        featureRemoveFlag: featureObj.userFeatureDeleteAction,
        featureExportFlag: featureObj.userFeatureExportAction,
        featureApproveFlag: featureObj.userFeatureApproveAction
      }
    };
  }

  private decodeToken(token: string): any {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace('-', '+').replace('_', '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  }

  onOtpPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pastedText = event.clipboardData?.getData('text') || '';
    const sanitized = pastedText.replace(/\D/g, '').slice(0, 4);
    for (let i = 0; i < sanitized.length; i++) {
      this.otp[i] = sanitized[i];
    }
    setTimeout(() => {
      const inputs = document.querySelectorAll('input[type="text"]');
      for (let i = 0; i < inputs.length; i++) {
        if (!this.otp[i]) {
          (inputs[i] as HTMLInputElement).focus();
          break;
        }
      }
    }, 0);
  }

  verifyOtp() {
    const otpTrimmed = this.otp.join('');
    if (!otpTrimmed || otpTrimmed.length < 4) {
      this.showMessage('Please enter a valid OTP', 'error');
      return;
    }
    this.verifyOTP = true; 
    this.userAuthParams.patchValue({
      userOTP: otpTrimmed
    });
    this.authService.user_verify(this.userAuthParams.value).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.userRoleLevel = rData.data.userRole.roleLevelFlag;
        this.showMessage('Login Verified, Access Granted', 'success');
        localStorage.setItem("userId", btoa(btoa(btoa(rData.data.userId))));
        localStorage.setItem("userToken", btoa(btoa(btoa(rData.data.userToken))));
        localStorage.setItem("userName", btoa(btoa(btoa(rData.data.userName))));
        localStorage.setItem("userEmail", btoa(btoa(btoa(rData.data.userEmail))));
        localStorage.setItem("userRole", btoa(btoa(JSON.stringify(rData.data.userRole))));
        localStorage.setItem("userCompanies", btoa(btoa(JSON.stringify(rData.data.userAllowedCompanies))));
        localStorage.setItem("userBranches", btoa(btoa(JSON.stringify(rData.data.userAllowedBranches))));
        localStorage.setItem("userDepartment", btoa(btoa(btoa(JSON.stringify(rData.data.userDepartment)))));
        if (this.userRoleLevel == 5) {
            localStorage.setItem("usercompanyId", btoa(btoa(JSON.stringify(rData.data.userAllowedBranches[0]?.userBranchMasterId?.branchCompanyId))));
            localStorage.setItem("selectedCompanyId", btoa(btoa(btoa(JSON.stringify(rData.data.userAllowedBranches[0]?.userBranchMasterId?.branchCompanyId)))));
          }

           const expiry = new Date();
        expiry.setHours(expiry.getHours() + 15);
//        expiry.setMinutes(expiry.getMinutes() + 2);
        this.cookieService.set(
          'AUTH_TOKEN',
          rData.data.userToken,
          expiry,
          '/',
          '',
          true,
          'Strict'
        );
        const jwtDetails = this.decodeToken(rData.data.userToken);
        this.toggleRoleFeatures(rData.data.userFeaturesMappings, jwtDetails);
        this.router.navigateByUrl("/access-module/user-dash");
      } else {
        this.otpRequired = true;
        this.otpValidate = true;
        this.showMessage('Invalid Credentials', 'error');
      }
      this.verifyOTP = false; 
    });
  }

  onOtpInput(event: any, index: number) {
    const input = event.target;
    const value = input.value;
    if (value && index < 3) {
      const nextInput = input.nextElementSibling;
      if (nextInput) nextInput.focus();
    }
    if (!value && index > 0 && event.inputType === 'deleteContentBackward') {
      const prevInput = input.previousElementSibling;
      if (prevInput) prevInput.focus();
    }
  }

  // verifyOtp() {
  //   if (!this.otpval || this.otpval.trim().length < 4) {
  //     this.showMessage('error', 'Please enter a valid OTP');
  //     return;
  //   }
  //   const temp = {
  //     otp: this.otpval,
  //     us_phone: this.us_phone,
  //   };
  //   this.authService.user_verify(temp).subscribe((rdata: any) => {
  //     if (rdata.ret_data == 'success') {
  //       this.showMessage('success', 'Login Verified, Access Granted');
  //       localStorage.setItem("userId", btoa(btoa(btoa(rdata.data.userId))));
  //       localStorage.setItem("userToken", btoa(btoa(btoa(rdata.data.userToken))));
  //       localStorage.setItem("userName", btoa(btoa(btoa(rdata.data.userName))));
  //       localStorage.setItem("userEmail", btoa(btoa(btoa(rdata.data.userEmail))));
  //       localStorage.setItem("userRole", btoa(btoa(JSON.stringify(rdata.data.userRole))));
  //       localStorage.setItem("userCompanies", btoa(btoa(JSON.stringify(rdata.data.userAllowedCompanies))));
  //       localStorage.setItem("userBranches", btoa(btoa(JSON.stringify(rdata.data.userAllowedBranches))));
  //       const jwtDetails = this.decodeToken(rdata.data.userToken);
  //       this.toggleRoleFeatures(rdata.data.userRole, jwtDetails);
  //       this.router.navigateByUrl("/access-module/user-dash");
  //     } else {
  //       this.showMessage('error', 'Invalid OTP. Please try again.');
  //     }
  //   });
  // }
}
