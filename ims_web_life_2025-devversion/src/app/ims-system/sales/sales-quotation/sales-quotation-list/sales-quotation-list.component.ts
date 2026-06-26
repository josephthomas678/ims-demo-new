import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import Swal from 'sweetalert2';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FlatpickrOptions } from 'ng2-flatpickr';

@Component({
    selector: 'app-sales-quotation-list',
    templateUrl: './sales-quotation-list.component.html',
    styleUrls: ['./sales-quotation-list.component.css'],
})

export class SalesQuotationListComponent implements OnInit {

    salesorderCalendarform!: FormGroup;
    salesorderCalendar: FlatpickrOptions;
    isWildcardSearch: boolean = false;
    quotationList: any[] = [];
    userList: any[] = [];
    customerList: any[] = [];
    templateList: any[] = [];
    itemsLoad: boolean = true;
    companySmtpHost: string = '';
    companySmtpPort: string = '';
    defaultDate: string = '';
    userRoleLevel: number = 1;
    selectedCompanyId: string = '0';
    selectedBranchId: string = '0';
    totalRows: number = 0;
    companyList: any;
    branchList: any;
    salesmanList: any;

    cols: any[] = [
        { field: 'salesquotationNumber', title: 'Quotation Number' },
        { field: 'salesquotationCustomer', title: 'Customer Name' },
        { field: 'salesquotationTotal', title: 'Total' },
        { field: 'salesquotationCreatedOn', title: 'Created On' },
        { field: 'salesquotationCreatedBy', title: 'Created By' },
        { field: 'salesquotationStatus', title: 'Quotation Status', template: 'salesStatus', headerClass: 'justify-start' },
        { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
    ];

    filterParams = {
        companyId: '',
        branchId: '',
        status: '',
        startDate: '',
        endDate: '',
        customerName: '',
        customerId: null,
        orderNumber: '',
        createdby: '',
        isWildcardSearch: false,
        page: 1,
        size: 20,
    };

    constructor(
        private router: Router,
        private service: PostAuthService,
        public fb: FormBuilder,
        private appService: AppService
    ) {
        this.getAllCompanyList();
        const today = new Date();
        const thirtyDaysEarlier = new Date();
        thirtyDaysEarlier.setDate(today.getDate() - 30);
        const formatDate = (date: Date): string => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };
        this.salesorderCalendarform = this.fb.group({
            date3: [`${formatDate(thirtyDaysEarlier)} to ${formatDate(today)}`],
        });
        this.salesorderCalendar = {
            defaultDate: (this.defaultDate = `${formatDate(thirtyDaysEarlier)} to ${formatDate(today)}`),
            dateFormat: 'Y-m-d',
            mode: 'range',
            position: 'auto left',
        };
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.filterParams.companyId = this.selectedCompanyId;
            this.filterParams.branchId = this.selectedBranchId;
            this.getSalesQuotationListByFilter();
        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.companyList = JSON.parse(atob(atob(localStorage.getItem('userCompanies') || '')));
            this.companyList = this.companyList.map((element: any) => {
                return {
                    companyId: element.userCompanyMasterId?.companyId.toString(),
                    companyName: element.userCompanyMasterId?.companyName,
                };
            });
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.filterParams.companyId = this.selectedCompanyId.toString();
            this.DateFilter(this.defaultDate, true);
            this.onCompanyChange(this.selectedCompanyId);
            this.getSalesQuotationListByFilter();
        } else {
            this.getSalesQuotationListByFilter();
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

    ngOnInit() {
        const userRoleRaw = localStorage.getItem('userRole') || '';
        let userRole: any = {};
        try {
            userRole = JSON.parse(atob(atob(userRoleRaw)));
            this.userRoleLevel = userRole.roleLevelFlag;
        } catch (e) {
            this.userRoleLevel = 0;
        }
        this.getAllCompanyList();
        this.getAllUserList();
        this.getAllEmailTemplateList(this.selectedCompanyId);
    }

    toUpperCase(text: string): string {
        return text.toUpperCase();
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    }

    toCamelCase(value: string): string {
        return value
            .toLowerCase()
            .split(' ')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    DateFilter(event: any, type = false) {
        const value = !type ? event.target.value : event;
        const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
        if (startDate && endDate) {
            this.filterParams['startDate'] = startDate;
            this.filterParams['endDate'] = endDate;
        } else if (startDate) {
            this.filterParams['startDate'] = startDate;
            this.filterParams['endDate'] = startDate;
        }
        if (!type) this.getSalesQuotationListByFilter();
    }

    changeServer(data: any) {
        this.filterParams.page = data.current_page;
        this.filterParams.size = data.pagesize;
        this.getSalesQuotationListByFilter();
    }

    getAllCompanyList() {
        this.service.getCompanyList().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.companyList = rData.data;
                if (this.userRoleLevel == 5 || this.userRoleLevel == 1 || this.userRoleLevel == 4) {
                    this.filterParams.companyId = this.selectedCompanyId;
                } else {
                    this.filterParams.companyId = rData.data[0].companyId;
                }
                this.onCompanyChange(this.filterParams.companyId, true);
                this.getDatasForPurchase();
                this.DateFilter(this.defaultDate, true);
                // this.getSalesQuotationListByFilter();
            }
        });
    }

    getCustomer(company_id: any) {
        this.service
            .getCustomerListByCompanyId({ companyId: this.selectedCompanyId })
            .subscribe((rData) => {
                if (rData.status == "Success") {
                    this.customerList = rData.data
                        .filter((customer: any) => customer.customerStatusFlag === false)
                        .map((customer: any) => {
                            const customerName =
                                customer.customerType === 1
                                    ? this.toUpperCase(customer.customerCompanyName)
                                    : this.toUpperCase(customer.customerContactName);
                            return {
                                ...customer,
                                customerId: customer.customerId,
                                customerName: `${customerName}`,
                            };
                        });
                }
            });
    }

    getDatasForPurchase() {
        this.service.getDatasForPurchase({ company_id: -1 }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.salesmanList = rData.data.userList.map((item: any) => {
                    return {
                        ...item,
                        userId: item.userId,
                        userNameView: this.toUpperCase(item.userName),
                    };
                });
            }
        });
    }

    onCompanyChange(companyID: any, triggerFilter: boolean = false) {
        this.filterParams.branchId = '';
        this.branchList = [];
        this.service.getBranchListByCompany({ companyId: companyID }).subscribe((rData) => {
            if (rData.status == 'Success' && rData.data?.length > 0) {
                this.branchList = [{ branchId: 0, branchName: 'All Branches' }, ...rData.data];
                if (triggerFilter) {
                    this.handleFilterSalesRequest(this.filterParams);
                }
            } else {
                this.appService.createToast('No Branch is created for the selected company', 'warning');
                this.filterParams.branchId = '';
                this.branchList = [];
            }
        });
        this.getCustomer(companyID);
    }

    onBranchChange($event: any) {
        this.filterParams.branchId = $event;
    }

    getAllUserList() {
        this.service.get_user_list().subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.userList = rData.data;
            }
        });
    }

    // getAllQuotationList() {
    //   this.service.getAllQuotationList().subscribe((rData: any) => {
    //     if (rData.status === 'Success') {
    //       const smtpSource = rData.data.find((quote: any) =>
    //         quote.companySmtpHost || quote.salesquotationCompany?.companySmtpHost
    //       );
    //       if (smtpSource) {
    //         this.companySmtpHost = smtpSource.companySmtpHost || smtpSource.salesquotationCompany?.companySmtpHost;
    //         this.companySmtpPort = smtpSource.companySmtpPort || smtpSource.salesquotationCompany?.companySmtpPort;
    //       }
    //       this.quotationList = rData.data.map((quote: any) => {
    //         return {
    //           ...quote,
    //           salesquotationNumber: quote.salesquotationNumber,
    //           salesquotationCustomer: this.toCamelCase(quote.salesquotationCustomer.customerCompanyName ? quote.salesquotationCustomer.customerCompanyName : quote.salesquotationCustomer.customerContactName),
    //           salesquotationCreatedOn: this.formatDate(quote.salesquotationCreatedOn),
    //           salesquotationCreatedBy: this.userList.find((item: any) => item.userId === quote.salesquotationCreatedBy).userName,
    //           salesquotationStatus: quote.salesquotationStatus == 0 ? "DRAFT" : "FINALIZED",
    //         };
    //       });
    //       this.itemsLoad = false;
    //     } else {
    //       this.appService.createToast('Some error occurred', 'danger');
    //     }
    //   });
    // }

    getSalesQuotationListByFilter() {
        this.itemsLoad = true;
        this.service.getSalesQuotationListByFilter(this.filterParams).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.totalRows = rData.data.totalElements;
                const smtpSource = rData.data.content.find((quote: any) => quote.companySmtpHost || quote.salesquotationCompany?.companySmtpHost);
                if (smtpSource) {
                    this.companySmtpHost = smtpSource.companySmtpHost || smtpSource.salesquotationCompany?.companySmtpHost;
                    this.companySmtpPort = smtpSource.companySmtpPort || smtpSource.salesquotationCompany?.companySmtpPort;
                }
                this.quotationList = rData.data.content.map((quote: any) => {
                    const total = quote.salesquotationTotal ?? 0;
                    const vat = quote.salesquotationVAT ?? 0;
                    return {
                        ...quote,
                        salesquotationNumber: quote.salesquotationNumber,
                        salesquotationCustomer: this.toCamelCase(
                            quote.salesquotationCustomer.customerCompanyName
                                ? quote.salesquotationCustomer.customerCompanyName
                                : quote.salesquotationCustomer.customerContactName
                        ),
                        salesquotationTotal: (total + vat).toFixed(2),
                        salesquotationCreatedOn: this.formatDate(quote.salesquotationCreatedOn),
                        salesquotationCreatedBy:
                            this.userList.find((item: any) => item.userId === quote.salesquotationCreatedBy)?.userName || ' - ',
                        salesquotationStatus: quote.salesquotationStatus == 0 ? 'DRAFT' : 'FINALIZED',
                    };
                });
                this.itemsLoad = false;
            } else {
                this.appService.createToast('Some error occurred', 'danger');
                this.itemsLoad = false;
            }
        });
    }

    handleFilterSalesRequest(eventData: any): void {
        if (eventData) {
            this.filterParams = {
                companyId: eventData.companyId ? eventData.companyId : this.userRoleLevel == 5 ? this.selectedCompanyId : this.companyList[0]['companyId'],
                branchId: eventData.branchId ? eventData.branchId : this.userRoleLevel == 5 ? this.selectedBranchId : this.branchList[0]['branchId'],
                status: eventData.status,
                createdby: eventData.createdby,
                customerId: eventData.customerId,
                customerName: eventData.customerName,
                startDate: eventData.startDate,
                endDate: eventData.endDate,
                orderNumber: eventData.orderNumber,
                isWildcardSearch: this.isWildcardSearch,
                page: 1,
                size: 20,
            };
            this.getSalesQuotationListByFilter();
        }
    }

    createSalesQuotation() {
        this.router.navigate(['/access-module/sales/sales-quotation-list/sales-quotation-create']);
    }

    editSalesQuotation(value: any) {
        const encryptedSalesQuotationId = CryptoJS.AES.encrypt(String(value.salesquotationId), environment.secret_key).toString();
        this.router.navigate(['/access-module/sales/sales-quotation-list/sales-quotation-create'], {
            queryParams: { salesquotationId: encryptedSalesQuotationId },
        });
    }

    getAllEmailTemplateList(companyId: any) {
        this.service.getAllEmailTemplate({ emailTempSourceType: 2, "companyId": companyId }).subscribe((rData: any) => {
            if (rData.data && rData.data.length > 0) {
                this.templateList = rData.data.filter((template: any) => template.emailTempSourceType === 2);
            }
        });
    }

    navigatetoEmail(value: any) {
        if (this.templateList.length != 0) {
            if (!this.companySmtpHost || !this.companySmtpPort) {
                this.appService.createToast("Please fill all the Company's SMTP details before proceeding to mail.", 'error');
            } else {
                if (!value.salesquotationId) {
                    console.error('Error: salesquotationId is undefined or null.');
                }
                try {
                    const encryptedsalesquotationId = CryptoJS.AES.encrypt(String(value.salesquotationId), environment.secret_key).toString();
                    this.router.navigate(['/access-module/sales/email-quote'], {
                        queryParams: { salesquotationId: encryptedsalesquotationId },
                    });
                } catch (error) {
                    console.error('Encryption error:', error);
                    this.appService.createToast('Encryption failed.', 'error');
                }
            }
        } else {
            Swal.fire({
                icon: 'warning',
                title: 'No Email Templates',
                text: 'No email templates are available for quote emails. Please define at least one before proceeding.',
                confirmButtonText: 'OK',
                padding: '2em',
                customClass: { popup: 'sweet-alert-popup' },
            });
        }
    }

    printView(salesQuotation: any): void {
        salesQuotation.isPrinting = true;
        const printSettings = {
            companyId: this.filterParams.companyId,
            orderId: salesQuotation.salesquotationId,
            printType: 0,
            isitemNumberFlag: false,
            isRemoveSpecialCharaAllowed: false,
            isitemTypeFlag: false,
            isbrandFlag: false,
        };
        this.service.salesQuotationPrint(printSettings).subscribe({
            next: (response: any) => {
                const blob = response.body || response;
                const contentDisposition = response.headers?.get('Content-Disposition') || '';
                let fileName = salesQuotation.salesquotationNumber.toUpperCase();
                const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
                if (fileNameMatch && fileNameMatch[1]) {
                    fileName = fileNameMatch[1];
                }
                const url = window.URL.createObjectURL(blob);
                const pdfWindow = window.open(url, '_blank');
                if (pdfWindow) {
                    pdfWindow.onload = () => {
                        pdfWindow.print();
                        salesQuotation.isPrinting = false;
                    };
                } else {
                    salesQuotation.isPrinting = false;
                }
                const link = document.createElement('a');
                link.href = url;
                link.download = fileName;
                link.style.display = 'none';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            },
            error: () => {
                salesQuotation.isPrinting = false;
            }
        });
    }

    downloadView(salesQuotation: any): void {
        salesQuotation.isDownloading = true;
        const printSettings = {
            companyId: this.filterParams.companyId,
            orderId: salesQuotation.salesquotationId,
            printType: 1,
            isitemNumberFlag: false,
            isRemoveSpecialCharaAllowed: false,
            isitemTypeFlag: false,
            isbrandFlag: false,
        };
        this.service.salesQuotationPrint(printSettings).subscribe((blob) => {
            salesQuotation.isDownloading = false;
            const fileName = salesQuotation.salesquotationNumber.toUpperCase();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            a.click();
            window.URL.revokeObjectURL(url);
        });
    }
}
