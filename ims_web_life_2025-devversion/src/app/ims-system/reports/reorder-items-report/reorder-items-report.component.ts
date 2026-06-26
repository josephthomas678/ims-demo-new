import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Store } from '@ngrx/store';
import { PostAuthService } from 'src/app/service/post-auth.service';
import * as CryptoJS from 'crypto-js';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { AppService } from 'src/app/service/app.service';

@Component({
    selector: 'app-reorder-items-report',
    templateUrl: './reorder-items-report.component.html',
    styleUrls: ['./reorder-items-report.component.css'],
})
export class ReorderItemsReportComponent implements OnInit {

    tab: string = 'tab1';
    searchItem: string = '';
    searchItemName: string = '';
    brandId: string = '0';
    typeId: string = '0';
    unitId: string = '0';
    codeId: string = '0';
    noDataFound: boolean = false;
    hasDatabaseValue: boolean = false;
    itemmasterList: any[] = [];
    purposeId: string = '0';
    companyList: any;
    companyId: any;
    branchList: any;
    branchListNew: any;
    branchId: any;
    userRoleLevel: number = 1;
    maxDate!: string;
    selectedCompanyId: string = '0';
    selectedBranchId: string = '0';
    itemsLoad: boolean = false;
    minStockList: any[] = [];
    reorderStockList: any[] = [];
    brandList: any[] = [];
    itemList: any[] = [];
    pageSize = 50;
    currentPage = 0;
    totalPages = 0;
    searchStockItem: string = '';
    filteredStockList: any[] = [];
    filteredMinStockList: any[] = [];
    filteredReorderStockList: any[] = [];
    lockedList: any[] = [];
    attributeMappingList: any[] = [];
    isWildcardSearch: boolean = false;
    selectedBrandId: string = '';
    isSubmitForm = false;
    is_btn_active: boolean = false;
    isUpdatingMinStock: boolean = false;

    filteredParams = {
        page: 0,
        size: 10,
        companyId: '',
        branchId: '',
    };

    constructor(
        public storeData: Store<any>,
        private service: PostAuthService,
        public fb: FormBuilder,
        private router: Router,
        public itemasterService: ItemMasterService,
        public appService: AppService
    ) {
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.onCompanyChange(this.selectedCompanyId, true);
            this.filteredParams.companyId = this.selectedCompanyId;
            this.filteredParams.branchId = this.selectedBranchId;
            this.searchSpares('');
        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
            this.companyList = this.companyList.map((element: any) => {
                return {
                    companyId: element.userCompanyMasterId?.companyId.toString(),
                    companyName: element.userCompanyMasterId?.companyName
                };
            });
            this.filteredParams.companyId = this.selectedCompanyId;
            // this.onCompanyChange(this.selectedCompanyId);
            this.onCompanyChange(this.selectedCompanyId, true);
        } else {
            this.getAllCompanyList();
        }
    }

    ngOnInit(): void {
        // this.getAllCompanyList();
        this.getAllBrandList();
        this.onPurposeChange(this.tab);
    }

    capitalize(input: string): string {
        return input.charAt(0).toUpperCase() + input.slice(1);
    }

    toUpperCase(text: string): string {
        return text.toUpperCase();
    }

    trimSpaceValue(value: string | null, type = false): string {
        if (type) {
            return value ? value.replace(/\s+/g, ' ').trim() : '0';
        } else {
            return value ? value.replace(/\s+/g, '').trim() : '0';
        }
    }

    checkForNegativeValue(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (parseFloat(input.value) < 0) {
            input.value = '0.00';
        }
        const decimalMatch = input.value.match(/^\d*(\.\d{0,2})?/);
        if (decimalMatch) {
            input.value = decimalMatch[0];
        }
        if (input.value.length > 20) {
            input.value = input.value.slice(0, 20);
        }
    }

    getAllCompanyList() {
        this.service.getCompanyList().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.companyList = rData.data;
                if (this.userRoleLevel == 5) {
                    this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
                    this.filteredParams.companyId = this.selectedCompanyId;
                    this.filteredParams.branchId = this.selectedBranchId;
                    this.onCompanyChange(this.selectedCompanyId, true);
                    this.searchSpares('');
                } else {
                    this.selectedCompanyId = this.companyList[0].companyId;
                    this.filteredParams.companyId = this.companyList[0].companyId;
                    this.onCompanyChange(this.selectedCompanyId, true);
                }
            }
        });
    }

    onCompanyChange(companyID: any, loadStockList: boolean = false) {
        this.service.getBranchListByCompany({ companyId: companyID }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.branchList = rData.data;
                // this.branchListNew = rData.data;
                if (this.userRoleLevel == 5) {
                    this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
                    this.filteredParams.branchId = this.selectedBranchId;
                } else {
                    this.selectedBranchId = this.branchList[0].branchId;
                    this.filteredParams.branchId = this.branchList[0].branchId;
                }
                if (loadStockList) {
                    this.getAllMinStockPartsList();
                    this.getAllReorderPartsList();
                }
            }
        });
    }

    getAllBrandList() {
        this.service.brand_list().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.brandList = rData.data;
            }
        });
    }

    onBrandSelectionChange($event: any) {
        if ($event) this.brandId = $event;
        else this.brandId = '0';
    }

    onCustomFieldValueChange(attributeId: any, value: any, index: number) {
        if (this.lockedList[index].attributeName == 'Brand') {
            this.brandId = value ? value : 0;
        } else if (this.lockedList[index].attributeName == 'Item Type') {
            this.typeId = value ? value : 0;
        } else if (this.lockedList[index].attributeName == 'Unit') {
            this.unitId = value ? value : 0;
        } else {
            this.codeId = value ? value : 0;
        }
    }

    searchSpares(partNumber: any) {
        if (this.companyId != '0') {
            if (this.companyId != '0' || this.brandId != '0' || this.typeId != '0' || partNumber || this.searchItemName) {
                this.itemsLoad = true;
                this.itemList = [];
                if (partNumber) partNumber = this.trimSpaceValue(partNumber);
                if (this.searchItemName) this.searchItemName = this.trimSpaceValue(this.searchItemName, true);
                this.itemasterService
                    .getItemMasterListByPartNumber({
                        companyId: this.filteredParams.companyId,
                        brandvalueId: this.brandId,
                        typevalueId: this.typeId,
                        unitvalueId: this.unitId,
                        partNumber: partNumber,
                        branchId: this.filteredParams.branchId,
                        itemName: this.searchItemName,
                        isWildcardSearch: this.isWildcardSearch,
                        page: 0,
                        size: 30
                    })
                    .subscribe((rdata: any) => {
                        if (rdata.status == 'Success') {
                            this.itemList = rdata.data.map((item: any) => {
                                return {
                                    ...item,
                                    itemMasterId: item.itemasterId,
                                    iteminventoryId: item.itemInventoryDetails?.[0]?.iteminventoryId,
                                    itemasterNumber: this.toUpperCase(item.itemasterNumber),
                                    itemCategory: item.itemasterCategoryId ? item.itemasterCategoryId.categoryName : '',
                                    itemsubCategory: item.itemasterSubCategoryId ? item.itemasterSubCategoryId.subCategoryName : '',
                                    itemCompanyName: this.capitalize(item.itemasterCompany.companyName),
                                    brandName: this.capitalize(item.itemasterBrandId.brandName),
                                    itemasterSKU: this.capitalize(item.itemasterSKU),
                                    itemasterName: item.itemasterName ? this.capitalize(item.itemasterName) : item.itemasterName,
                                    itemStock:
                                        parseFloat(
                                            item.itemInventoryDetails.reduce(
                                                (sum: any, eachItem: { iteminventoryStockQuantity: any }) => sum + eachItem.iteminventoryStockQuantity,
                                                0
                                            )
                                        ) - parseFloat(item.totalReservedQuantity),
                                    itemReserved: item.totalReservedQuantity,
                                };
                            });
                            this.hasDatabaseValue === true;
                            this.noDataFound = this.itemmasterList.length === 0;
                            this.itemsLoad = false;
                        } else {
                            this.hasDatabaseValue === false;
                            this.noDataFound = true;
                            this.itemsLoad = false;
                        }
                        this.itemsLoad = false;
                        this.hasDatabaseValue === false;
                    });
            }
        } else {
            this.appService.createToast('Please Select the Company', 'warning');
            this.itemsLoad = false;
        }
    }

    onPurposeChange(tabName: any) {
        this.tab = tabName;
    }

    getAllMinStockPartsList() {
        this.itemsLoad = true;
        this.filteredParams.page = this.currentPage;
        this.filteredParams.size = this.pageSize;
        this.service.getAllMinStockPartsList(this.filteredParams).subscribe({
            next: (rData: any) => {
                if (rData.status == 'Success') {
                    this.minStockList = rData.data.content;
                    this.filteredMinStockList = [...this.minStockList];
                    this.totalPages = rData.data.totalPages;
                    this.currentPage = rData.data.number;
                }
                this.itemsLoad = false;
            },
            error: (err) => {
                console.error('Error fetching stock log:', err);
                this.itemsLoad = false;
            },
        });
    }

    getAllReorderPartsList() {
        this.itemsLoad = true;
        this.filteredParams.page = this.currentPage;
        this.filteredParams.size = this.pageSize;
        this.service.getAllReorderPartsList(this.filteredParams).subscribe({
            next: (rData: any) => {
                if (rData.status == 'Success') {
                    this.reorderStockList = rData.data.content;
                    this.filteredReorderStockList = [...this.reorderStockList];
                    this.totalPages = rData.data.totalPages;
                    this.currentPage = rData.data.number;
                }
                this.itemsLoad = false;
            },
            error: (err) => {
                console.error('Error fetching stock log:', err);
                this.itemsLoad = false;
            },
        });
    }

    onPageSizeChange() {
        this.currentPage = 0;
        this.getAllMinStockPartsList();
    }

    changePage(page: number) {
        if (page >= 0 && page < this.totalPages) {
            this.currentPage = page;
            this.getAllMinStockPartsList();
        }
    }

    navigateToItemMaster(value: any) {
        const encryptedParams = CryptoJS.AES.encrypt(String(value), environment.secret_key).toString();
        this.router.navigate(['/access-module/inventory/item-master-list/item-master-new'], { queryParams: { param: encryptedParams } });
    }

    updateItemMaster(log: any) {
        log.isUpdatingMinStock = true;
        const minStockPayload = [{
            iteminventoryId: log.iteminventoryId,
            itemMasterId: log.itemMasterId,
            itemasterMinStock: log.itemasterMinStock !== undefined && log.itemasterMinStock !== ''
                ? parseFloat(log.itemasterMinStock)
                : null
        }];
        this.service.min_stock_update(minStockPayload).subscribe({
            next: (rData: any) => {
                if (rData.status === 'Success') {
                    this.appService.createToast('Min Stock Updated Successfully', 'success');
                    this.getAllReorderPartsList();
                }
            },
            complete: () => {
                log.isUpdatingMinStock = false;
            }
        });
    }
}
