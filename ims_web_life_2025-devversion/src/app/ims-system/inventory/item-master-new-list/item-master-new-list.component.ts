import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import * as CryptoJS from 'crypto-js';
import { environment } from 'src/environments/environment';
import Swal from 'sweetalert2';
declare var dymo: any;

@Component({
    selector: 'app-item-master-new-list',
    templateUrl: './item-master-new-list.component.html',
    styleUrls: ['./item-master-new-list.component.css'],
})
export class ItemMasterNewListComponent implements OnInit {
    @ViewChild('DetailsModal') DetailsModal!: ModalComponent;
    @ViewChild('showBranchStockModal') showBranchStockModal!: ModalComponent;
    @ViewChild('supersessionModal') supersessionModal!: ModalComponent;
    @ViewChild('reservestockModal') reservestockModal!: ModalComponent;
    @ViewChild('barcodePrintModal') barcodePrintModal!: ModalComponent;
    searchItem: string = '';
    searchItemName: string = '';
    brandId: string = '0';
    typeId: string = '0';
    unitId: string = '0';
    codeId: string = '0';
    hasDatabaseValue: boolean = false;
    isWildcardSearch: boolean = false;
    itemmasterList: any[] = [];
    supersessionList: any[] = [];
    lockedList: any[] = [];
    companyId: any;
    branchId: any = '0';
    tab: string = 'purchase';
    searchTerm: { [key: string]: string } = {};
    searchResults: { [key: string]: any[] } = {};
    companyList: any[] = [];
    brandList: any[] = [];
    noDataFound: boolean = false;
    ItemDetails: any;
    attributeForm: FormGroup | undefined;
    userList: any[] = [];
    itemList: any[] = [];
    stockDetails: any[] = [];
    saleMargin: string = '0';
    purchaseHistoryList: any[] = [];
    salesHistoryList: any[] = [];
    transferHistoryList: any[] = [];
    stockHistoryList: any[] = [];
    lastPurchaseCost = 0.0;
    averagePrice = 0.0;
    partnumber: string = '';
    brandname: string = '';
    selectedBrandId: string = '';
    salesMarginData: any = [];
    reservestockDetails: any[] = [];
    itemsLoad: boolean = true;
    branchList: any = [];
    userRoleLevel: number = 1;
    selectedCompanyId: string = '0';
    selectedBranchId: string = '0';
    poHistory: boolean = false;
    pageSize = 10;
    currentPage = 0;
    totalPages = 0;
    pageSizeSales = 10;
    currentSalesPage = 0;
    totalSalesPages = 0;
    allowedBranches: any[] = [];
    brandvalueId: any;
    pageSizeTransfer = 10;
    currentTransferPage = 0;
    totalTransferPages = 0;
    purchaseTotal: any;
    salesTotal: any;
    barCodeItems: any[] = [];
    printQuantity: any;

    filteredParams = {
        page: 0,
        size: 10,
    };

    purchasecols: any[] = [
        { field: '', title: 'Item Number' },
        { field: '', title: 'Vendor' },
        { field: '', title: 'Doc #' },
        { field: '', title: 'Tran Type' },
        { field: '', title: 'Bill Date' },
        { field: '', title: 'Bill Ref' },
        { field: '', title: 'Stocked On' },
        { field: '', title: 'Qty' },
        { field: '', title: 'Landed Cost' },
        { field: '', title: 'FOB Cost' },
        { field: '', title: 'Ref #' },
    ];

    stockcols: any[] = [
        { field: '', title: 'Branch' },
        { field: '', title: 'Current-Stock Quantity' },
        { field: '', title: 'Opening Stock' },
        { field: '', title: 'Total Purchased' },
        { field: '', title: 'Total Sold' },
        { field: '', title: 'Transferred In' },
        { field: '', title: 'Transferred out' },
        { field: '', title: 'Stock Adjust In' },
        { field: '', title: 'Stock Adjust Out' },
        { field: '', title: 'Stock Take In' },
        { field: '', title: 'Stock Take Out' },
    ];
    constructor(
        public fb: FormBuilder,
        public appService: AppService,
        private router: Router,
        public itemasterService: ItemMasterService,
        private authService: PostAuthService
    ) {
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.companyId = this.selectedCompanyId;
            this.branchId = this.selectedBranchId;
            this.searchSpares('');
            this.onCompanyChange(this.selectedCompanyId);
            this.getAllBrandList();
            this.getLockedatributeList(this.companyId);
        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.companyList = JSON.parse(atob(atob(localStorage.getItem('userCompanies') || '')));
            this.companyList = this.companyList.map((element: any) => {
                return {
                    companyId: element.userCompanyMasterId?.companyId.toString(),
                    companyName: element.userCompanyMasterId?.companyName,
                };
            });
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.companyId = this.selectedCompanyId.toString();
            this.onCompanyChange(this.selectedCompanyId);
            this.getAllBrandList();
            this.getLockedatributeList(this.companyId);
            this.searchSpares('');
        } else {
            this.getAllBrandList();
            this.getAllCompanyList();
        }
    }

    ngOnInit(): void {
        this.initializeEmptyRows();
        this.getAllUserList();

        // --- DUMMY DATA FOR MEDICINE MASTER MANAGEMENT UI ---
        setTimeout(() => {
            this.itemsLoad = false;
            this.itemList = [
                {
                    itemasterId: 1, itemasterNumber: 'MED00123', itemasterName: 'Paracetamol 500mg Tablet',
                    itemsubCategory: 'Paracetamol', brandName: 'Sun Pharma', itemCategory: 'Tablet',
                    batchNumber: 'PCM24001', expiryDate: '12/2026', expiryText: '(8 months left)',
                    itemasterUnitId: { unitName: 'Strip' }, itemStock: 250, itemRetailPrice: 25.00,
                    itemasterBaseprice: 12.50, gst: '12%', itemasterStockClass: 'A'
                },
                {
                    itemasterId: 2, itemasterNumber: 'MED00124', itemasterName: 'Amoxicillin 500mg Capsule',
                    itemsubCategory: 'Amoxicillin', brandName: 'Cipla Ltd', itemCategory: 'Capsule',
                    batchNumber: 'AMX24002', expiryDate: '05/2026', expiryText: '(1 month left)',
                    itemasterUnitId: { unitName: 'Strip' }, itemStock: 120, itemRetailPrice: 45.00,
                    itemasterBaseprice: 22.00, gst: '12%', itemasterStockClass: 'C'
                },
                {
                    itemasterId: 3, itemasterNumber: 'MED00125', itemasterName: 'Metformin 500mg Tablet',
                    itemsubCategory: 'Metformin Hydrochloride', brandName: "Dr. Reddy's", itemCategory: 'Tablet',
                    batchNumber: 'MET24001', expiryDate: '11/2027', expiryText: '(19 months left)',
                    itemasterUnitId: { unitName: 'Strip' }, itemStock: 340, itemRetailPrice: 30.00,
                    itemasterBaseprice: 15.00, gst: '12%', itemasterStockClass: 'B'
                },
                {
                    itemasterId: 4, itemasterNumber: 'MED00126', itemasterName: 'Azithromycin 250mg Tablet',
                    itemsubCategory: 'Azithromycin', brandName: 'Mankind Pharma', itemCategory: 'Tablet',
                    batchNumber: 'AZI24001', expiryDate: '02/2025', expiryText: '(Expired)',
                    itemasterUnitId: { unitName: 'Strip' }, itemStock: 0, itemRetailPrice: 75.00,
                    itemasterBaseprice: 40.00, gst: '12%', itemasterStockClass: 'D'
                },
                {
                    itemasterId: 5, itemasterNumber: 'MED00127', itemasterName: 'Cetirizine 10mg Tablet',
                    itemsubCategory: 'Cetirizine Hydrochloride', brandName: 'Lupin Ltd', itemCategory: 'Tablet',
                    batchNumber: 'CET24003', expiryDate: '09/2026', expiryText: '(5 months left)',
                    itemasterUnitId: { unitName: 'Strip' }, itemStock: 50, itemRetailPrice: 20.00,
                    itemasterBaseprice: 10.00, gst: '12%', itemasterStockClass: 'C'
                },
                {
                    itemasterId: 6, itemasterNumber: 'MED00128', itemasterName: 'Dolo 650mg Tablet',
                    itemsubCategory: 'Paracetamol', brandName: 'Micro Labs', itemCategory: 'Tablet',
                    batchNumber: 'DOL24001', expiryDate: '08/2027', expiryText: '(16 months left)',
                    itemasterUnitId: { unitName: 'Strip' }, itemStock: 500, itemRetailPrice: 15.00,
                    itemasterBaseprice: 7.50, gst: '5%', itemasterStockClass: 'A'
                },
                {
                    itemasterId: 7, itemasterNumber: 'MED00129', itemasterName: 'ORS Powder',
                    itemsubCategory: 'Oral Rehydration Salts', brandName: 'FDC Ltd', itemCategory: 'Powder',
                    batchNumber: 'ORS24001', expiryDate: '03/2026', expiryText: '(3 months left)',
                    itemasterUnitId: { unitName: 'Sachet' }, itemStock: 75, itemRetailPrice: 12.00,
                    itemasterBaseprice: 6.00, gst: '5%', itemasterStockClass: 'C'
                },
                {
                    itemasterId: 8, itemasterNumber: 'MED00130', itemasterName: 'Vitamin D3 60K Capsule',
                    itemsubCategory: 'Cholecalciferol', brandName: 'Sun Pharma', itemCategory: 'Capsule',
                    batchNumber: 'VITD24001', expiryDate: '07/2027', expiryText: '(15 months left)',
                    itemasterUnitId: { unitName: 'Capsule' }, itemStock: 200, itemRetailPrice: 35.00,
                    itemasterBaseprice: 18.00, gst: '12%', itemasterStockClass: 'B'
                }
            ];
        }, 1000);
    }

    toCamelCase(value: string): string {
        return value
            .toLowerCase()
            .split(' ')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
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

    capitalize(input: string): string {
        return input.charAt(0).toUpperCase() + input.slice(1);
    }

    trimSpaceValue(value: string | null, type = false): string {
        if (type) {
            return value ? value.replace(/\s+/g, ' ').trim() : '0';
        } else {
            return value ? value.replace(/\s+/g, '').trim() : '0';
        }
    }

    preventInvalidInput(event: KeyboardEvent) {
        const invalidChars = ['e', 'E', '+', '-'];
        if (invalidChars.includes(event.key)) {
            event.preventDefault();
        }
    }

    toggleDetailsByCompanyModal(data: any) {
        this.ItemDetails = data;
        this.ItemDetails.createdby = this.userList.find((item: any) => item.userId === data.itemasterCreatedBy).userName;
        this.ItemDetails.updatedby = this.userList.find((item: any) => item.userId === data.itemasterUpdatedBy).userName;
        this.authService.getItem_purchaseHistory_ByCompany({ itemId: this.ItemDetails.itemasterId }).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.purchaseHistoryList = rData.data.map((item: any) => {
                    const validItems = (item.costsheetItems || []).filter((costItem: any) => costItem !== null);
                    if (validItems.length > 0) {
                        this.averagePrice = this.averagePrice + (validItems[0]?.costsheetItemsId.itemasterAverageprice || 0);
                    }
                    return {
                        ...item,
                        supplierName: item.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierName || 'Unknown Supplier',
                        costsheetNumber: this.capitalize(item.costsheetNumber),
                        costsheetUpdatedOn: this.formatDate(item.costsheetUpdatedOn),
                        costsheetItemQuantity: validItems[0]?.costsheetItemQuantity || 0,
                        costsheetItemLandedCost: validItems[0]?.costsheetItemLandedCost || 0,
                        itemasterAverageprice: validItems[0]?.costsheetItemsId.itemasterAverageprice || 0,
                    };
                });
                const sortedArray = this.purchaseHistoryList
                    .filter((history) => history.costsheetItems && history.costsheetItems.length > 0)
                    .sort((a, b) => new Date(b.costsheetUpdatedOn).getTime() - new Date(a.costsheetUpdatedOn).getTime());
                if (sortedArray.length > 0) {
                    const firstValidCostsheet = sortedArray[0].costsheetItems.filter((costItem: any) => costItem !== null);
                    if (firstValidCostsheet.length > 0) {
                        this.lastPurchaseCost = firstValidCostsheet[0].costsheetItemUnitcost.toFixed(2);
                    }
                }
                if (this.purchaseHistoryList.length > 0) {
                    this.averagePrice = this.averagePrice / this.purchaseHistoryList.length;
                }
            }
            this.partnumber = this.ItemDetails.itemasterNumber;
            this.brandname = this.ItemDetails.itemasterBrandId.brandName;
            this.DetailsModal.open();
        });
    }

    onPageSizeChange(data: any) {
        this.currentPage = 0;
        this.toggleDetailsModal(data, true);
    }

    changePage(page: number, data: any) {
        if (page >= 0 && page < this.totalPages) {
            this.currentPage = page;
            this.toggleDetailsModal(data, true);
        }
    }

    onPageSizeSalesChange(data: any) {
        this.currentSalesPage = 0;
        this.toggleDetailsModal(data, true);
    }

    changeSalesPage(page: number, data: any) {
        if (page >= 0 && page < this.totalSalesPages) {
            this.currentSalesPage = page;
            this.toggleDetailsModal(data, true);
        }
    }

    toggleDetailsModal(data: any, preserveTab: boolean = false) {
        if (!preserveTab) {
            this.tab = 'purchase';
        }
        this.poHistory = true;
        if (this.tab.toLowerCase() === 'sales') {
            this.filteredParams.page = this.currentSalesPage;
            this.filteredParams.size = this.pageSizeSales;
        } else {
            this.filteredParams.page = this.currentPage;
            this.filteredParams.size = this.pageSize;
        }
        this.purchaseHistoryList = [];
        this.salesHistoryList = [];
        this.authService
            .getItem_transaction_details_by_masterId({
                itemMasterId: data.itemasterId,
                companyId: this.companyId,
                page: this.filteredParams.page,
                size: this.filteredParams.size,
            })
            .subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    this.poHistory = false;
                    const purchaseHistory = rData.data.purchaseHistory;
                    const saleHistory = rData.data.saleHistory;
                    const returnHistory = rData.data.purchaseReturnHistory;
                    const saleReturnHistory = rData.data.saleReturnHistory;
                    const transferHistory = rData.data.transferDetails;
                    this.purchaseTotal = rData.data.totalPurchaseCostSumPO;
                    this.salesTotal = rData.data.totalUnitCostSumSO;
                    this.currentPage = purchaseHistory.number;
                    this.totalPages = purchaseHistory.totalPages;
                    this.purchaseHistoryList = purchaseHistory.content.map((item: any) => {
                        return {
                            ...item,
                            supplierName: item.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierName || 'Unknown Supplier',
                            costsheetInvoiceNumber: item.costsheetInvoiceNumber ? this.capitalize(item.costsheetInvoiceNumber) : '-',
                            costsheetUpdatedOn: this.formatDate(item.costsheetApprovedDate),
                            costsheetItemQuantity: item.costsheetItems ? item.costsheetItems[0].costsheetItemQuantity : 0,
                            costsheetItemLandedCost: item.costsheetItems ? item.costsheetItems[0].costsheetItemLandedCost : 0,
                            costsheetItemUnitcost: item.costsheetItems ? item.costsheetItems[0].costsheetItemUnitcost : 0,
                            costsheetReturnInvoiceNumber: '-',
                            purchaseorderTransactionType: item.costsheetPurchaseOrder?.purchaseorderTransactionType == 1 ? true : false,
                            poType: item.costsheetPurchaseOrder?.purchaseorderType?.purchaseTypeName,
                            type: 0,
                        };
                    });
                    returnHistory.content.map((item: any) => {
                        let temp = {
                            supplierName: item.costsheetReturnCostSheet.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierName || 'Unknown Supplier',
                            costsheetInvoiceNumber: item.costsheetReturnCostSheet.costsheetInvoiceNumber
                                ? this.capitalize(item.costsheetReturnCostSheet.costsheetInvoiceNumber)
                                : '-',
                            costsheetReturnInvoiceNumber: item.costsheetReturnInvoiceNumber ? this.capitalize(item.costsheetReturnInvoiceNumber) : '-',
                            costsheetUpdatedOn: this.formatDate(item.costsheetReturnApprovedDate),
                            costsheetItemQuantity: item.costsheetReturnItems ? -item.costsheetReturnItems[0].csReturnItemQuantity : 0,
                            costsheetItemLandedCost: '-',
                            costsheetItemUnitcost: item.costsheetReturnItems ? -item.costsheetReturnItems[0].csReturnItemUnitcost : 0,
                            type: 1,
                        };
                        this.purchaseHistoryList.push(temp);
                    });
                    this.currentSalesPage = saleHistory.number;
                    this.totalSalesPages = saleHistory.totalPages;
                    this.salesHistoryList = saleHistory.content.map((item: any) => {
                        return {
                            ...item,
                            salesorderInvoiceNumber: item.salesorderInvoiceNumber,
                            customerName:
                                item.salesorderCustomer?.customerType == 1
                                    ? item.salesorderCustomer?.customerCompanyName
                                    : item.salesorderCustomer?.customerContactName,
                            salesorderInvoiceDate: item.salesorderApprovedeDate
                                ? this.formatDate(item.salesorderApprovedeDate)
                                : this.formatDate(item.salesorderInvoiceDate),
                            salesitemQuantity: item.salesItems ? item.salesItems[0].salesitemQuantity : 0,
                            salesitemUnitcost: item.salesItems ? item.salesItems[0].salesitemUnitcost : 0,
                            type: 0,
                        };
                    });
                    saleReturnHistory.content.map((item: any) => {
                        let temp = {
                            salesorderInvoiceNumber: item.salesReturnInvoiceNumber,
                            customerName:
                                item.salesReturnSalesOrder.salesorderCustomer?.customerType == 1
                                    ? item.salesReturnSalesOrder.salesorderCustomer?.customerCompanyName
                                    : item.salesReturnSalesOrder.salesorderCustomer?.customerContactName,
                            salesorderInvoiceDate: item.salesReturnApprovedDate
                                ? this.formatDate(item.salesReturnApprovedDate)
                                : this.formatDate(item.salesReturnUpdatedOn),
                            salesitemQuantity: item.salesReturnItems ? -item.salesReturnItems[0].salesItemReturnedQuantity : 0,
                            salesitemUnitcost: item.salesReturnItems
                                ? -(item.salesReturnItems[0].salesReturnItemUnitcost / item.salesReturnItems[0].salesItemReturnedQuantity)
                                : 0,
                            type: 1,
                        };
                        this.salesHistoryList.push(temp);
                    });
                    this.stockHistoryList = rData.data.itemstockdetails.content.map((stock: any) => {
                        return {
                            ...stock,
                            branch: stock.iteminventoryBranch ? stock.iteminventoryBranch.branchName : '-',
                            currentStock: stock.iteminventoryStockQuantity ? stock.iteminventoryStockQuantity.toFixed(2) : '0.00',
                            totalPurchased: stock.itemMaster ? stock.itemMaster.totalPurchasedQuantity.toFixed(2) : '0.00',
                            totalSold: stock.itemMaster ? stock.itemMaster.totalSoldQuantity.toFixed(2) : '0.00',
                            totalPurchaseReturned: stock.itemMaster ? stock.itemMaster.totalPurchaseReturnQuantity.toFixed(2) : '0.00',
                            totalSoldReturned: stock.itemMaster ? stock.itemMaster.totalSoldReturnQuantity.toFixed(2) : '0.00',
                        };
                    });

                    this.currentTransferPage = transferHistory.number;
                    this.totalTransferPages = transferHistory.totalPages;
                    this.transferHistoryList = transferHistory.content.map((item: any) => {
                        return {
                            ...item,
                            bTransferNumber: item.bTransferNumber,
                            fromBranchName: item.fromBranchName,
                            bItemquantity: item.bItemquantity,
                            toBranchName: item.toBranchName,
                            asigneeName: item.asigneeName,
                            bTransferStatus: item.bTransferStatus,
                            iniDate: this.formatDate(item.bTransferCreatedOn),
                            iniBy: item.bTransferRequestedBy?.userName,
                            recDate: this.formatDate(item.bTransferReceivedOn),
                            recBy: item.bTransferReceived?.userName,
                        };
                    });
                }
            });
        this.partnumber = data.itemasterNumber;
        this.brandname = data.itemasterBrandId.brandName;
        this.ItemDetails = data;
        this.ItemDetails.createdby = this.userList.find((item: any) => item.userId === data.itemasterCreatedBy).userName;
        this.ItemDetails.updatedby = this.userList.find((item: any) => item.userId === data.itemasterUpdatedBy).userName;
        this.DetailsModal.open();
    }

    getTotalPurchaseQuantity(): number {
        return this.purchaseHistoryList.reduce((total, item) => {
            return total + (item.costsheetItemQuantity || 0);
        }, 0);
    }

    getTotalSalesQuantity(): string {
        const total = this.salesHistoryList.reduce((sum: number, item: any) => {
            return sum + (item.salesitemQuantity || 0);
        }, 0);
        return total;
    }

    getAllUserList() {
        this.authService.get_user_list().subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.userList = rData.data;
            }
        });
    }

    toggleBranchStockModal(value: any) {
        value ? this.getItemDetailsById(value) : '';
        this.showBranchStockModal.open();
    }
    toggleReservedStockModal(value: any) {
        value ? this.getItemReserveDetailsById(value) : '';
        console.log('-----value-----', value);
        this.reservestockModal.open();
    }
    getItemReserveDetailsById(value: any) {
        this.itemasterService.getItemReserveDetails({ itemasterId: value }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.reservestockDetails = rData.data.map((item: any) => ({
                    Type: item.stockReserveStatus == 0 ? 'Sales' : 'transfer',
                    Invoice: item.stockReserveStatus == 0 ? item.stockReserveSalesorderId?.salesorderNumber : item.stockreserveTransfer?.bTransferNumber,
                    quantity: item.stockReserveQuantity,
                    status: item.stockReserveStatus == 0 ? item.stockReserveSalesorderId?.salesorderStatus : item.stockreserveTransfer?.bTransferStatus,
                    stockReserveStatus: item.stockReserveStatus,
                    assignedDate:
                        item.stockReserveStatus == 0 ? item.stockReserveSalesorderId?.salesorderCreatedOn : item.stockreserveTransfer?.bTransferAssignedOn,
                }));
            }
        });
    }
    getAllCompanyList() {
        this.authService.getCompanyList().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.companyList = rData.data;
                this.companyId = rData.data[0].companyId;
                this.onCompanyChange(this.companyId);
                this.getLockedatributeList(this.companyId);
                this.searchSpares('');
            }
        });
    }

    onCompanyChange($event: any, search = false) {
        if ($event) {
            this.companyId = $event;
            this.authService.sales_margin_list_by_companyId({ companyId: this.companyId }).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    if (rData.data.length == 0) {
                        Swal.fire({
                            icon: 'warning',
                            title: 'Margins are not yet created?',
                            text: 'This action will redirect the margin settings page. Do you want to proceed?',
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
                                this.router.navigate(['/access-module/settings/general-settings'], {});
                            }
                        });
                    }
                    this.salesMarginData = rData.data !== null ? rData.data : [];
                    this.authService.getBranchListByCompany({ companyId: $event }).subscribe((rData) => {
                        if (rData.status == 'Success') {
                            // this.branchList = rData.data;
                            this.branchList = [{ branchId: 0, branchName: 'All Branches' }, ...rData.data];
                            if (this.userRoleLevel == 5) {
                                this.branchId = this.allowedBranches[0].userBranchMasterId.branchId;
                            } else {
                                this.branchId = this.branchList.length > 0 ? this.branchList[0]['branchId'] : '0';
                            }
                        }
                    });
                }
            });
        } else {
            this.companyId = '0';
            this.branchId = '0';
        }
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

    getLockedatributeList(companyId: any) {
        this.itemasterService.getLockedatributeList({ companyId: companyId }).subscribe((rdata: any) => {
            if (rdata.status == 'Success') {
                this.lockedList = rdata.data;
                this.createAttributeForm(rdata.data);
                this.initializeSearchResults(rdata.data);
            }
        });
    }

    getAllBrandList() {
        this.authService.brand_list().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.brandList = rData.data.filter((brand: any) => Number(brand.brandCompany.companyId) === Number(this.companyId));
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

    searchAttribute(searchTerm: string, attribute: any) {
        if (!searchTerm) {
            this.searchResults[attribute.attributeName] = attribute.attributeValueItems || [];
        } else {
            this.searchResults[attribute.attributeName] = attribute.attributeValueItems?.filter(
                (item: { attributevalueContent: string; attributevalueCode: string }) =>
                    item.attributevalueContent?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    item.attributevalueCode?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
    }

    initializeEmptyRows() {
        if (!this.itemmasterList || this.itemmasterList.length === 0) {
            this.itemmasterList = Array.from({ length: 10 }, () => ({
                itemasterNumber: '',
                itemCategory: '',
                itemsubCategory: '',
                itemCompanyName: '',
                itemasterSKU: '',
                action: '',
            }));
        }
    }

    searchSpares(partNumber: any) {
        if (this.companyId != '0') {
            if (this.companyId != '0' || this.brandId != '0' || this.typeId != '0' || partNumber || this.searchItemName) {
                this.itemsLoad = true;
                this.itemList = [];
                if (partNumber) partNumber = this.trimSpaceValue(partNumber);
                if (this.searchItemName) this.searchItemName = this.trimSpaceValue(this.searchItemName, true);
                const searchCriteria = {
                    companyId: this.companyId || '0',
                    branchId: this.branchId || '0',
                    brandvalueId: this.brandId || '0',
                    typevalueId: this.typeId || '0',
                    unitvalueId: this.unitId || '0',
                    partNumber: partNumber,
                    itemName: this.searchItemName,
                    isWildcardSearch: this.isWildcardSearch,
                };
                this.itemasterService.getItemMasterListByPartNumber(searchCriteria).subscribe((rdata: any) => {
                    if (rdata.status == 'Success') {
                        this.itemList = rdata.data.map((item: any) => {
                            item.itemasterBaseprice = Number(item.itemasterBaseprice);
                            item.itemasterAverageprice = Number(item.itemasterAverageprice);
                            item.itemRetailPrice = Number(item.itemRetailPrice);
                            if (item.itemasterAverageprice) {
                                const filteredRow = this.salesMarginData.find(
                                    (row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                                        row.marginType === 1 &&
                                        item.itemasterAverageprice >= row.marginLimitStart &&
                                        item.itemasterAverageprice <= row.marginLimitEnd
                                );
                                if (filteredRow) {
                                    this.saleMargin = filteredRow.marginSales;
                                } else {
                                    this.saleMargin = '0';
                                }
                            } else {
                                const filteredRow = this.salesMarginData.find(
                                    (row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                                        row.marginType === 1 && item.itemasterBaseprice >= row.marginLimitStart && item.itemasterBaseprice <= row.marginLimitEnd
                                );
                                if (filteredRow) {
                                    this.saleMargin = filteredRow.marginSales;
                                } else {
                                    this.saleMargin = '0';
                                }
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
                                itemReserved: item.totalReservedQuantity,
                                itemBranchstock: item.totalBranchStock,
                                itemBinloc: item.binLoc,
                                itemasterAverageprice: item.itemasterAverageprice,
                                itemRetailPrice: Number(
                                    item.itemasterAverageprice
                                        ? (
                                              parseFloat(item.itemasterAverageprice) +
                                              (parseFloat(item.itemasterAverageprice) * parseFloat(this.saleMargin)) / 100
                                          ).toFixed(2)
                                        : (
                                              parseFloat(item.itemasterBaseprice) +
                                              (parseFloat(item.itemasterBaseprice) * parseFloat(this.saleMargin)) / 100
                                          ).toFixed(2)
                                ),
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

    clearsearch() {
        if (this.companyList && this.companyList.length > 0) {
            this.companyId = this.selectedCompanyId;
            this.onCompanyChange(this.companyId);
        }
        this.selectedBrandId = '';
        for (const attribute of this.lockedList) {
            this.searchTerm[attribute.attributeName] = '';
            attribute.attributevalueId = '';
        }
        this.brandId = '';
        this.typeId = '';
        this.searchItemName = '';
        this.searchItem = '';
        this.getLockedatributeList(this.companyId);
        this.noDataFound = false;
        this.hasDatabaseValue = false;
        this.searchSpares('');
    }
    formatAdjustedStock(value: string): string {
        const num = Number(value);
        if (isNaN(num)) return value;
        return num > 0 ? `+${num}` : `${num}`;
    }
    getItemDetailsById(value: any) {
        this.itemasterService.getItemMasterDetails({ itemasterId: value }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.stockDetails = rData.data.itemInventoryDetails.map(
                    (item: {
                        outtransistStockQuantity: string;
                        intransistStockQuantity: string;
                        totalstockCheckOut: string;
                        totalstockCheckIn: string;
                        totalstockAdjustOut: string;
                        totalstockAdjustIn: any;
                        reservedStockQuantity: any;
                        totalSoldReturnQuantity: any;
                        totalSoldQuantity: any;
                        totalPurchaseReturnQuantity: any;
                        totalPurchasedQuantity: any;
                        iteminventoryBranch: { branchName: any };
                        iteminventoryStockQuantity: any;
                        iteminventoryIsle: any;
                        iteminventoryRack: any;
                    }) => ({
                        branchName: item.iteminventoryBranch.branchName,
                        stock: item.reservedStockQuantity
                            ? parseFloat(item.iteminventoryStockQuantity) - parseFloat(item.reservedStockQuantity)
                            : item.iteminventoryStockQuantity,
                        iteminventoryIsle:
                            item.iteminventoryIsle && item.iteminventoryIsle.branchBinconfigIsleName
                                ? this.toUpperCase(item.iteminventoryIsle.branchBinconfigIsleName)
                                : '-',
                        iteminventoryRack: item.iteminventoryRack ? item.iteminventoryRack : '-',
                        purchased: item.totalPurchasedQuantity,
                        purchaseFReturn: item.totalPurchaseReturnQuantity,
                        sold: item.totalSoldQuantity,
                        soldReturn: item.totalSoldReturnQuantity,
                        reservedStock: item.reservedStockQuantity,
                        totalstockAdjustIn: item.totalstockAdjustIn,
                        totalstockAdjustOut: item.totalstockAdjustOut,
                        totalstockCheckIn: item.totalstockCheckIn,
                        totalstockCheckOut: item.totalstockCheckOut,
                        totalstockTransIn: item.intransistStockQuantity,
                        totalstockTransOut: item.outtransistStockQuantity,
                    })
                );
            }
        });
    }

    handleFilterItemMaster(eventData: any) {
        if (eventData.reset) {
            this.clearsearch();
        } else {
            this.companyId = eventData.companyId ? eventData.companyId : this.companyList[0].companyId;
            this.brandId = eventData.brandId ? eventData.brandId : '0';
            this.typeId = eventData.typeId ? eventData.typeId : '0';
            this.unitId = eventData.unitId ? eventData.unitId : '0';
            this.branchId = eventData.branchId ? eventData.branchId : '0';
            this.searchItemName = eventData.searchItemName ? eventData.searchItemName : '';
            this.isWildcardSearch = eventData.isWildcardSearch ? eventData.isWildcardSearch : false;
            this.searchItem = eventData.searchItem ? eventData.searchItem : '';
            this.codeId = eventData.codeId ? eventData.codeId : '0';
            this.onCompanyChange(eventData.companyId, true);
            this.searchSpares(eventData.partNumber);
        }
    }

    navigateToItemMaster(value: any) {
        const encryptedParams = CryptoJS.AES.encrypt(String(value), environment.secret_key).toString();
        this.router.navigate(['/access-module/inventory/item-master-list/item-master-new'], { queryParams: { param: encryptedParams } });
    }

    toggleSupersededPartsModal(item: any) {
        this.itemasterService.getSupersededItemDetails({ itemasterNumber: item.itemasterNumber, companyId: this.companyId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.supersessionList = rData.data.map((item: any) => {
                    const totalStock =
                        item.itemInventoryDetails?.reduce((sum: number, eachItem: any) => sum + (parseFloat(eachItem?.iteminventoryStockQuantity) || 0), 0) ||
                        0;

                    const reservedStock = parseFloat(item?.totalReservedQuantity) || 0;
                    const branchStock =
                        this.branchId != 0
                            ? item?.itemInventoryDetails?.find((eachItem: any) => eachItem?.iteminventoryBranch?.branchId == this.branchId)
                                  ?.iteminventoryStockQuantity || 0
                            : '';

                    return {
                        ...item,
                        itemStock: totalStock - reservedStock,
                        itemBranchstock: branchStock,
                    };
                });
                this.ItemDetails = item;
                this.supersessionModal.open();
            }
        });
    }

    closeModal() {
        this.barCodeItems = [];
        this.barcodePrintModal.close();
    }
    toggleBarCodePrintModal(item: any) {
        this.barCodeItems = [];
        this.barCodeItems.push(item);
        this.barcodePrintModal.open();
    }

    printBarCode() {
        try {
            const items = this.barCodeItems;

            if (!items || !items.length) {
                this.appService.createToast('No items selected to print', 'warning');
                return;
            }

            // ---------------- LABEL XML (STATIC TEMPLATE) ----------------
            const labelXml = `<?xml version="1.0" encoding="utf-8"?>
<DesktopLabel Version="1">
  <DYMOLabel Version="4">
    <Description>DYMO Label</Description>
    <Orientation>Landscape</Orientation>
    <LabelName>Small1976411</LabelName>

    <DynamicLayoutManager>
      <LabelObjects>

        <!-- BARCODE -->
        <BarcodeObject>
          <Name>Barcode</Name>
          <BarcodeFormat>Code128Auto</BarcodeFormat>
          <Data>
            <DataString>PLACEHOLDER</DataString>
          </Data>
          <HorizontalAlignment>Center</HorizontalAlignment>
          <VerticalAlignment>Middle</VerticalAlignment>
          <Size>AutoFit</Size>
          <TextPosition>None</TextPosition>
        </BarcodeObject>

        <!-- PART NUMBER -->
        <TextObject>
          <Name>TextPartNumber</Name>
          <HorizontalAlignment>Center</HorizontalAlignment>
          <VerticalAlignment>Middle</VerticalAlignment>
          <FormattedText>
            <LineTextSpan>
              <TextSpan>
                <Text>PART_NO</Text>
                <FontInfo>
                  <FontName>Segoe UI</FontName>
                  <FontSize>11</FontSize>
                  <IsBold>True</IsBold>
                </FontInfo>
              </TextSpan>
            </LineTextSpan>
          </FormattedText>
        </TextObject>

        <!-- BRAND -->
        <TextObject>
          <Name>TextBrand</Name>
          <HorizontalAlignment>Left</HorizontalAlignment>
          <VerticalAlignment>Middle</VerticalAlignment>
          <FormattedText>
            <LineTextSpan>
              <TextSpan>
                <Text>BRAND</Text>
                <FontInfo>
                  <FontName>Segoe UI</FontName>
                  <FontSize>6</FontSize>
                </FontInfo>
              </TextSpan>
            </LineTextSpan>
          </FormattedText>
        </TextObject>

        <!-- COMPANY -->
        <TextObject>
          <Name>TextCompany</Name>
          <HorizontalAlignment>Center</HorizontalAlignment>
          <VerticalAlignment>Middle</VerticalAlignment>
          <FormattedText>
            <LineTextSpan>
              <TextSpan>
                <Text>COMPANY</Text>
                <FontInfo>
                  <FontName>Segoe UI</FontName>
                  <FontSize>5</FontSize>
                </FontInfo>
              </TextSpan>
            </LineTextSpan>
          </FormattedText>
        </TextObject>

        <!-- TYPE -->
        <TextObject>
          <Name>TextType</Name>
          <HorizontalAlignment>Right</HorizontalAlignment>
          <VerticalAlignment>Middle</VerticalAlignment>
          <FormattedText>
            <LineTextSpan>
              <TextSpan>
                <Text>TYPE</Text>
                <FontInfo>
                  <FontName>Segoe UI</FontName>
                  <FontSize>4</FontSize>
                </FontInfo>
              </TextSpan>
            </LineTextSpan>
          </FormattedText>
        </TextObject>

      </LabelObjects>
    </DynamicLayoutManager>
  </DYMOLabel>
</DesktopLabel>`;

            // ---------------- PRINTER SELECTION ----------------
            const printers = dymo.label.framework.getPrinters();
            if (!printers.length) {
                alert('No DYMO printers found');
                return;
            }

            const printerName = printers.find((p: any) => p.printerType === 'LabelWriterPrinter')?.name || printers[0].name;

            // ---------------- HELPERS ----------------
            const escapeXml = (val: any): string =>
                String(val ?? '')
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;')
                    .replace(/'/g, '&apos;');

            const qty = Number(this.printQuantity ?? 1);

            // ---------------- LABEL SET XML (DYNAMIC DATA) ----------------
            const labelSetXml = `
<LabelSet>
  ${items
      .map((item: any) =>
          Array.from({ length: qty })
              .map(
                  () => `
    <LabelRecord>
      <ObjectData Name="Barcode">${escapeXml(item.itemasterId)}</ObjectData>
      <ObjectData Name="TextPartNumber">${escapeXml(item.itemasterNumber)}</ObjectData>
      <ObjectData Name="TextBrand">${escapeXml(item.brandName)}</ObjectData>
      <ObjectData Name="TextCompany">${escapeXml(item.itemCompanyName)}</ObjectData>
      <ObjectData Name="TextType">
        ${escapeXml(item?.itemAttribute?.[0]?.itemattributeValueId?.attributevalueContent)}
      </ObjectData>
    </LabelRecord>
  `
              )
              .join('')
      )
      .join('')}
</LabelSet>`;

            // ---------------- PRINT ----------------
            dymo.label.framework.printLabelAsync(printerName, '', labelXml, labelSetXml);
        } catch (err) {
            console.error('DYMO print error', err);
            this.appService.createToast('Barcode print failed', 'error');
        }
    }

    
getClassInfo(cls: string) {

  if (!cls) return { icon: '', label: 'Unclassified' };

  if (cls === 'DEAD')
    return { icon: '🔴', label: 'High Risk Stock' };

    if (cls === 'NEW')
    return { icon: '🟣', label: 'New Stock' };

  const green  = ['AF','BF','CF'];
  const yellow = ['AN','BN','CN'];
  const orange = ['AS','BS','CS'];

  if (green.includes(cls))
    return { icon: '🟢', label: 'AF,BF,CF' };

  if (yellow.includes(cls))
    return { icon: '🔵', label: 'AN,BN,CN' };

  if (orange.includes(cls))
    return { icon: '🟡', label: 'AS,BS,CS' };

  return { icon: '', label: 'Unclassified' };
}
}
