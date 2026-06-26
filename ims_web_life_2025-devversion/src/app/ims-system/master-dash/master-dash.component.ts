import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { CookieService } from 'ngx-cookie-service';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-master-dash',
    templateUrl: './master-dash.component.html',
    styleUrls: ['./master-dash.component.css'],
})
export class MasterDashComponent implements OnInit {
    userName: string = '';
    userRoleLevel: number = 1;
    userDepartment: number = 0;
    isLoading: boolean = true;
    userId: any;
    companyList: any[] = [];
    selectedCompanyId: any;
    constructor(
        private authService: PostAuthService,
        private router: Router,
        public storeData: Store<any>,
        private cookieService: CookieService,
        private appSetting: AppService
    ) {
        this.userId = atob(atob(atob(localStorage.getItem('userId') || '{}')));
        this.userName = atob(atob(atob(localStorage.getItem('userName') || '{}')));
        this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
        this.userDepartment = localStorage.getItem('userDepartment') ? parseInt(atob(atob(atob(localStorage.getItem('userDepartment') || '{}')))) : 0;
        if (this.userDepartment == 5) {
            console.log('--------hereeeeeeeeee------', this.selectedCompanyId);
            this.getRiskpoData(this.selectedCompanyId);
        }
    }
    getRiskpoData(companyId: any) {
        this.authService.get_risk_details({ companyId: companyId }).subscribe((rData) => {
            if (rData.status == 'Success' && rData.data?.isRiskPresent == true) {
                console.log('-------rData.data---------', rData.data);
                Swal.fire({
                    title: 'Pending Risk Purchase Items Detected',
                    html: `
    <div style="text-align:left; font-size:14px; line-height:1.6;">
      
      <p>
        One or more <strong>risk purchase items</strong> have remained
        <strong>unprocessed</strong> for more than
        <strong>${rData.data?.risksettingsMaxnofdays} days</strong>,
        exceeding the allowable time limit configured by the administrator.
      </p>

      <p style="margin-top:12px;">
        To maintain procurement compliance and inventory control,
        immediate action is required before continuing.
      </p>

      <p style="margin-top:12px;">
        Please review the pending risk items or contact your
        <strong>system administrator</strong> for assistance.
      </p>

    </div>
  `,
                    icon: 'warning',

                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    allowEnterKey: false,

                    showCancelButton: true,
                    confirmButtonText: 'Logout',
                    cancelButtonText: 'Continue Later',

                    reverseButtons: true,
                    focusCancel: true,

                    customClass: {
                        popup: 'swal-wide',
                    },
                }).then((result) => {
                    if (result.isConfirmed) {
                        this.staffLogout();
                    } else {
                        this.staffLogout();
                    }
                });
            } else if (rData.status == 'Success' && rData.data?.isRiskMinPresent == true) {
                Swal.fire({
                    title: 'Pending Risk Purchase Items Detected',
                    html: `
<div style="text-align: left; font-size: 14px; line-height: 1.6">
  <p>
    One or more <strong>risk purchase items</strong> have been pending for more
    than <strong>${rData.data?.risksettingsMinnofdays} days</strong>.
  </p>

  <p style="margin-top: 12px">
    This is an <strong>early warning notification</strong> indicating that these
    items are approaching the configured processing limit.
  </p>

  <p style="margin-top: 12px">
    Please review and process the pending risk purchase items as soon as
    possible to avoid delays or administrative restrictions.
  </p>

  <p style="margin-top: 12px">
    If no action is taken before
    <strong>${rData.data?.risksettingsMaxnofdays} days</strong>, login access
    may be restricted based on system risk settings.
  </p>
</div>
`,
                    icon: 'warning',
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    allowEnterKey: false,
                    showCancelButton: true,
                    confirmButtonText: 'View Items',
                    cancelButtonText: 'Cancel',
                    reverseButtons: true,
                    focusCancel: true,
                    customClass: { popup: 'swal-wide' },
                }).then((result) => {
                    if (result.isConfirmed) {
                        this.router.navigate(['/access-module/report/risk-purchase-list']);
                    } else {
                        
                    }
                });
            }
        });
    }
    staffLogout() {
        localStorage.clear();
        sessionStorage.clear();
        this.cookieService.delete('AUTH_TOKEN', '/');
        this.appSetting.createToast('warning', 'Logged out successfully');
        this.router.navigate(['']).then(() => {
            window.location.reload();
        });
    }
    ngOnInit(): void {
        this.authService.get_organization_details().subscribe((rData) => {
            if (rData.status != 'success' && rData.statusCode == 1003) {
                this.isLoading = false;
                setTimeout(() => {
                    Swal.fire({
                        title: 'Create Organization!',
                        text: "You haven't created an organization yet. Can we proceed with creating one?",
                        imageUrl: '/assets/images/orgicon.png',
                        imageWidth: 200,
                        imageHeight: 200,
                        imageAlt: 'Custom image',
                        confirmButtonText: 'OK',
                        padding: '2em',
                        customClass: {
                            popup: 'sweet-alert-popup',
                        },
                    }).then((result) => {
                        if (result.value) {
                            this.router.navigate(['/access-module/settings/organization-create']);
                        }
                    });
                }, 500);
            } else {
                const orgId = btoa(btoa(btoa(rData.data.organisationId)));
                this.companyList = rData.data.organisationCompanys;
                this.isLoading = false;
            }
        });
    }
}
