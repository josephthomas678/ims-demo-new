import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';
@Component({
    selector: 'app-item-search-advanced-filter',
    templateUrl: './item-search-advanced-filter.component.html',
    styleUrls: ['./item-search-advanced-filter.component.css'],
})
export class ItemSearchAdvancedFilterComponent implements OnInit {

    @ViewChild('showBranchStockModal') showBranchStockModal !: ModalComponent;
    @ViewChild('astraCheck', { static: false }) astraCheck!: ElementRef<HTMLInputElement>;
    @ViewChild('nmCheck', { static: false }) nmCheck!: ElementRef<HTMLInputElement>;
    partList: any[] = [];
    brandList: any[] = [];
    crossNumbers: any[] = [];
    crossNumbersMerged: any[] = [];
    manuNumbers: any[] = [];
    usedVehicle: any[] = [];
    specifications: any[] = [];
    inventorydetailsList: any[] = [];
    tempinventorydetailsList: any[] = [];
    recommendedList: any[] = [];
    items: any = [];
    selectedBrands: string[] = [];
    selectedIndices: number[] = [];
    allowedBranches: any[] = [];
    allowedCompanies: any[] = [];
    stockDetails: any[] = [];
    public search = '';
    selectedFile = null;
    selectedCurrency = 'USD - US Dollar';
    tax: number | undefined;
    discount: number | undefined;
    shippingCharge: number | undefined;
    paymentMethod = '';
    itemNumber: any;
    isSearch: boolean = true;
    isToggle: boolean = false;
    showWarning = false;
    lastSelectedIndex: number | null = null;
    selectedCompanyId: number = 0;
    viewCompanyId: number = 0;
    userRole: any;
    selectedItemRowIndex: number | null = null;
    nmShow = false;
    astraShow = false;
    salesMarginData: any = [];
    saleMargin: string = '0';
    LSPMargin: string = '0';
    public cols = [
        { field: 'paymentChequeNumber', title: 'Item Number', isUnique: true },
        { field: 'customer_name', title: 'Item Name', isUnique: false },
        { field: 'bank', title: 'Brand', isUnique: false },
        { field: 'paymentAmount', title: 'Type', isUnique: false, headerClass: 'right-data' },
        { field: 'paymentExpiryDate', title: 'Unit', isUnique: false, headerClass: 'justify-center' },
        { field: 'dueDays', title: 'Price', isUnique: false },
    ];

    params = {
        title: '',
        invoiceNo: '',
        to: {
            name: '',
            email: '',
            address: '',
            phone: '',
        },
        invoiceDate: '',
        dueDate: '',
        bankInfo: {
            no: '',
            name: '',
            swiftCode: '',
            country: '',
            ibanNo: '',
        },
        notes: '',
    };

    currencyList = [
        'USD - US Dollar',
        'GBP - British Pound',
        'IDR - Indonesian Rupiah',
        'INR - Indian Rupee',
        'BRL - Brazilian Real',
        'EUR - Germany (Euro)',
        'TRY - Turkish Lira',
    ];

    constructor(
        public itemasterService: ItemMasterService,
        private route: ActivatedRoute,
        private authService: PostAuthService,
        private router: Router,
    ) {
        this.userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        if (this.userRole.roleLevelFlag == 5) {
            this.allowedBranches = JSON.parse(atob(atob(localStorage.getItem("userBranches") || '')));
            if (this.allowedBranches.length > 0) {
                this.selectedCompanyId = this.allowedBranches[0].userBranchMasterId.branchCompany.companyId;
                this.viewCompanyId = this.selectedCompanyId;
            }
        } else if (this.userRole.roleLevelFlag == 1 || this.userRole.roleLevelFlag == 4) {
            this.allowedCompanies = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
            if (localStorage.getItem('selectedCompanyId')) {
                this.selectedCompanyId = Number(atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}'))));
                this.viewCompanyId = this.selectedCompanyId;
            } else if (this.selectedCompanyId == 0) {
                this.selectedCompanyId = this.allowedCompanies[0].companyId;
                this.viewCompanyId = this.selectedCompanyId;
            }
        }
    }

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            if (params['itemCode']) {
                this.itemNumber = params['itemCode'];
                this.advanceSearch(this.itemNumber);
            }
        });
        this.items.push({
            id: 1,
            title: '',
            description: '',
            rate: 0,
            quantity: 0,
            amount: 0,
        });
        this.isSearch = false;
    }

    toUpperCase(text: string): string {
        return text.toUpperCase();
    }

    capitalize(input: string): string {
        return input.charAt(0).toUpperCase() + input.slice(1);
    }

    addItem() {
        let maxId = 0;
        if (this.items && this.items.length) {
            maxId = this.items.reduce((max: number, character: any) => (character.id > max ? character.id : max), this.items[0].id);
        }
        this.items.push({
            id: maxId + 1,
            title: '',
            description: '',
            rate: 0,
            quantity: 0,
            amount: 0,
        });
    }

    removeItem(item: any = null) {
        this.items = this.items.filter((d: any) => d.id != item.id);
    }

    selectBrand(brand: string) {
        const index = this.selectedBrands.indexOf(brand);
        if (index === -1) {
            this.selectedBrands.push(brand);
        } else {
            this.selectedBrands.splice(index, 1);
        }
        this.itemasterService.getCrossNumbersByBrandId({ "partNumber": this.itemNumber, "vehicleBrands": this.selectedBrands }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.crossNumbers = rData.data.crossNumbers;
                this.manuNumbers = rData.data.manuNumbers;
            } else {
                this.isSearch = false;
            }
        });
    }

    onViewToggleNM(event: any) {
        if (event.target.checked) {
            this.nmShow = true;
            this.viewCompanyId = 2;
            this.getItemListByitemNumberSet(this.crossNumbersMerged, this.viewCompanyId);
            this.isToggle = true;
        } else {
            this.nmShow = false;
            this.isToggle = false;
            this.viewCompanyId = 1;
            this.getItemListByitemNumberSet(this.crossNumbersMerged, this.viewCompanyId);
        }
    }

    onViewToggleAstra(event: any) {
        if (event.target.checked) {
            this.astraShow = true;
            this.viewCompanyId = 1;
            this.isToggle = true;
            this.getMarginsData(this.viewCompanyId);
            this.getItemListByitemNumberSet(this.crossNumbersMerged, this.viewCompanyId);
        } else {
            this.astraShow = false;
            this.viewCompanyId = 2;
            this.isToggle = false;
            this.getMarginsData(this.viewCompanyId);
            this.getItemListByitemNumberSet(this.crossNumbersMerged, this.viewCompanyId);
        }
    }

    toggleBranchStockModal(value: any) {
        value ? this.getItemDetailsById(value) : "";
        this.showBranchStockModal.open();
    }

    getItemDetailsById(value: any) {
        this.itemasterService.getItemMasterDetails({ itemasterId: value }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.stockDetails = rData.data.itemInventoryDetails.map((item: {
                    intransistStockQuantity: string;
                    outtransistStockQuantity: string;
                    totalstockCheckOut: string;
                    totalstockCheckIn: string;
                    totalstockAdjustOut: string;
                    totalstockAdjustIn: string;
                    totalSoldQuantity: any;
                    totalSoldReturnQuantity: any;
                    totalPurchaseReturnQuantity: any;
                    totalPurchasedQuantity: any;
                    reservedStockQuantity: any; iteminventoryBranch: { branchName: any; }; iteminventoryStockQuantity: any; iteminventoryIsle: any, iteminventoryRack: any
                }) => ({
                    branchName: item.iteminventoryBranch.branchName,
                    stock: item.reservedStockQuantity ? parseFloat(item.iteminventoryStockQuantity) - parseFloat(item.reservedStockQuantity) : item.iteminventoryStockQuantity,
                    purchased: item.totalPurchasedQuantity,
                    purchaseFReturn: item.totalPurchaseReturnQuantity,
                    sold: item.totalSoldQuantity,
                    soldReturn: item.totalSoldReturnQuantity,
                    iteminventoryIsle: item.iteminventoryIsle && item.iteminventoryIsle.branchBinconfigIsleName ? this.toUpperCase(item.iteminventoryIsle.branchBinconfigIsleName) : "-",
                    iteminventoryRack: item.iteminventoryRack ? item.iteminventoryRack : "-",
                    reservedStock: item.reservedStockQuantity,
                    totalstockAdjustIn: item.totalstockAdjustIn,
                    totalstockAdjustOut: item.totalstockAdjustOut,
                    totalstockCheckIn: item.totalstockCheckIn,
                    totalstockCheckOut: item.totalstockCheckOut,
                    totalstockTransIn: item.intransistStockQuantity,
                    totalstockTransOut: item.outtransistStockQuantity,
                }));
            }
        });
    }

    onRowClick(event: MouseEvent, index: number, brand: any) {
        if (event.shiftKey && this.lastSelectedIndex !== null) {
            const start = Math.min(this.lastSelectedIndex, index);
            const end = Math.max(this.lastSelectedIndex, index);
            this.selectedIndices = [];
            for (let i = start; i <= end; i++) {
                this.selectedIndices.push(i);
            }
        } else {
            if (this.selectedIndices.includes(index)) {
                this.selectedIndices = this.selectedIndices.filter((i) => i !== index);
            } else {
                this.selectedIndices.push(index);
            }
            this.lastSelectedIndex = index;
        }
        this.selectBrand(brand.mainart_BRANDS);
    }
    resetCheckbox() {
        this.astraCheck.nativeElement.checked = false; // reset to OFF
    }
    resetNMCheckbox() {
        this.nmCheck.nativeElement.checked = false; // reset to OFF
    }
    advanceSearch(itemNumber: any) {

        if (this.selectedCompanyId == 1) {
            this.resetCheckbox();
        } else {
            this.resetNMCheckbox();

        }
        if (!itemNumber || itemNumber.trim() === '') {
            this.showWarning = true;
            return;
        }
        this.showWarning = false;
        this.isSearch = true;
        this.itemasterService.getItemAdvanceSearchDetails({ itemNumber: itemNumber }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.isSearch = false;
                this.isToggle = false;
                this.partList = rData.data.itemList;
                this.manuNumbers = rData.data.manuNumbers;
                this.usedVehicle = rData.data.usedVehicle;
                this.specifications = rData.data.specifications;
                const mergedBrands: string[] = Array.from(new Set([...rData.data.brandList.map((item: { mainart_BRANDS: any }) => item.mainart_BRANDS)]));
                this.getCrossNumbersByBrandSet(itemNumber);
                this.getRecommendedBrands(itemNumber);
            } else {
                this.isSearch = false;
            }
        });
    }

    getCrossNumbersByBrandSet(itemNumber: any) {
        this.getMarginsData(this.selectedCompanyId);
        this.itemasterService.getCrossNumbersByBrandSet({ itemNumber: itemNumber }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.crossNumbers = rData.data.crossNumbers;
                this.brandList = rData.data.brandList;
                const merged: string[] = Array.from(
                    new Set([
                        ...this.partList.map((item: { partnumber: any }) => item.partnumber),
                        ...rData.data.crossNumbers.map((item: { code_PARTS: any }) => item.code_PARTS),
                    ])
                );
                this.crossNumbersMerged = merged;
                this.getItemListByitemNumberSet(merged, this.selectedCompanyId);
            } else {
                this.isSearch = false;
            }
        });
    }
    getMarginsData(companyId: any) {
        this.authService.sales_margin_list_by_companyId({ "companyId": companyId }).subscribe((rData: any) => {
            if (rData.status == "Success") {
                this.salesMarginData = rData.data !== null ? rData.data : [];
                if (rData.data.length == 0) {
                    Swal.fire({
                        icon: 'warning',
                        title: 'Margins are not yet created?',
                        text: "This action will redirect the margin settings page. Do you want to proceed?",
                        showCancelButton: true,
                        confirmButtonText: 'OK',
                        cancelButtonText: 'CANCEL',
                        reverseButtons: true,
                        padding: '2em',
                        allowOutsideClick: false,
                        customClass: {
                            popup: 'sweet-alert-popup',
                        },
                    }).then((result) => {
                        if (result.value) {
                            this.router.navigate(['/access-module/settings/general-settings'], {
                            });
                        }
                    });
                }
            }
        });
    }
    getItemListByitemNumberSet(inputData: any, companyId: any) {
        inputData.push(this.itemNumber);
        let input_Data = {
            "companyId": companyId,
            "imNumbers": inputData
        }
        this.itemasterService.getItemsByPartNumbers(input_Data).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.tempinventorydetailsList = rData.data.map((item: any) => {
                    item.itemasterBaseprice = parseFloat(item.itemasterBaseprice);
                    item.itemasterAverageprice = parseFloat(item.itemasterAverageprice);
                    item.itemRetailPrice = parseFloat(item.itemRetailPrice);
                    const filteredLSPRow = this.salesMarginData.find((row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                        row.marginType === 0 &&
                        item.itemasterBaseprice >= row.marginLimitStart &&
                        item.itemasterBaseprice <= row.marginLimitEnd
                    );
                    if (filteredLSPRow) {
                        this.LSPMargin = filteredLSPRow.marginSales;
                    } else {
                        this.LSPMargin = '0';
                    }
                    item.itemasterBaseprice = (parseFloat(item.itemasterBaseprice) + parseFloat(item.itemasterBaseprice) * parseFloat(this.LSPMargin) / 100).toFixed(2);
                    item.itemasterAverageprice = Number(parseFloat(item.itemasterAverageprice) + parseFloat(item.itemasterAverageprice) * parseFloat(this.LSPMargin) / 100).toFixed(2);
                    if (item.itemasterAverageprice) {
                        const filteredRow = this.salesMarginData.find((row: {
                            marginLimitStart: number | string;
                            marginLimitEnd: number | string;
                            marginType: number;
                        }) =>
                            row.marginType === 1 &&
                            item.itemasterAverageprice >= Number(row.marginLimitStart) &&
                            item.itemasterAverageprice <= Number(row.marginLimitEnd)
                        );
                        if (filteredRow) {
                            this.saleMargin = filteredRow.marginSales;
                        } else {
                            this.saleMargin = '0';
                        }
                    } else {
                        const filteredRow = this.salesMarginData.find((row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                            row.marginType === 1 &&
                            item.itemasterBaseprice >= row.marginLimitStart &&
                            item.itemasterBaseprice <= row.marginLimitEnd
                        );
                        if (filteredRow) {
                            this.saleMargin = filteredRow.marginSales;
                        } else {
                            this.saleMargin = '0';
                        }
                        this.LSPMargin = '0';
                    }
                    return {
                        ...item,
                        itemMasterId: item.itemasterId,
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
                        itemBranchstock: item.totalBranchStock,
                        itemBinloc: item.binLoc,
                        itemReserved: item.totalReservedQuantity,
                        itemasterAverageprice: item.itemasterAverageprice,
                        mainStock:
                            item.itemInventoryDetails.find((item: { iteminventoryBranch: { branchId: number } }) => item.iteminventoryBranch?.branchId === 3)
                                ?.iteminventoryStockQuantity ?? 0,
                        br1Stock:
                            item.itemInventoryDetails.find((item: { iteminventoryBranch: { branchId: number } }) => item.iteminventoryBranch?.branchId === 4)
                                ?.iteminventoryStockQuantity ?? 0,
                        br2Stock:
                            item.itemInventoryDetails.find((item: { iteminventoryBranch: { branchId: number } }) => item.iteminventoryBranch?.branchId === 5)
                                ?.iteminventoryStockQuantity ?? 0,
                        br1Isle: item.itemInventoryDetails.find(
                            (item: { iteminventoryBranch: { branchId: number } }) => item.iteminventoryBranch?.branchId === 4
                        )?.iteminventoryIsle
                            ? item.itemInventoryDetails.find((item: { iteminventoryBranch: { branchId: number } }) => item.iteminventoryBranch?.branchId === 4)
                                ?.iteminventoryIsle.branchBinconfigIsleName
                            : '-',
                        mainIsle: item.itemInventoryDetails.find(
                            (item: { iteminventoryBranch: { branchId: number } }) => item.iteminventoryBranch?.branchId === 3
                        )?.iteminventoryIsle
                            ? item.itemInventoryDetails.find((item: { iteminventoryBranch: { branchId: number } }) => item.iteminventoryBranch?.branchId === 4)
                                ?.iteminventoryIsle.branchBinconfigIsleName
                            : '-',
                        br2Isle: item.itemInventoryDetails.find(
                            (item: { iteminventoryBranch: { branchId: number } }) => item.iteminventoryBranch?.branchId === 5
                        )?.iteminventoryIsle
                            ? item.itemInventoryDetails.find((item: { iteminventoryBranch: { branchId: number } }) => item.iteminventoryBranch?.branchId === 4)
                                ?.iteminventoryIsle.branchBinconfigIsleName
                            : '-',
                        mainBin:
                            item.itemInventoryDetails.find((item: { iteminventoryBranch: { branchId: number } }) => item.iteminventoryBranch?.branchId === 3)
                                ?.iteminventoryRack ?? 0,
                        br1Bin:
                            item.itemInventoryDetails.find((item: { iteminventoryBranch: { branchId: number } }) => item.iteminventoryBranch?.branchId === 4)
                                ?.iteminventoryRack ?? 0,
                        br2Bin:
                            item.itemInventoryDetails.find((item: { iteminventoryBranch: { branchId: number } }) => item.iteminventoryBranch?.branchId === 5)
                                ?.iteminventoryRack ?? 0,
                    };
                });
                this.inventorydetailsList = this.tempinventorydetailsList.sort((a, b) => {
                    const totalA =
                        a.itemInventoryDetails.reduce(
                            (sum: number, eachItem: { iteminventoryStockQuantity: number }) => sum + (eachItem.iteminventoryStockQuantity || 0),
                            0
                        ) - (a.totalReservedQuantity || 0);
                    const totalB =
                        b.itemInventoryDetails.reduce(
                            (sum: number, eachItem: { iteminventoryStockQuantity: number }) => sum + (eachItem.iteminventoryStockQuantity || 0),
                            0
                        ) - (b.totalReservedQuantity || 0);
                    return totalB - totalA;
                });
            } else {
                this.isSearch = false;
            }
        });
    }

    getRecommendedBrands(selectedNumber: any) {
        this.recommendedList = [];
        this.itemasterService.getRecommendedBrands({ itemNumber: selectedNumber, searchString: this.itemNumber }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.recommendedList = rData.data.brandList;
            } else {
                this.isSearch = false;
            }
        });
    }

    getRecommendedBrandsBysingleSelect(selectedNumber: any) {
        this.recommendedList = [];
        this.itemasterService.getRecommendedBrands({ itemNumber: selectedNumber, searchString: this.itemNumber }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.recommendedList = rData.data.brandList;
            } else {
                this.isSearch = false;
            }
        });
    }


    removeSpaces() {
        this.itemNumber = this.itemNumber.replace(/\s+/g, '') || '';
    }

    onPaste(event: ClipboardEvent): void {
        event.preventDefault();
        const clipboardData = event.clipboardData?.getData('text') || '';
        const cleaned = clipboardData.replace(/\s+/g, '').slice(0, 30);
        this.itemNumber = cleaned;
    }

    onItemRowClick(index: number, itemNumber: any) {
        if (this.selectedItemRowIndex === index) {
            this.selectedItemRowIndex = null;
            this.getRecommendedBrandsBysingleSelect(itemNumber);
        } else {
            this.selectedItemRowIndex = index;
            this.getRecommendedBrandsBysingleSelect(itemNumber);
        }
    }
}
