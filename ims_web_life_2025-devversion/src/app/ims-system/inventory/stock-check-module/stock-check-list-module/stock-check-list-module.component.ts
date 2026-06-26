import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-stock-check-list-module',
    templateUrl: './stock-check-list-module.component.html',
    styleUrls: ['./stock-check-list-module.component.css'],
})

export class StockCheckListModuleComponent implements OnInit {

    IsactivestockcheckFlag: boolean = false;
    userRoleLevel: any;
    selectedCompanyId: any;
    filteredList: any[] = [];
    companyList = [];
    branchList = [];

    filterParams = {
        companyId: '',
        branchId: null,
    };

    cols: any[] = [
        { field: 'stockcheckNumber', title: 'SC Number' },
        { field: 'binRange', title: 'Bin Range' },
        { field: 'stockcheckStockQuantity', title: 'Total Qty' },
        { field: 'totalQtyVar', title: 'Total Qty Variation %' },
        { field: 'stockcheckValue', title: 'Total Value' },
        { field: 'totalQtyVar', title: 'Total Value Variation %' },
        { field: 'createdBy', title: 'Created By' },
        { field: 'stockcheckCreatedOn', title: 'Created On' },
        { field: 'stockcheckStatus', title: 'Status', template: 'stockcheckStatus', headerClass: 'justify-start' }
    ];

    constructor(
        private router: Router,
        private service: PostAuthService
    ) {
        // const userRoleData = localStorage.getItem('userRole') || '';
        // const userRole = userRoleData ? JSON.parse(atob(atob(userRoleData))) : {};
       
        const hasPreviousFilter = !!sessionStorage.getItem('filteredsalesInvoiceListParams');
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.filterParams.companyId =  this.selectedCompanyId;
            this.getstockcheckMasterItems()
            // this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));

        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.companyList = JSON.parse(atob(atob(localStorage.getItem('userCompanies') || '')));
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.filterParams.companyId =  this.selectedCompanyId;
            this.getstockcheckMasterItems()

        }else{
            this.filterParams.companyId =  this.selectedCompanyId;
            this.getstockcheckMasterItems()
        }
    }

    hasPermission(featureId: number, action: string): boolean {
        if (this.userRoleLevel === 1) {
            return true;
        }
        const userPermissions = JSON.parse(localStorage.getItem('userPermissions') || '{}');
        if (!userPermissions[featureId]) return false;
        return userPermissions[featureId][action] === true;
    }

    ngOnInit(): void {
        const userRoleRaw = localStorage.getItem('userRole') || '';
        let userRole: any = {};
        try {
            userRole = JSON.parse(atob(atob(userRoleRaw)));
            this.userRoleLevel = userRole.roleLevelFlag;
        } catch (e) {
            this.userRoleLevel = 0;
        }
        const canEdit = this.hasPermission(27, 'featureViewFlag');
        if (canEdit) {
            this.cols.push({
                field: 'action',
                title: 'Action',
                sort: false,
                headerClass: 'justify-center'
            });
        }
    }

    generateCount() {
        const encryptedscId = CryptoJS.AES.encrypt(String(0), environment.secret_key).toString();
        const activeTab = CryptoJS.AES.encrypt(String(1), environment.secret_key).toString();
        this.router.navigate(['/access-module/inventory/stock-check-module'], { queryParams: { stockcheckId: encryptedscId, activeTab: activeTab } });
    }

    viewStockCheckDetails(stockCheck: any, activeTab: any) {
        if (activeTab == 2) {
            const encryptedscId = CryptoJS.AES.encrypt(String(stockCheck.stockcheckId), environment.secret_key).toString();
            const activeTab = CryptoJS.AES.encrypt(String(2), environment.secret_key).toString();
            this.router.navigate(['/access-module/inventory/stock-check-module'], { queryParams: { stockcheckId: encryptedscId, activeTab: activeTab } });
        } else if (activeTab == 3) {
            const encryptedscId = CryptoJS.AES.encrypt(String(stockCheck.stockcheckId), environment.secret_key).toString();
            const activeTab = CryptoJS.AES.encrypt(String(3), environment.secret_key).toString();
            this.router.navigate(['/access-module/inventory/stock-check-module'], { queryParams: { stockcheckId: encryptedscId, activeTab: activeTab } });
        } else if (activeTab == 4) {
            const encryptedscId = CryptoJS.AES.encrypt(String(stockCheck.stockcheckId), environment.secret_key).toString();
            const activeTab = CryptoJS.AES.encrypt(String(4), environment.secret_key).toString();
            this.router.navigate(['/access-module/inventory/stock-check-module'], { queryParams: { stockcheckId: encryptedscId, activeTab: activeTab } });
        } else if (activeTab == 6) {
            const encryptedscId = CryptoJS.AES.encrypt(String(stockCheck.stockcheckId), environment.secret_key).toString();
            const activeTab = CryptoJS.AES.encrypt(String(4), environment.secret_key).toString();
            this.router.navigate(['/access-module/inventory/stock-check-view'], { queryParams: { stockcheckId: encryptedscId, activeTab: activeTab } });
        } else {
            const encryptedscId = CryptoJS.AES.encrypt(String(stockCheck.stockcheckId), environment.secret_key).toString();
            this.router.navigate(['/access-module/inventory/stock-talking-variation-module'], { queryParams: { stockcheckId: encryptedscId } });
        }
    }

    getAllCompanyList() {
        this.service.getCompanyList().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.companyList = rData.data;
                this.filterParams['companyId'] = this.companyList[0]['companyId'];
                this.onCompanyChange(this.filterParams['companyId']);
                this.getstockcheckMasterItems();
            }
        });
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    }

    getstockcheckMasterItems() {
        this.service.getstockcheckMasterItems(this.filterParams).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.IsactivestockcheckFlag = rData.data[0].isactivestockcheckFlag;
                this.filteredList = rData.data.map((stockcheckData: any) => {
                    return {
                        ...stockcheckData,
                        binRange: stockcheckData.stockcheckBinfrom + '-' + stockcheckData.stockcheckBinto,
                        totalQtyVar: '',
                        stockcheckCreatedOn: this.formatDate(stockcheckData.stockcheckCreatedOn),
                    };
                });
            }
        });
    }

    onCompanyChange(companyID: any) {
        this.service.getBranchListByCompany({ companyId: companyID }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.branchList = rData.data;
                this.filterParams['branchId'] = this.branchList[0]['branchId'];
            }
        });
    }

    deleteStockCheck(value:any){
        console.log("------value-------",value);
    Swal.fire({
      icon: 'warning',
      title: 'Delete this stock check?',
      text: "The changes may not be saved and redirect to stock check management. Do you want to proceed?",
      showCancelButton: true,
      confirmButtonText: 'DELETE',
      cancelButtonText: 'CANCEL',
      reverseButtons: true,
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup',
      },
    }).then((result: any) => {
      if (result.value) {
        this.service.deleteStockCheck({ "stockcheckId": value.stockcheckId }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.filteredList = [];
                this.getstockcheckMasterItems();
            }
        });
      }
    });

    }
}
