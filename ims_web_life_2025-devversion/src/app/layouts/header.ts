import { Component } from '@angular/core';
import { Store } from '@ngrx/store';
import { Router, NavigationEnd } from '@angular/router';
import { AppService } from '../service/app.service';
import { animate, style, transition, trigger } from '@angular/animations';
import { TranslateService } from '@ngx-translate/core';
import { CookieService } from 'ngx-cookie-service';

@Component({
    moduleId: module.id,
    selector: 'header',
    templateUrl: './header.html',
    animations: [
        trigger('toggleAnimation', [
            transition(':enter', [style({ opacity: 0, transform: 'scale(0.95)' }), animate('100ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))]),
            transition(':leave', [animate('75ms', style({ opacity: 0, transform: 'scale(0.95)' }))]),
        ]),
    ],
})

export class HeaderComponent {
    store: any;
    menu = "collapsible-vertical";
    userRoleFeatures: any;
    notifications: any = [];
    userName: string = "";
    userEmail: string = "";
    userRole: any;
    allowedCompanies: any[] = [];
    allowedBranches: any[] = [];
    activeDropdown: string[] = [];
    selectedCompanyId: number = 0;
    selectedCompany: string = '';
    selectedBranchId: number = 0;
    selectedBranch: string = '';
    selectedCompanyLogo: string = '';
    userRoleLevel: number = 1;
    userType:number = 0;
    constructor(
        private cookieService: CookieService,
        public translate: TranslateService,
        public storeData: Store<any>,
        public router: Router,
        private appSetting: AppService,
    ) {
        this.initStore();
        this.userName = atob(atob(atob(localStorage.getItem('userName') || '{}')));
        this.userEmail = atob(atob(atob(localStorage.getItem('userEmail') || '')));
        this.userRole = localStorage.getItem('userRole')?JSON.parse(atob(atob(localStorage.getItem('userRole') || ''))):'';
        const encodedCompanyId = localStorage.getItem('userType');
            if(encodedCompanyId){
            this.userType = Number(atob(atob(encodedCompanyId)));
            }else{
                this.userType = 0;
            }
        if (this.userRole.roleLevelFlag == 5) {
            this.allowedBranches = localStorage.getItem("userBranches")?JSON.parse(atob(atob(localStorage.getItem("userBranches") || ''))):'';
            if (this.allowedBranches.length > 0) {
                this.selectedBranch = this.allowedBranches[0].userBranchMasterId.branchName;
                this.selectedCompany = this.allowedBranches[0].userBranchMasterId.branchCompany.companyName;
                this.selectedBranchId = this.allowedBranches[0].userBranchMasterId.branchId;
                localStorage.setItem("selectedBranchId", btoa(btoa(btoa(this.selectedBranchId.toString()))));
            }
        } else if (this.userRole.roleLevelFlag == 1 || this.userRole.roleLevelFlag == 4) {
            this.allowedCompanies = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
            this.allowedCompanies = this.allowedCompanies.map((element: any) => {
                return {
                    companyId: element.userCompanyMasterId?.companyId,
                    companyName: element.userCompanyMasterId?.companyName,
                };
            });
            if (localStorage.getItem('selectedCompanyId')) {
                this.selectedCompanyId = Number(atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}'))));
                this.selectedCompany = this.allowedCompanies.filter(item => item.companyId == this.selectedCompanyId)[0].companyName;
            } else if (this.selectedCompanyId == 0) {
                this.selectedCompany = this.allowedCompanies[0].companyName;
                this.selectedCompanyId = this.allowedCompanies[0].companyId;
                localStorage.setItem("selectedCompanyId", btoa(btoa(btoa(this.selectedCompanyId.toString()))));
            }
        }
    }

    async initStore() {
        this.storeData
            .select((d) => d.index)
            .subscribe((d) => {
                this.store = d;
            });
    }

    ngOnInit() {
        this.setActiveDropdown();
        this.router.events.subscribe((event) => {
            if (event instanceof NavigationEnd) {
                this.setActiveDropdown();
            }
        });
        const encodedCompanyId = localStorage.getItem('selectedCompanyId');
        this.selectedCompanyId = encodedCompanyId
            ? Number(atob(atob(atob(encodedCompanyId))))
            : 0;
        const userRoleRaw = localStorage.getItem('userRole') || '';
        let userRole: any = {};
        try {
            userRole = JSON.parse(atob(atob(userRoleRaw)));
            this.userRoleLevel = userRole.roleLevelFlag;
        } catch (e) {
            this.userRoleLevel = 0;
        }
        if (this.userRoleLevel == 5) {
            this.allowedBranches = JSON.parse(atob(atob(localStorage.getItem("userBranches") || '')));
            if (this.allowedBranches.length > 0) {
                this.selectedCompanyLogo = this.allowedBranches[0].userBranchMasterId.branchCompany.companyLogoUrl;
            }
        } else if (this.userRoleLevel === 1 || this.userRoleLevel === 4) {
            const companies = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
            if (Array.isArray(companies)) {
                const matchedCompany = companies.find((c: any) =>
                    c?.userCompanyMasterId?.companyId?.toString() === this.selectedCompanyId.toString()
                );
                if (matchedCompany) {
                    this.selectedCompanyLogo = matchedCompany.userCompanyMasterId.companyLogoUrl;
                }
            }
        }
    }

    selectCompany(company: any): void {
        this.selectedCompany = company.companyName;
        this.selectedCompanyId = company.companyId;
        localStorage.setItem("selectedCompanyId", btoa(btoa(btoa(this.selectedCompanyId.toString()))));
        this.appSetting.createToast('Company Changed!', 'success');
        window.location.reload();
    }

    toggleMobileMenu() {
        if (window.innerWidth < 1024) {
            this.storeData.dispatch({ type: 'toggleSidebar' });
        }
    }

    setActiveDropdown() {
        const selector = document.querySelector('ul.horizontal-menu a[routerLink="' + window.location.pathname + '"]');
        if (selector) {
            selector.classList.add('active');
            const all: any = document.querySelectorAll('ul.horizontal-menu .nav-link.active');
            for (let i = 0; i < all.length; i++) {
                all[0]?.classList.remove('active');
            }
            const ul: any = selector.closest('ul.sub-menu');
            if (ul) {
                let ele: any = ul.closest('li.menu').querySelectorAll('.nav-link');
                if (ele) {
                    ele = ele[0];
                    setTimeout(() => {
                        ele?.classList.add('active');
                    });
                }
            }
        }
    }

    removeNotification(value: number) {
        // this.notifications = this.notifications.filter((d) => d.id !== value);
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

    changeMenuOrientation() {
        if (this.menu == "collapsible-vertical") {
            this.menu = "horizontal"
        } else {
            this.menu = "collapsible-vertical"
        }
        this.storeData.dispatch({ type: 'toggleMenu', payload: this.menu })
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

    customerLogout() {
        localStorage.clear();
        sessionStorage.clear();
        this.cookieService.delete('AUTH_TOKEN', '/');
        this.appSetting.createToast('warning', 'Logged out successfully');
        this.router.navigate(['customer-portal']).then(() => {
            window.location.reload();
        });
    }

    toggleAccordionDashboard(name: string, parent?: string) {
        if (this.activeDropdown.includes(name)) {
            this.activeDropdown = this.activeDropdown.filter((d) => d !== name);
        } else {
            this.activeDropdown.push(name);
        }
        this.router.navigate(['/#/access-module/user-dash']);
    }
}
