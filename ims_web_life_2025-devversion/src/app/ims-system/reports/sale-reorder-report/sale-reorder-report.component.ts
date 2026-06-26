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
@Component({
    selector: 'app-sale-reorder-report',
    templateUrl: './sale-reorder-report.component.html',
    styleUrls: ['./sale-reorder-report.component.css'],
})
export class SaleReorderReportComponent {
    @ViewChild('GenerateReportModal') GenerateReportModal!: ModalComponent;
    generateReportForm!: FormGroup;
    userRoleLevel: number = 1;
    selectedCompanyId: string = '0';
    selectedBranchId: string = '0';
    allcompanyList: any[] = [];
    brandId: string = '0';
    typeId: string = '0';
    unitId: string = '0';
    branchId: any;
    codeId: string = '0';
    totalSalesAmount = 0;
    totalSoldQuantity = 0;
    totalGP = 0;
    companyId: any;
    defaultDate: any;
    companyList: any[] = [];
    branchList: any[] = [];
    salesMarginData: any = [];
    itemList: any[] = [];
    lockedList: any[] = [];
    brandList: any[] = [];
    itemsLoad: boolean = true;
    isAllExcelDownload: boolean = false;
    SaleDataCalendarform!: FormGroup;
    attributeForm: FormGroup | undefined;
    searchTerm: { [key: string]: string } = {};
    searchResults: { [key: string]: any[] } = {};
    sortField: string = '';
    sortDirection: 'asc' | 'desc' = 'asc';
    formData: any;
    qtySummary: any[] = [];
    costSummary: any[] = [];
    filteredSalesDataParams = {
        companyId: '',
        branchId: '',
        saleDataMode: 1,
        startDate: '',
        endDate: '',
        itemNumber: '',
        brand: null,
        type: null,
    };

    constructor(
        public fb: FormBuilder,
        public appService: AppService,
        private router: Router,
        public itemasterService: ItemMasterService,
        private service: PostAuthService,
        private sharedDataService: SharedDataService
    ) {
        this.formData = this.sharedDataService.getFormData();
        console.log('-----formData-----------', this.formData);
        this.getAllPartsListByRange(this.formData);
    }

    ngOnInit(): void {}

    getAllPartsListByRange(formData: any) {
        this.itemsLoad = true;
        this.service.saveAllPartsListForReorder(formData).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.itemsLoad = false;
                this.itemList = rData.data?.items;
                this.qtySummary = rData.data?.classQuantitySummary;
                this.costSummary = rData.data?.classCostSummary;
                this.calculateTotals();
            } else {
                this.itemsLoad = false;
            }
        });
    }

    sortData(field: string) {
        if (this.sortField === field) {
            this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortField = field;
            this.sortDirection = 'asc';
        }
        this.itemList.sort((a: any, b: any) => {
            let valueA: any;
            let valueB: any;
            switch (field) {
                case 'totalSalesPercentage':
                    valueA = this.totalSalesAmount ? (a.totalSalesAmount / this.totalSalesAmount) * 100 : 0;
                    valueB = this.totalSalesAmount ? (b.totalSalesAmount / this.totalSalesAmount) * 100 : 0;
                    break;
                case 'totalGPPercentage':
                    valueA = a.totalSalesAmount ? (a.totalGP / a.totalSalesAmount) * 100 : 0;
                    valueB = b.totalSalesAmount ? (b.totalGP / b.totalSalesAmount) * 100 : 0;
                    break;
                case 'unitName':
                    valueA = a.itemasterUnitId?.unitName ?? '';
                    valueB = b.itemasterUnitId?.unitName ?? '';
                    break;
                case 'supplierNames':
                    valueA = a.supplierNames ?? '';
                    valueB = b.supplierNames ?? '';
                    break;
                case 'itemasterName':
                    valueA = a.itemasterName ?? '';
                    valueB = b.itemasterName ?? '';
                    break;
                default:
                    valueA = a[field] ?? '';
                    valueB = b[field] ?? '';
                    break;
            }
            if (typeof valueA === 'number' && typeof valueB === 'number') {
                return this.sortDirection === 'asc' ? valueA - valueB : valueB - valueA;
            } else {
                return this.sortDirection === 'asc' ? valueA.toString().localeCompare(valueB.toString()) : valueB.toString().localeCompare(valueA.toString());
            }
        });
    }

    calculateTotals() {
        this.totalSalesAmount = this.itemList.reduce((acc, curr) => acc + (curr.totalSalesAmount || 0), 0);
        this.totalSoldQuantity = this.itemList.reduce((acc, curr) => acc + (curr.totalSoldQuantity || 0), 0);
        this.totalGP = this.itemList.reduce((acc, curr) => acc + (curr.totalGP || 0), 0);
    }
    get filteredItems() {
        if (!this.filteredSalesDataParams.itemNumber) return this.itemList;
        const search = this.filteredSalesDataParams.itemNumber.toLowerCase();
        return this.itemList.filter((item) => item.itemasterNumber?.toLowerCase().includes(search));
    }
    get totalSalesNetAmount(): number {
        return this.itemList.reduce((sum, item) => sum + (item.totalSalesAmount || 0), 0);
    }

    get totalGPAmount(): number {
        return this.itemList.reduce((sum, item) => sum + (item.totalGP || 0), 0);
    }

    getAbcStyle(value: string) {
        switch (value) {
            case 'A':
                return { color: 'red', 'font-weight': 'bold' };
            case 'B':
                return { color: 'orange', 'font-weight': 'bold' };
            case 'C':
                return { color: 'green', 'font-weight': 'bold' };
            default:
                return {};
        }
    }

    getFnsStyle(value: string) {
        switch (value) {
            case 'F':
                return { color: 'blue', 'font-weight': 'bold' };
            case 'N':
                return { color: 'purple', 'font-weight': 'bold' };
            case 'S':
                return { color: 'brown', 'font-weight': 'bold' };
            default:
                return {};
        }


    }

    changeStatus(){

                Swal.fire({
                    icon: 'warning',
                    title: 'Change status of this Sales ReOrder Report to Orderd?',
                    text: 'Status of this Sales-Reorder will be changed to Ordered . Do you want to proceed?',
                    showCancelButton: true,
                    confirmButtonText: 'SAVE',
                    cancelButtonText: 'CANCEL',
                    reverseButtons: true,
                    padding: '2em',
                    customClass: {
                        popup: 'sweet-alert-popup',
                    },
                }).then((result: any) => {
                    if (result.value) {
        this.service.changesalesreorderReportStatusbyId({reorderId:1,status:1}).subscribe((rData: any) => {
            if (rData.status === 'Success') {

            } else {
                this.itemsLoad = false;
            }
        });
                    }
                });

        
    }
}
