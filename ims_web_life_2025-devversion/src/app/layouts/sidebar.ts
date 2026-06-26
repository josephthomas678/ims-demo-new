import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { TranslateService } from '@ngx-translate/core';
import { slideDownUp } from '../shared/animations';

@Component({
    moduleId: module.id,
    selector: 'sidebar',
    templateUrl: './sidebar.html',
    animations: [slideDownUp],
})

export class SidebarComponent {

    active = false;
    store: any;
    activeDropdown: string[] = [];
    allowedCompanies: any[] = [];
    allowedBranches: any[] = [];
    userRoleFeatures: any;
    selectedCompanyId: string = '0';
    selectedCompanyLogo: string = '';
    userRoleLevel: number = 1;
    userType:number = 0;
    constructor(
        public translate: TranslateService,
        public storeData: Store<any>, public router: Router
    ) {
        const encodeduserTypeId = localStorage.getItem('userType');
            console.log("---------this-------",localStorage.getItem("userType"))
            if(encodeduserTypeId){
            this.userType = Number(atob(atob(encodeduserTypeId)));
            console.log("---------this-------",this.userType)
            }else{
                this.userType = 0;
            }
        this.initStore();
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
        const encodedCompanyId = localStorage.getItem('selectedCompanyId');
        this.selectedCompanyId = encodedCompanyId
            ? atob(atob(atob(encodedCompanyId)))
            : '0';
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

    setActiveDropdown() {
        const selector = document.querySelector('.sidebar ul a[routerLink="' + window.location.pathname + '"]');
        if (selector) {
            selector.classList.add('active');
            const ul: any = selector.closest('ul.sub-menu');
            if (ul) {
                let ele: any = ul.closest('li.menu').querySelectorAll('.nav-link') || [];
                if (ele.length) {
                    ele = ele[0];
                    setTimeout(() => {
                        ele.click();
                    });
                }
            }
        }
    }

    toggleMobileMenu() {
        if (window.innerWidth < 1024) {
            this.storeData.dispatch({ type: 'toggleSidebar' });
        }
    }

    toggleAccordion(name: string, parent?: string) {
        if (this.activeDropdown.includes(name)) {
            this.activeDropdown = this.activeDropdown.filter((d) => d !== name);
        } else {
            this.activeDropdown.push(name);
        }
    }

    toggleAccordionDashboard(name: string, parent?: string) {
        if (this.activeDropdown.includes(name)) {
            this.activeDropdown = this.activeDropdown.filter((d) => d !== name);
        } else {
            this.activeDropdown.push(name);
        }
        this.router.navigate(['/access-module/user-dash']);
    }

    toggleAccordioncustomerDashboard(name: string, parent?: string) {
        if (this.activeDropdown.includes(name)) {
            this.activeDropdown = this.activeDropdown.filter((d) => d !== name);
        } else {
            this.activeDropdown.push(name);
        }
        this.router.navigate(['/access-module/customer-dash']);
    }
}
