import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { debounceTime, map, Subject, switchMap } from 'rxjs';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-item-special-price-list',
  templateUrl: './item-special-price-list.component.html',
  styleUrls: ['./item-special-price-list.component.css']
})
export class ItemSpecialPriceListComponent {

  @ViewChild('DetailsModal') DetailsModal !: ModalComponent;
  @ViewChild('showBranchStockModal') showBranchStockModal !: ModalComponent;
  @ViewChild('supersessionModal') supersessionModal !: ModalComponent;
  @ViewChild('reservestockModal') reservestockModal !: ModalComponent;
  @ViewChild('NewItemAddModal') NewItemAddModal!: ModalComponent;
  tab: string = 'purchase';
  searchItemCode: string = '';
  searchItemName: string = '';
  isWildcardSearch: boolean = false;
  brandId: string = '0';
  typeId: string = '0';
  unitId: string = '0';
  codeId: string = '0';
  saleMargin: string = '0';
  LSPMargin: string = '0';
  hasDatabaseValue: boolean = false;
  itemmasterList: any[] = [];
  lockedList: any[] = [];
  companyId: any;
  brandvalueId: any;
  searchTerm: { [key: string]: string } = {};
  searchResults: { [key: string]: any[] } = {};
  companyList: any[] = [];
  brandList: any[] = [];
  userList: any[] = [];
  specialPriceHistory: any[] = [];
  branchId: any = '0';
  noDataFound: boolean = false;
  ItemDetails: any;
  attributeForm: FormGroup | undefined;
  itemMasterParams!: FormGroup;
  reservestockDetails: any[] = [];
  stockDetails: any[] = [];
  purchaseHistoryList: any[] = [];
  salesHistoryList: any[] = [];
  transferHistoryList: any[] = [];
  stockHistoryList: any[] = [];
  partnumber: string = '';
  brandname: string = '';
  search: string = '';
  selectedBrandId: string = '';
  lastPurchaseCost = 0.00;
  averagePrice = 0.00;
  salesMarginData: any = [];
  itemsLoad: boolean = false;
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  supersessionList: any[] = [];
  allowedBranches: any[] = [];
  itemList: any[] = [];
  branchList: any;
  poHistory: boolean = false;
  pageSize = 10;
  pageSpecialPriceSize = 20;
  currentPage = 0;
  totalPages = 0;
  currentSpecialPricePage = 0;
  totalSpecialPricePages = 0;
  pageSizeSales = 20;
  currentSalesPage = 0;
  totalSalesPages = 0;
  pageSizeTransfer = 20;
  currentTransferPage = 0;
  totalTransferPages = 0;
  purchaseTotal: any;
  salesTotal: any;
  isSubmitItemForm = false;
  specialPriceParams!: FormGroup;
  previousValues: { [key: number]: string } = {};
   is_btn_active = false;
   isEdit = true;
  filteredParams = {
    'page': 0,
    'size': 20,
  }
  isLoading: boolean = true;
  isSubmitForm = false;
  allItemList: any[] = [];
  searchSubject = new Subject<string>();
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
    private authService: PostAuthService,
  ) {
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.branchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.companyId = this.selectedCompanyId;
      this.searchSpares();
      this.getLockedatributeList(this.companyId);
      this.getAllBrandList();
      this.getMarginsData(this.companyId);
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.companyId = this.selectedCompanyId.toString();
      this.onCompanyChange(this.selectedCompanyId);
      this.getLockedatributeList(this.companyId);
      this.getAllBrandList();
      this.searchSpares();
    } else {
      this.getAllCompanyList();
      this.getAllBrandList();
    }

        this.specialPriceParams = this.fb.group({
            specialPriceId: [''],
            specialPriceitemmaster: [Object],
            specialPriceItem: [null],
            specialPriceQuantity: [''],
            specialPriceCreatedBy: [''],
            specialPriceCreatedOn: [''],
            specialPriceUpdatedBy: [''],
            specialPriceUpdatedOn: [''],
            specialPricedeleteFlag: [false],
            companyId: [''],
            branchId: [''],
            specialPricebrand: [''],
            attributeList: [[]],
            specialPriceattributeId: [''],
            specialPriceValueId: [''],
            specialPriceunitId: [''],
            SpecialPrice: [0,[Validators.required, Validators.min(0)]],
            AverageCost: [0],
            specialPricereason:['',[Validators.required]]
        });
    this.itemMasterParams = this.fb.group({
      itemasterId: [''],
      itemasterNumber: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      itemasterName: ['', [Validators.required, Validators.maxLength(90), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      itemasterNameView: [''],
      itemasterBaseCost: ['0', [Validators.maxLength(10), Validators.pattern('[0-9]+')]],
      itemasterBarcode: [''],
      itemasterBrandName: ['', [Validators.required]],
      itemasterBaseprice: ['0.00', [Validators.min(0)]],
      itemasterUnitName: [''],
      itemasterTypeName: [''],
      itemasterSpecialprice: ['',[Validators.required, Validators.min(0)]],
      index: [''],
      specialPricereason: ['', [Validators.required]]
    });

    this.searchSubject
                .pipe(
                    debounceTime(300),
                    switchMap((partNumber) => {
                        return this.itemasterService.getUniqueItemMasterListByBranchId({
                            companyId: this.selectedCompanyId,
                            partNumber: partNumber,
                        });
                    })
                )
                .subscribe((rdata: any) => {
                    if (rdata.status === 'Success') {
                        this.allItemList = rdata.data.map((item: any) => {
                            return {
                                ...item,
                                itemasterId: item.itemasterId,
                                itemasterNumber: this.capitalize(item.itemasterNumber),
                                unitName: ' (' + this.capitalize(item.itemasterUnitId.unitName) + ')',
                                itemUnitId: item.itemasterUnitId.unitID,
                                itemdisplay: `${this.capitalize(item.itemasterNumber)} - ${this.capitalize(item.itemasterName)}`,
                            };
                        });
                    }
                });
            setTimeout(() => {
                this.isLoading = false;
            }, 1000);
  };

  ngOnInit(): void {
    this.getAllUserList();
    this.isLoading = false;
  }
  onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
    }
  }

      onPOItemChange(event: any, type: boolean): void {
        const selectedItemID = event.itemasterId;

        let itemMaster: any;
        if (selectedItemID) {
            let itemDetails = this.allItemList.filter((item: any) => item.itemasterId === selectedItemID);
            if (itemDetails.length > 0) {
                itemMaster = itemDetails[0];
                this.specialPriceParams.patchValue({
                    specialPriceitemmaster: itemMaster,
                    specialPriceunitId: itemMaster.itemasterUnitId?.unitID,
                    salesitembrand: '',
                });
                this.getbrandList(itemMaster.itemasterNumber);
                this.itemList = [];
            } else {
                this.getItemDetails(selectedItemID).subscribe((fetchedItemMaster) => {
                    itemMaster = fetchedItemMaster;
                    this.getbrandList(itemMaster.itemasterNumber);
                    if (itemMaster) {
                        this.specialPriceParams.patchValue({
                            specialPriceitemmaster: itemMaster,
                            specialPriceunitId: itemMaster.itemasterUnitId?.unitID,
                            salesitembrand: '',
                        });
                    } else {
                    }
                });
            }
        }
    }
    onItemChange(event: any): void {
        const partNumber = event.target.value;
        if (this.previousValues !== partNumber) {
            this.previousValues = partNumber;
            this.searchSubject.next(partNumber);
        }
    }
        getItemDetails(itemasterId: any) {
            return this.itemasterService.getItemDetails({ itemasterId }).pipe(
                map((rData: any) => {
                    if (rData.status == 'Success') {
                        return rData.data;
                    } else {
                        return null;
                    }
                })
            );
        }
  handleEnterKey(searchTerm: string | undefined): void {
        const trimmedTerm = (searchTerm || '').trim();

        const match = this.itemList.find((item) => item.itemasterNumber.toLowerCase() === trimmedTerm.toLowerCase());

        if (match) {
            this.onPOItemChange(match.itemasterId, true);
        }
    }

        onBrandChange(brandId: any) {
        if (brandId) {
            this.itemasterService
                .getItemTypeListByPartNumnberAndBrand({ partNumber: this.specialPriceParams.value.specialPriceitemmaster?.itemasterNumber, brandId: brandId,companyId: this.selectedCompanyId,unitId:this.specialPriceParams.value.specialPriceunitId })
                .subscribe((rdata: any) => {
                    if (rdata.status === 'Success') {
                        const outputArray: any[] = [];
                        rdata.data.forEach((item: { itemattributeParentId: any; itemattributeValueId: any }) => {
                            const parentAttribute = item.itemattributeParentId;
                            const existingAttribute = outputArray.find((attr) => attr.attributeId === parentAttribute.attributeId);
                            if (existingAttribute) {
                                existingAttribute.attributeValueItems.push(item.itemattributeValueId);
                            } else {
                                const newAttribute = {
                                    ...parentAttribute,
                                    attributeValueItems: [item.itemattributeValueId],
                                };
                                outputArray.push(newAttribute);
                            }
                        });
                        console.log('--------outputArray-----------', outputArray);
                        this.specialPriceParams.patchValue({ attributeList: outputArray, specialPriceValue: '' });
                    }
                });
        } else {
            // const salesItems = this.createSalesParams.get('salesItems') as FormArray;
            // salesItems.at(index).patchValue({
            //   salesitembrand: '',
            //   attributeList: []
            // });
        }
    }
        specialonCustomFieldValueChange(attribute:any) {
          console.log("---------attribute-------",attribute)
          this.specialPriceParams.patchValue({
            specialPriceattributeId:attribute.attributeId,
          });
        this.itemasterService
            .getItemDetailsByparams({
                partNumber: this.specialPriceParams.value.specialPriceitemmaster?.itemasterNumber,
                brandId: this.specialPriceParams.value.specialPricebrand,
                valueId: this.specialPriceParams.value.specialPriceValueId,
                branchId: this.specialPriceParams.value.branchId,
                unitId: this.specialPriceParams.value.specialPriceunitId,
                attribute:this.specialPriceParams.value.specialPriceattributeId,
                companyId:this.selectedCompanyId
            })
            .subscribe((rdata: any) => {
                if (rdata.status == 'Success') {
                    // console.log("---------------",rdata.data);
                    this.specialPriceParams.patchValue({
                        specialPriceitemmaster: rdata.data,
                        SpecialPrice:rdata.data.itemasterSpecialprice!=0?rdata.data.itemasterSpecialprice:null,
                        itemasterId:rdata.data.itemasterId,
                        AverageCost:rdata.data.itemasterAverageprice?rdata.data.itemasterAverageprice.toFixed(2):null
                    });
                }
            });
    }
        onDiscard(event: any) {
            if (this.specialPriceParams.dirty) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Discard this Item Master Create?',
                    text: 'The changes may not be saved and redirect to item master list. Do you want to proceed?',
                    showCancelButton: true,
                    confirmButtonText: 'DISCARD',
                    cancelButtonText: 'CANCEL',
                    reverseButtons: true,
                    padding: '2em',
                    customClass: {
                        popup: 'sweet-alert-popup',
                    },
                }).then((result: any) => {
                    if (result.value) {
                        this.router.navigate(['/access-module/settings/general-settings']);
                    }
                });
            } else {
                this.router.navigate(['/access-module/settings/general-settings']);
            }
        }
  getItemDetailsById(value: any) {
    this.itemasterService.getItemMasterDetails({ itemasterId: value }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.stockDetails = rData.data.itemInventoryDetails.map((item: {
          intransistStockQuantity: string;
          outtransistStockQuantity: string;
          totalstockCheckOut: string;
          totalstockCheckIn: string;
          totalspecialPriceOut: string;
          totalspecialPriceIn: string;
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
          totalspecialPriceIn: item.totalspecialPriceIn,
          totalspecialPriceOut: item.totalspecialPriceOut,
          totalstockCheckIn: item.totalstockCheckIn,
          totalstockCheckOut: item.totalstockCheckOut,
          totalstockTransIn: item.intransistStockQuantity,
          totalstockTransOut: item.outtransistStockQuantity,
        }));
      }
    });
  }
    getbrandList(partNumber: any) {
        this.itemasterService.getItemBrandListByPartNumnber({ partNumber: partNumber,companyId:this.selectedCompanyId }).subscribe((rdata: any) => {
            if (rdata.status == 'Success') {
                this.brandList = rdata.data;
            }
        });
    }
  onViewToggle(event: any) {
    if (event.target.checked) {
      this.router.navigate(['/access-module/inventory/item-advance-search']);
    } else {
      this.router.navigate(['/access-module/inventory/item-query-list']);
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  formatAdjustedStock(value: string): string {
    const num = Number(value);
    if (isNaN(num)) return value;
    return num > 0 ? `+${num}` : `${num}`;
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

  formatPrice(value: any): string {
    return !isNaN(+value) && value !== null && value !== undefined ? parseFloat(value).toFixed(2) : '0.00';
  }

  onBrandSelectionChange($event: any) {
    if ($event) this.brandId = $event;
    else this.brandId = '0';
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

  getAllUserList() {
    this.authService.get_user_list().subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.userList = rData.data;
      } else {
        this.appService.createToast('User cant be fetched, please contact administrator', 'danger');
      }
    });
  }

  onSpecialPricePageSizeChange() {
    this.currentSpecialPricePage = 0;
  }

  changeSpecialPricePage(page: number) {
    if (page >= 0 && page < this.totalSpecialPricePages) {
      this.currentSpecialPricePage = page;
    }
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

  onPageSizeTransferChange(data: any) {
    this.currentTransferPage = 0;
    this.toggleDetailsModal(data, true);
  }

  changeSalesPage(page: number, data: any) {
    if (page >= 0 && page < this.totalSalesPages) {
      this.currentSalesPage = page;
      this.toggleDetailsModal(data, true);
    }
  }

  getTotalPurchaseQuantity(): number {
    return this.purchaseHistoryList.reduce((total, item) => {
      return total + (item.costsheetItemQuantity || 0);
    }, 0)
  }

  getTotalSalesQuantity(): string {
    const total = this.salesHistoryList.reduce((sum: number, item: any) => {
      return sum + (item.salesitemQuantity || 0);
    }, 0);
    return total;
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
    this.authService.getItem_transaction_details_by_masterId({ "itemMasterId": data.itemasterId, "companyId": this.companyId, "page": this.filteredParams.page, "size": this.filteredParams.size }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.poHistory = false;
        const purchaseHistory = rData.data.purchaseHistory;
        const saleHistory = rData.data.saleHistory;
        const returnHistory = rData.data.purchaseReturnHistory;
        const saleReturnHistory = rData.data.saleReturnHistory;
        const transferHistory = rData.data.transferDetails;
        this.currentPage = purchaseHistory.number;
        this.totalPages = purchaseHistory.totalPages;
        this.purchaseTotal = rData.data.totalPurchaseCostSumPO
        this.salesTotal = rData.data.totalUnitCostSumSO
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
            type: 0
          };
        });
        returnHistory.content.map((item: any) => {
          let temp = {
            supplierName: item.costsheetReturnCostSheet.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierName || 'Unknown Supplier',
            costsheetInvoiceNumber: item.costsheetReturnCostSheet.costsheetInvoiceNumber ? this.capitalize(item.costsheetReturnCostSheet.costsheetInvoiceNumber) : '-',
            costsheetReturnInvoiceNumber: item.costsheetReturnInvoiceNumber ? this.capitalize(item.costsheetReturnInvoiceNumber) : '-',
            costsheetUpdatedOn: this.formatDate(item.costsheetReturnApprovedDate),
            costsheetItemQuantity: item.costsheetReturnItems ? -item.costsheetReturnItems[0].csReturnItemQuantity : 0,
            costsheetItemLandedCost: "-",
            costsheetItemUnitcost: item.costsheetReturnItems ? -item.costsheetReturnItems[0].csReturnItemUnitcost : 0,
            type: 1
          };
          this.purchaseHistoryList.push(temp);
        });
        this.currentSalesPage = saleHistory.number;
        this.totalSalesPages = saleHistory.totalPages;
        this.salesHistoryList = saleHistory.content.map((item: any) => {
          return {
            ...item,
            salesorderInvoiceNumber: item.salesorderInvoiceNumber,
            customerName: item.salesorderCustomer?.customerType == 1 ? item.salesorderCustomer?.customerCompanyName : item.salesorderCustomer?.customerContactName,
            salesorderInvoiceDate: item.salesorderApprovedeDate ? this.formatDate(item.salesorderApprovedeDate) : this.formatDate(item.salesorderInvoiceDate),
            salesitemQuantity: item.salesItems ? item.salesItems[0].salesitemQuantity : 0,
            salesitemUnitcost: item.salesItems ? item.salesItems[0].salesitemUnitcost : 0,
            type: 0
          };
        });
        saleReturnHistory.content.map((item: any) => {
          let temp = {
            salesorderInvoiceNumber: item.salesReturnInvoiceNumber,
            customerName: item.salesReturnSalesOrder.salesorderCustomer?.customerType == 1 ? item.salesReturnSalesOrder.salesorderCustomer?.customerCompanyName : item.salesReturnSalesOrder.salesorderCustomer?.customerContactName,
            salesorderInvoiceDate: item.salesReturnApprovedDate ? this.formatDate(item.salesReturnApprovedDate) : this.formatDate(item.salesReturnUpdatedOn),
            salesitemQuantity: item.salesReturnItems ? -item.salesReturnItems[0].salesItemReturnedQuantity : 0,
            salesitemUnitcost: item.salesReturnItems ? -(item.salesReturnItems[0].salesReturnItemUnitcost / item.salesReturnItems[0].salesItemReturnedQuantity) : 0,
            type: 1
          }
          this.salesHistoryList.push(temp);
        });
        this.stockHistoryList = rData.data.itemstockdetails.content.map((stock: any) => {
          return {
            ...stock,
            branch: stock.iteminventoryBranch ? stock.iteminventoryBranch.branchName : '-',
            currentStock: stock.iteminventoryStockQuantity ? (stock.iteminventoryStockQuantity).toFixed(2) : '0.00',
            totalPurchased: stock.itemMaster ? (stock.itemMaster.totalPurchasedQuantity).toFixed(2) : '0.00',
            totalSold: stock.itemMaster ? (stock.itemMaster.totalSoldQuantity).toFixed(2) : '0.00',
            totalPurchaseReturned: stock.itemMaster ? (stock.itemMaster.totalPurchaseReturnQuantity).toFixed(2) : '0.00',
            totalSoldReturned: stock.itemMaster ? (stock.itemMaster.totalSoldReturnQuantity).toFixed(2) : '0.00'
          }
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
            bTransferStatus: item.bTransferStatus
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

  toggleBranchStockModal(value: any) {
    value ? this.getItemDetailsById(value) : "";
    this.showBranchStockModal.open();
  }

  toggleReservedStockModal(value: any) {
    value ? this.getItemReserveDetailsById(value) : "";
    this.reservestockModal.open();
  }



  getItemReserveDetailsById(value: any) {
    this.itemasterService.getItemReserveDetails({ itemasterId: value }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.reservestockDetails = rData.data.map((item: any) => ({
          Type: item.stockReserveStatus == 0 ? "Sales" : "transfer",
          Invoice: item.stockReserveStatus == 0 ? item.stockReserveSalesorderId?.salesorderNumber : item.stockreserveTransfer?.bTransferNumber,
          quantity: item.stockReserveQuantity,
          status: item.stockReserveStatus == 0 ? item.stockReserveSalesorderId?.salesorderStatus : item.stockreserveTransfer?.bTransferStatus,
          stockReserveStatus: item.stockReserveStatus,
          assignedDate: item.stockReserveStatus == 0 ? item.stockReserveSalesorderId?.salesorderCreatedOn : item.stockreserveTransfer?.bTransferAssignedOn
        }));
      }
    });
  }

  getAllCompanyList() {
    this.authService.getCompanyList().subscribe((rData: any) => {
      this.companyList = rData.data;
      if (rData.status == 'Success') {
        if (this.userRoleLevel == 5) {
          this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
          this.companyId = this.selectedCompanyId;
          this.getMarginsData(this.selectedCompanyId);
          this.getLockedatributeList(this.selectedCompanyId);
        } else {
          this.companyId = rData.data[0].companyId;
          this.getMarginsData(rData.data[0].companyId);
          this.getLockedatributeList(rData.data[0].companyId);
        }
        this.onCompanyChange(this.companyId)
      } else {
        this.appService.createToast('Some Error Occurred, Contact Support', 'error');
      }
    });
  }

  onBranchChange($event: any) {
    if ($event) {
      this.branchId = $event;
    } else {
      this.branchId = '0';
    }
  }

  onCompanyChange($event: any, search = false) {
    this.companyId = $event;
    this.getMarginsData($event);
    this.authService.getBranchListByCompany({ "companyId": $event }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.branchList = [
          { branchId: 0, branchName: 'All Branches' },
          ...rData.data
        ];
        if (this.userRoleLevel == 5) {
          this.branchId = this.allowedBranches[0].userBranchMasterId.branchId;
        } else {
          this.branchId = this.branchList.length > 0 ? this.branchList[0]['branchId'] : '0';
        }
      }
    });
  }

  onCustomFieldValueChange(attributeId: any, value: any, index: number) {
    if (this.lockedList[index].attributeName == "Brand") {
      this.brandId = value ? value : 0;
      this.searchSpares();
    } else if (this.lockedList[index].attributeName == "Item Type") {
      this.typeId = value ? value : 0;
      this.searchSpares();
    } else if (this.lockedList[index].attributeName == "Unit") {
      this.unitId = value ? value : 0;
      this.searchSpares();
    } else {
      this.codeId = value ? value : 0;
      this.searchSpares();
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
        this.brandList = rData.data.filter(
          (brand: any) => Number(brand.brandCompany.companyId) === Number(this.companyId)
        );
      }
    });
  }

  createAttributeForm(attributes: any[]) {
    const group: any = {};
    attributes.forEach(attribute => {
      group[attribute.attributeName] = new FormControl('');
    });
    this.attributeForm = new FormGroup(group);
  }

  initializeSearchResults(attributes: any[]) {
    attributes.forEach(attribute => {
      this.searchResults[attribute.attributeName] = attribute.attributeValueItems || [];
      this.searchTerm[attribute.attributeName] = '';
    });
  }

  toggleDetailsByCompanyModal(data: any) {
    this.ItemDetails = data;
    this.ItemDetails.createdby = this.ItemDetails.createdby != 0 ? this.userList.find((item: any) => item.userId === data.itemasterCreatedBy).userName : "System User";
    this.ItemDetails.updatedby = this.ItemDetails.updatedby != 0 ? this.userList.find((item: any) => item.userId === data.itemasterUpdatedBy).userName : "System User";
    this.authService.getItem_purchaseHistory_ByCompany({ "itemId": this.ItemDetails.itemasterId }).subscribe((rData: any) => {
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
          .filter(history => history.costsheetItems && history.costsheetItems.length > 0)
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

  searchAttribute(searchTerm: string, attribute: any) {
    if (!searchTerm) {
      this.searchResults[attribute.attributeName] = attribute.attributeValueItems || [];
    } else {
      this.searchResults[attribute.attributeName] = attribute.attributeValueItems?.filter((item: { attributevalueContent: string; attributevalueCode: string; }) =>
        item.attributevalueContent?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.attributevalueCode?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
  }

  searchSpares() {
    const searchCriteria = {
      companyId: this.companyId || '0',
      branchId: this.branchId || '0',
      brandvalueId: this.brandId || '0',
      typevalueId: this.typeId || '0',
      unitvalueId: this.unitId || '0',
      partNumber: this.searchItemCode ? this.trimSpaceValue(this.searchItemCode)?.toUpperCase() : '0',
      itemName: this.searchItemName ? this.trimSpaceValue(this.searchItemName, true) : '0',
      isWildcardSearch: this.isWildcardSearch
    };
    if (this.companyId !== '0' || this.branchId !== '0' || this.brandId !== '0' || this.typeId !== '0' || searchCriteria.partNumber || searchCriteria.itemName) {
      this.itemsLoad = true;
      this.itemasterService.getItemMasterListByPartNumberSpecial(searchCriteria).subscribe((rdata: any) => {
        if (rdata.status === 'Success') {
          this.itemmasterList = rdata.data.map((item: any) => {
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
              itemCategory: item.itemasterCategoryId ? item.itemasterCategoryId.categoryName : "",
              itemsubCategory: item.itemasterSubCategoryId ? item.itemasterSubCategoryId.subCategoryName : "",
              itemCompanyName: this.capitalize(item.itemasterCompany.companyName),
              brandName: this.capitalize(item.itemasterBrandId.brandName),
              itemasterSKU: this.capitalize(item.itemasterSKU),
              itemasterName: item.itemasterName ? this.capitalize(item.itemasterName) : item.itemasterName,
              itemStock: parseFloat(item.itemInventoryDetails.reduce((sum: any, eachItem: { iteminventoryStockQuantity: any; }) => sum + eachItem.iteminventoryStockQuantity, 0)) - parseFloat(item.totalReservedQuantity),
              itemBranchstock: item.totalBranchStock,
              itemBinloc: item.binLoc,
              itemReserved: item.totalReservedQuantity,
              itemasterAverageprice: item.itemasterAverageprice,
              itemRetailPrice: Number(
                item.itemasterAverageprice
                  ? (parseFloat(item.itemasterAverageprice) + parseFloat(item.itemasterAverageprice) * parseFloat(this.saleMargin) / 100).toFixed(2)
                  : (parseFloat(item.itemasterBaseprice) + parseFloat(item.itemasterBaseprice) * parseFloat(this.saleMargin) / 100).toFixed(2)
              )
            };
          });
          this.noDataFound = this.itemmasterList.length === 0;
          this.hasDatabaseValue = true;
          this.itemsLoad = false;
        } else {
          this.hasDatabaseValue = false;
          this.noDataFound = true;
          this.itemsLoad = false;
        }
      });
    } else {
      this.noDataFound = true;
      this.itemsLoad = false;
    }
  }

  clearsearch() {
    if (this.companyList && this.companyList.length > 0) {
      this.companyId = this.selectedCompanyId;
      this.onCompanyChange(this.companyId, true);
    }
    this.searchItemCode = '';
    this.searchItemName = '';
    this.selectedBrandId = '';
    this.brandvalueId = '';
    this.typeId = '';
    for (const attribute of this.lockedList) {
      attribute.attributevalueId = '';
    }
    this.itemmasterList = [];
    this.noDataFound = false;
    this.hasDatabaseValue = false;
    this.searchSpares();
  }

  handleFilterItemQuery(eventParams: any) {
    this.companyId = eventParams.companyId ? eventParams.companyId : this.companyList[0].companyId,
      this.branchId = eventParams.branchId ? eventParams.branchId : '0',
      this.brandId = eventParams.brandvalueId ? eventParams.brandvalueId : '0',
      this.typeId = eventParams.typevalueId ? eventParams.typevalueId : '0',
      this.unitId = eventParams.unitvalueId ? eventParams.unitvalueId : '0',
      this.searchItemCode = eventParams.partNumber ? eventParams.partNumber : '0',
      this.searchItemName = eventParams.itemName ? eventParams.itemName : '0',
      this.isWildcardSearch = eventParams.isWildcardSearch ? eventParams.isWildcardSearch : false
    this.codeId = eventParams.codeId
    if (eventParams.reset) {
      this.clearsearch;
    }
    this.searchSpares();
  }

  navigateToItemSpecialPrice(value: any, index: any) {
    console.log("-------value------", value);
    this.specialPriceParams.patchValue({
      companyId:this.selectedCompanyId
    });
    this.itemasterService.getItemSpecialPriceHistory({ itemMasterId: value.itemasterId }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.specialPriceHistory = rData.data.content;
        this.totalSpecialPricePages = rData.data.totalPages;
        this.currentSpecialPricePage = rData.data.number;
      }
    });
    this.itemMasterParams.patchValue({
      itemasterId: value.itemasterId,
      itemasterNumber: value.itemasterNumber,
      itemasterName: value.itemasterName,
      itemasterNameView: value.itemasterNameView,
      itemasterAverageprice: value.itemasterAverageprice,
      itemasterBarcode: value.itemasterBarcode,
      itemasterSpecialprice: value.itemasterSpecialprice ? value.itemasterSpecialprice : "-",
      itemasterBrandName: value.brandName,
      itemasterBaseprice: value.itemasterBaseprice,
      itemasterUnitName: value.itemasterUnitId?.unitName,
      itemasterTypeName: value.itemAttribute[0]?.itemattributeValueId.attributevalueContent,
      index: index,
      specialPricereason: value.specialPricereason
    });
    this.isEdit = false;
    this.NewItemAddModal.open();
  }

  toggleSupersededPartsModal(item: any) {
    this.itemasterService.getSupersededItemDetails({ itemasterNumber: item.itemasterNumber, companyId: this.companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.supersessionList = rData.data;
        this.ItemDetails = item;
        this.supersessionModal.open();
      }
    });
  }

  // updateSpecialPrice() {
  //   console.log("----this.itemMasterParams.value---------",this.specialPriceParams.value);
  //   this.isEdit = true;
  //   this.itemasterService.updateSpecialPrice({ itemMasterId: this.specialPriceParams.value.specialPriceitemmaster?.itemasterId, specialPrice: this.specialPriceParams.value.SpecialPrice, specialPricereason: this.specialPriceParams.value.specialPricereason }).subscribe((rData) => {
  //     if (rData.status == "Success") {
  //       this.appService.createToast('Special Price Updated Successfully!!', 'success');
  //       this.itemmasterList[this.itemMasterParams.value.index].itemasterSpecialprice = this.itemMasterParams.value.itemasterSpecialprice;
  //       this.itemmasterList[this.itemMasterParams.value.index].specialPricereason = this.itemMasterParams.value.specialPricereason;
  //       this.searchSpares();
  //       this.NewItemAddModal.close();
  //     }
  //   });
  // }
updateSpecialPrice() {
  if (this.isEdit) {
    if (!this.specialPriceParams.value.SpecialPrice || this.specialPriceParams.value.SpecialPrice <= 0) {
      this.appService.createToast('Please enter a valid Special Price!', 'warning');
      return;
    }

    const payload = {
      itemMasterId: this.specialPriceParams.value.specialPriceitemmaster?.itemasterId,
      specialPrice: this.specialPriceParams.value.SpecialPrice,
      specialPricereason: this.specialPriceParams.value.specialPricereason
    };

    this.itemasterService.updateSpecialPrice(payload).subscribe((rData) => {
      if (rData.status == 'Success') {
        this.appService.createToast('Special Price Updated Successfully!', 'success');
        this.specialPriceParams.reset();
        this.searchSpares();
        this.NewItemAddModal.close();
      } else {
        this.appService.createToast('Failed to update Special Price. Please try again.', 'error');
      }
    });
  } else {
    if (!this.itemMasterParams.value.itemasterSpecialprice || this.itemMasterParams.value.itemasterSpecialprice <= 0) {
      this.appService.createToast('Please enter a valid Special Price!', 'warning');
      return;
    }
    if (!this.itemMasterParams.value.specialPricereason?.trim()) {
      this.appService.createToast('Please enter a Reason for the Special Price change!', 'warning');
      return;
    }

    const payload = {
      itemMasterId: this.itemMasterParams.value.itemasterId,
      specialPrice: this.itemMasterParams.value.itemasterSpecialprice,
      specialPricereason: this.itemMasterParams.value.specialPricereason
    };

    this.itemasterService.updateSpecialPrice(payload).subscribe((rData) => {
      if (rData.status == 'Success') {
        this.appService.createToast('Special Price Added Successfully!', 'success');
        this.itemmasterList[this.itemMasterParams.value.index].itemasterSpecialprice =
          this.itemMasterParams.value.itemasterSpecialprice;
        this.itemmasterList[this.itemMasterParams.value.index].specialPricereason =
          this.itemMasterParams.value.specialPricereason;
        this.searchSpares();
        this.NewItemAddModal.close();
      } else {
        this.appService.createToast('Failed to add Special Price. Please try again.', 'error');
      }
    });
  }
}



  removeSpecialPrice() {
    Swal.fire({
      title: 'Are you sure?',
      text: "This will remove the special price for this item.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, remove it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.itemasterService.removeSpecialPrice({ itemMasterId: this.itemMasterParams.value.itemasterId }).subscribe((rData) => {
          if (rData.status == "Success") {
            this.itemmasterList[this.itemMasterParams.value.index].itemasterSpecialprice = 0.00;
            this.itemmasterList[this.itemMasterParams.value.index].itemasterSpecialprice = 0.00;
            Swal.fire('Removed!', 'Special price has been removed.', 'success');
        // this.specialPriceParams.reset();
        this.searchSpares();
        this.NewItemAddModal.close();
          }
        });
      }
    });
  }
  addSpecialPrice(){
  this.NewItemAddModal.open();
  this.isEdit = true;
}
}

