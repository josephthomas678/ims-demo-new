import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { debounceTime, Subject, switchMap } from 'rxjs';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-customer-list',
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.css']
})
export class CustomerListComponent implements OnInit {

  userRoleLevel: number = 1;
  companyList: any[] = [];
  customerList: any[] = [];
  loadFlag: boolean = true;
  totalRows: number = 0;
  selectedCompanyId: string = '0';
  searchSubject = new Subject<string>();

  customerFilterParams = {
    'companyId': '',
    'customerName': '',
    'status': '',
    'creditType': '',
    'page': 1,
    'size': 20
  }

  cols: any[] = [
    { field: 'customerName', title: 'Name' },
    { field: 'customerCountry', title: 'Country' },
    { field: 'customerContacts', title: 'Contact' },
    { field: 'customerCreditLimit', title: 'Credit Limit', headerClass: "right-data" },
    // { field: 'customerCreditUtilization', title: 'Credit Utilization', headerClass: "right-data" },
    // { field: 'customerCreditBalance', title: 'Credit Balance', headerClass: "right-data" },
    { field: 'customerPeriod', title: 'Credit Period', headerClass: "justify-center" },
    { field: 'customerCreditType', title: 'Credit Type' },
    { field: 'status', title: 'Active / Inactive', template: 'custstatusFlag' },
    { field: 'customerType', title: ' Customer Type' },
  ];

  constructor(
    private router: Router,
    private service: PostAuthService,
    private appService: AppService
  ) {
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.customerFilterParams.companyId = this.selectedCompanyId;
      this.filteredCustomerList();
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.customerFilterParams.companyId = this.selectedCompanyId.toString();
      this.filteredCustomerList();
    } else {
      this.getAllCompanyList();
      this.filteredCustomerList();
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
    this.searchSubject
      .pipe(debounceTime(400))
      .subscribe(() => {
        this.filteredCustomerList();
      });
    const canEdit = this.hasPermission(35, 'featureEditFlag');
    const canDelete = this.hasPermission(35, 'featureRemoveFlag');
    if (canEdit || canDelete) {
      this.cols.push({
        field: 'action',
        title: 'Action',
        sort: false,
        headerClass: 'justify-center'
      });
    }
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
      }
    });
  }

  searchCustomer() {
    this.searchSubject.next(this.customerFilterParams.customerName);
  }

  filteredCustomerList() {
    this.loadFlag = true;
    this.service.customer_list(this.customerFilterParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.totalRows = rData.data.totalElements;
        this.customerList = rData.data.content.map((customer: any) => {
          return {
            ...customer,
            customerName: customer.customerType == 1
              ? customer.customerCompanyName
              : customer.customerContactName,
            customerCountry: customer.customerCountry?.countryName || "-",
            customerContacts: customer.customerCountryCode + customer.customerContactNumber,
            customerPeriod: customer.customerPaymentTerms != null ? customer.customerPaymentTerms.paymentTermsDueDays + " Days" : "-",
            customerCreditBalance: customer.customerIscredit
              ? customer.customerCreditLReached != null ? (customer.customerCreditLimit - customer.customerCreditLReached) : 0 : 0,
            status: customer.customerStatusFlag,
            customerCreditType: customer.customerIscredit === true,
            customerType: customer.customerType,
            customerCreditLimit: customer.customerIscredit ? customer.customerCreditLimit : 0,
            customerCreditUtilization: customer.customerIscredit ? customer.customerCreditLReached != null ? customer.customerCreditLReached : 0 : 0,
          };
        });
        this.loadFlag = false;
      } else {
        this.appService.createToast('Some error occurred, please try again', 'danger');
        this.loadFlag = false;
      }
    })
  }

  navigateToCustomer(value: any) {
    this.router.navigate(['/access-module/sales/customer-list/customer-create'], { queryParams: { param: btoa(btoa(value)) } });
  }

  changeServer(data: any) {
    this.customerFilterParams.page = data.current_page;
    this.customerFilterParams.size = data.pagesize;
    this.filteredCustomerList();
  }
}