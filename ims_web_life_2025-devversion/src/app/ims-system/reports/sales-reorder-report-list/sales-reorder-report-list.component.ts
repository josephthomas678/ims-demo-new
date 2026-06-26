import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';
import { saveAs } from 'file-saver';
import * as ExcelJS from 'exceljs';
import { ModalComponent } from 'angular-custom-modal';
import { SharedDataService } from 'src/app/service/shared-data.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
@Component({
    selector: 'app-sales-reorder-report-list',
    templateUrl: './sales-reorder-report-list.component.html',
    styleUrls: ['./sales-reorder-report-list.component.css']
})
export class SalesReorderReportListComponent {

    @ViewChild('GenerateReportModal') GenerateReportModal!: ModalComponent;
    generateReportForm!: FormGroup;
    userRoleLevel: number = 1;
    defaultDate: any;
    companyList: any[] = [];
    branchList: any[] = [];
    lockedList: any[] = [];
    brandList: any[] = [];
    itemsLoad: boolean = true;
    generateFlag: boolean = false;
    SaleDataCalendarform!: FormGroup;
    SaleDataCalendar: FlatpickrOptions;
    attributeForm: FormGroup | undefined;
    filteredsalesreorderList: any[] = [];
    searchTerm: { [key: string]: string } = {};
    searchResults: { [key: string]: any[] } = {};
    filteredSalesDataParams = {
        companyId: '',
        branchId: '0',
        saleDataMode: 1,
        startDate: '',
        endDate: '',
        itemNumber: '',
        brand: null,
        type: null,
    };
    cols: any[] = [
        { field: 'salesReorderNumber', title: ' ReOrder Number' },
        { field: 'dateRange', title: 'Date' },
        { field: 'salesReorderLeadTime', title: 'Lead Time ' },
        { field: 'salesReorderReviewPeriod', title: 'Review Period' },
        { field: 'createdUser', title: 'Report Created By' },
        { field: 'salesReorderCreatedOn', title: 'Created On' },
        { field: 'salesReorderStatus', title: 'Status', template: 'salesReorderStatus', headerClass: 'justify-start' },
        { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
    ];
    isSubmitForm: boolean = false;

    constructor(
        public fb: FormBuilder,
        public appService: AppService,
        private router: Router,
        public itemasterService: ItemMasterService,
        private service: PostAuthService
    ) {
        this.generateReportForm = this.fb.group({
            salesreorderId: [null],
            salesreorderCompanyId: [null, Validators.required],
            salesReorderCompany: [Object, Validators.required],
            salesReorderStartDate: [null],
            salesReorderEndDate: [null],
            salesReorderBranch: [Object, Validators.required],
            salesreorderBranchId: [null],
            salesReorderApercentage: [null, Validators.required],
            salesReorderBpercentage: [null, Validators.required],
            salesReorderCpercentage: [null, Validators.required],
            salesReorderFpercentage: [null, Validators.required],
            salesReorderNpercentage: [null, Validators.required],
            salesReorderSpercentage: [null, Validators.required],
            salesReorderMode: [1],
            salesReorderBrand: [null],
            salesReorderType: [null],
            salesReorderLeadTime: [3, Validators.required],
            salesReorderReviewPeriod: [18, Validators.required],
            salesReorderBrandId: [Object]
        });
        const today = new Date();
        const sevenDaysEarlier = new Date();
        sevenDaysEarlier.setDate(today.getDate());
        const formatDate = (date: Date): string => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };
        this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`;
        this.SaleDataCalendarform = this.fb.group({
            date3: [this.defaultDate],
        });
        this.SaleDataCalendar = {
            defaultDate: this.defaultDate,
            dateFormat: 'Y-m-d',
            mode: 'range',
            position: 'auto left',
        };
        this.DateFilter(this.defaultDate, true);
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        if (this.userRoleLevel == 5) {
            this.filteredSalesDataParams.companyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.filteredSalesDataParams.branchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.getLockedatributeList(this.filteredSalesDataParams.companyId);
            this.onCompanyChange(this.filteredSalesDataParams.companyId);
            this.getDatasForPurchase(this.filteredSalesDataParams.companyId);
        } else {
            this.filteredSalesDataParams.companyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.getLockedatributeList(this.filteredSalesDataParams.companyId);
            this.onCompanyChange(this.filteredSalesDataParams.companyId);
            this.getDatasForPurchase(this.filteredSalesDataParams.companyId);
        }
    }

    ngOnInit(): void {
        this.service.getCompanyList().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.companyList = rData.data;
            }
        });
    }
    DateFilter(event: any, type = false) {
        const value = !type ? event.target.value : event;
        const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
        if (startDate && endDate) {
            this.filteredSalesDataParams['startDate'] = startDate;
            this.filteredSalesDataParams['endDate'] = endDate;
            this.generateReportForm.patchValue({
                salesReorderStartDate: startDate,
                salesReorderEndDate: endDate,
            });
        } else if (startDate) {
            this.filteredSalesDataParams['startDate'] = startDate;
            this.filteredSalesDataParams['endDate'] = startDate;
            this.generateReportForm.patchValue({
                salesReorderStartDate: startDate,
                salesReorderEndDate: startDate,
            });
        }
    }
    onCompanyChange($event: any, search = false) {
        if ($event) {
            this.filteredSalesDataParams.companyId = $event;
            this.service.getBranchListByCompany({ companyId: $event }).subscribe((rData) => {
                if (rData.status == 'Success') {
                    this.itemsLoad = false;
                    this.branchList = [{ branchId: 0, branchName: 'All Branches' }, ...rData.data];
                    if (this.userRoleLevel != 5) {
                        this.filteredSalesDataParams.branchId = this.branchList[0].branchId;
                    }
                    this.getsalesreorderReportListbycompanyId();
                }
            });
        }
    }

    onBrandSelectionChange($event: any) {
        const selectedBrand = this.brandList.find((comp) => comp.brandId === $event);
        this.generateReportForm.patchValue({
            salesReorderBrand: $event,
            salesReorderBrandId: selectedBrand,
        });
    }

    getLockedatributeList(companyId: any) {
        this.itemasterService.getLockedatributeList({ companyId: companyId }).subscribe((rdata: any) => {
            if (rdata.status == 'Success') {
                this.lockedList = rdata.data;
                this.createAttributeForm(rdata.data);
                this.initializeSearchResults(rdata.data);
            }
        });
    }

    createAttributeForm(attributes: any[]) {
        const group: any = {};
        attributes.forEach((attribute) => {
            group[attribute.attributeName] = new FormControl('');
        });
        this.attributeForm = new FormGroup(group);
    }

    initializeSearchResults(attributes: any[]) {
        attributes.forEach((attribute) => {
            this.searchResults[attribute.attributeName] = attribute.attributeValueItems || [];
            this.searchTerm[attribute.attributeName] = '';
        });
    }
    formatDate(dateString: string): string {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    }
    getsalesreorderReportListbycompanyId() {
        this.itemsLoad = true;
        this.filteredsalesreorderList = [];
        this.service.getsalesreorderReportListbycompanyId(this.filteredSalesDataParams).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.itemsLoad = false;
                this.filteredsalesreorderList = rData.data.map((sales: any) => {
                    return {
                        ...sales,
                        dateRange: this.formatDate(sales?.salesReorderStartDate) + " to " + this.formatDate(sales?.salesReorderEndDate),
                        salesReorderLeadTime: sales?.salesReorderLeadTime + " Days",
                        salesReorderReviewPeriod: sales?.salesReorderReviewPeriod + " Days",
                        salesReorderCreatedOn: this.formatDate(sales?.salesReorderCreatedOn)

                    };

                });
            } else {
                this.itemsLoad = false;
            }
        });
    }
    generateReport() {
        this.GenerateReportModal.open();
    }

    onSubmit() {
        this.isSubmitForm = true;
        this.generateFlag = true;
        if (this.generateReportForm.valid) {
            this.service.saveAllPartsListForReorder(this.generateReportForm.value).subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    this.GenerateReportModal.close();
                    this.appService.createToast("Report generated successfully", 'success');
                    this.generateFlag = false;
                    this.DateFilter(this.defaultDate, true);
                    this.getsalesreorderReportListbycompanyId();
                } else {
                    this.generateFlag = false;
                }
            });
        } else {
            this.generateFlag = false;
            this.appService.createToast('Please fill all required fields', 'warning');
        }

    }
    getDatasForPurchase(companyId: any) {
        this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.generateReportForm.patchValue({
                    salesReorderApercentage: rData.data.settingsData.settingsApercentage,
                    salesReorderBpercentage: rData.data.settingsData.settingsBpercentage,
                    salesReorderCpercentage: rData.data.settingsData.settingsCpercentage,
                    salesReorderFpercentage: rData.data.settingsData.settingsFpercentage,
                    salesReorderNpercentage: rData.data.settingsData.settingsNpercentage,
                    salesReorderSpercentage: rData.data.settingsData.settingsSpercentage,
                });
                this.brandList = rData.data.brandDetails;
            }
        });
    }
    onBranchChange(event: any) {
        let company = this.companyList.find(comp => comp.companyId == this.filteredSalesDataParams.companyId);
        this.generateReportForm.patchValue({
            salesReorderBranch: event,
            salesReorderBranchId: event.branchId,
            salesreorderCompanyId: company?.companyId,
            salesReorderCompany: company,
        });
    }

    viewSalesReOrder(data: any) {
        const encryptedSalesInvoiceId = CryptoJS.AES.encrypt(String(data.salesReorderId), environment.secret_key).toString();
        this.router.navigate(['/access-module/report/sale-reorder-view'], { queryParams: { salesReorderId: encryptedSalesInvoiceId } });
    }

    searchReorders() {
        this.getsalesreorderReportListbycompanyId();
    }
}
