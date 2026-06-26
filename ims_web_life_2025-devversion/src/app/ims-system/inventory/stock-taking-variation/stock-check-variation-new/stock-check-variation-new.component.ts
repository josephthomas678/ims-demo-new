import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
@Component({
    selector: 'app-stock-check-variation-new',
    templateUrl: './stock-check-variation-new.component.html',
    styleUrls: ['./stock-check-variation-new.component.css']
})
export class StockCheckVariationNewComponent {



    @ViewChild('FinalizeStockCheckModal') FinalizeStockCheckModal!: ModalComponent;
    stockTakingList: any[] = [];
    totalstockValue = 0;
    newtotalstockValue = 0;
    vartotalstockValue = 0;
    vartotalstockValuePerc = 0;
    countonevarqty = 0;
    countonetotqty = 0;
    countwototqty = 0;
    counthreetotqty = 0;
    finalphyqty = 0;
    countonevarvalue = 0;
    countoneTotvalue = 0;
    countonevarperc = "0%";
    countwovarqty = 0;
    countwovarvalue = 0;
    countwovarperc = "0%";
    counthreevarqty = 0;
    counthreevarvalue = 0;
    finalvarvalue = 0;
    counthreevarperc = "0%";
    countOneFinalQty = 0;
    preFinalQty = 0;
    preFinalValue = 0;
    countOneFinalValue = 0;
    varCountTotal = 0;
    varValTotal = 0;
    varCountpercentageTotal = "0%";
    varValpercentageTotal = "0%";
    searchStockItem = '';
    searchBins = '';
    searchBrand = '';
    searchType = '';
    searchAssignee = '';
    avgCostFilterOption: string = '0';
    FilterOption: string = '0';
    avgCostFilterValue: number | null = null;
    locQtyFilterOption: string = '0';
    locQtyFilterValue: number | null = null;
    varCountFilterValue: number | null = null;
    varValueFilterValue: number | null = null;
    items: any[] = [];
    stockadjustitems: any[] = [];
    tempfilteredItems: any[] = [];
    brandList: any[] = [];
    attrList: any[] = [];
    countingstatus: any;
    pageSize = 20;
    currentPage = 1;
    totalPages = 0;
    config: any;
    overallprogress: any;
    isExporting = false;
    overallProgressValue = 0;
    data = {
        status: 'In Progress',
        progress: '45%',
    };
    isLoading = true;
    filtereditemListParams = {
        'stockcheckId': '',
        'page': 0,
        'size': 20,
        'sortField': 'avgCost',
        'sortDir': 'desc'
    }
    sortField: 'avgCost' | 'varCount' | 'varValue' | null = null;
    sortDirection: 'asc' | 'desc' = 'asc';
    cols: any[] = [
        { field: 'docnumber', title: 'Doc Num' },
        { field: 'binFrom', title: 'Bin From' },
        { field: 'binTo', title: 'Bin To' },
        { field: 'enteredBy', title: 'Entered By' },
        { field: 'enteredAt', title: 'Entered At' },
        { field: 'status', title: 'status' },
        { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
    ];

    dataList = [
        { status: 'Complete', progress: '100%' },
        { status: 'Pending', progress: '0%' },
        { status: 'In Progress', progress: '45%' },
        { status: 'Canceled', progress: '30%' },
        { status: 'In Progress', progress: '75%' },
    ];

    inventoryItems: any[] = [];
    tempinventoryItems: any[] = [];
    genStockCountSheetsParams!: FormGroup;
    stockcheckId: any;
    isButtonDisabled = false;
    binlocationList: any = [];
    ishowallItems = 1;
    userRoleLevel: any;
    constructor(
        private fb: FormBuilder,
        private authService: PostAuthService,
        public appService: AppService,
        private route: ActivatedRoute,
        private router: Router
    ) {
        this.genStockCountSheetsParams = this.fb.group({
            stockcheckId: [''],
            companyId: ['', [Validators.required]],
            stockcheckCompany: [Object],
            branchId: ['', [Validators.required]],
            stockcheckBranch: [Object],
            stockcheckBinfrom: ['', [Validators.required]],
            stockcheckBinto: ['', [Validators.required]],
            stockcheckCostFilter: ['', [Validators.required]],
            totalstockValue: [''],
            totalstockLineItemsWithQuantity: [''],
            totalstockQuantity: [''],
            selectedstockValue: [''],
            selectedstockLineItemsWithQuantity: [''],
            selectedstockQuantity: [''],
            filterstockValue: [''],
            filterstockLineItemsWithQuantity: [''],
            filterstockQuantity: [''],
            stockcheckStockQuantity: [''],
            stockcheckValue: [''],
            stockcheckQuantityFilter: [''],
            stockValueperc: [''],
            lineItemsPerc: [''],
            quantityPerc: [''],
            rackFrom: [''],
            rackTo: [''],
            stockcheckStockLineitems: [''],
            stockcheckFilterQuantity: [''],
            stockcheckFilterValue: [''],
            stockcheckFilterLineitems: [''],
            companyName: [''],
            branchName: [''],
            stockcheckStatus: [''],
            stockcheckItems: [[]]
        });
                const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        this.route.queryParams.subscribe((params) => {
            const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['stockcheckId']), environment.secret_key);
            this.stockcheckId = bytes.toString(CryptoJS.enc.Utf8);
            this.filtereditemListParams.stockcheckId = bytes.toString(CryptoJS.enc.Utf8);
            this.getstockcheckDetailsbyId(this.stockcheckId);

        });
    }

    ngOnInit(): void {

    }
    hasPermission(featureId: number, action: string): boolean {
        if (this.userRoleLevel === 1) {
            return true;
        }
        const userPermissions = JSON.parse(localStorage.getItem('userPermissions') || '{}');
        if (!userPermissions[featureId]) return false;
        return userPermissions[featureId][action] === true;
    }
    formatWithSign(value: number): string {
        if (value > 0) return '+' + value.toFixed(2);
        if (value < 0) return value.toFixed(2);
        return '0.00';
    }
    onPageSizeChange() {
        this.currentPage = 0;
        this.filtereditemListParams.page = 0;
        this.filtereditemListParams.size = this.pageSize;
        this.getstockcheckItemsbyId();
    }
    toUpperCase(text: string): string {
        return text.toUpperCase();
    }

    getDatasForPurchase(companyId: any) {
        this.authService.getDatasForPurchase({ company_id: companyId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.brandList = rData.data.brandDetails;
                this.attrList = rData.data.attributeList[0].attributeValueItems;

            }
        });
    }
    getstockcheckItemsbyId() {
        this.isLoading = true;
        this.tempinventoryItems = this.inventoryItems = [];
        this.authService.getSortedstockcheckItemsbyId(this.filtereditemListParams).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.tempinventoryItems = this.inventoryItems = rData.data.content.map((item: any) => {
                    return {
                        ...item,
                        ItemcheckId: item.ItemcheckId,
                        itemasterId: item.itemcheckitemmaster.itemMaster.itemasterId,
                        Itemcheckitemmaster: item.itemcheckitemmaster,
                        partNumber: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemasterNumber),
                        partName: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemasterName),
                        brand: this.toUpperCase(item.itemcheckitemmaster.itemMaster?.itemasterBrandId?.brandName),
                        type: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemAttribute[0]?.itemattributeValueId.attributevalueContent),
                        unit: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemasterUnitId?.unitName),
                        unitCost: item.itemcheckitemAverageprice.toFixed(2),
                        bin: this.toUpperCase(item.itemcheckBinlocation),
                        locQty: item.itemcheckCurrentQuantity,
                        assignedTo: item.itemcheckassignedBy ? this.toUpperCase(item.itemcheckassignedBy?.userName) : 'Not Assigned',
                        count1:
                            item.itemcheckCountoneQuantity === null || item.itemcheckCountoneQuantity === undefined
                                ? ''
                                : item.itemcheckCountoneQuantity,

                        count2:
                            item.itemcheckCountwoQuantity === null || item.itemcheckCountwoQuantity === undefined
                                ? ''
                                : item.itemcheckCountwoQuantity,

                        count3:
                            item.stockcheckCounthreeQuantity === null || item.stockcheckCounthreeQuantity === undefined
                                ? ''
                                : item.stockcheckCounthreeQuantity,



                        avgCost: item.itemcheckitemAverageprice,
                        count1by: item.countoneName,
                        count2by: item.countwoName,
                        count3by: item.counthreeName,
                        varCount: item.finalstockQuantity - item.itemcheckCurrentQuantity,
                        varValue: ((item.finalstockQuantity) - item.itemcheckCurrentQuantity) * item.itemcheckitemAverageprice,
                        varCountpercentage: ((item.finalstockQuantity - item.itemcheckCurrentQuantity) / item.itemcheckCurrentQuantity) * 100,
                        valuepercentage: ((item.finalstockQuantity - item.itemcheckCurrentQuantity) / item.itemcheckCurrentQuantity) * 100,
                        finalstock: (item.finalstockQuantity != null ? item.finalstockQuantity : item.stockcheckCounthreeQuantity != null
                            ? item.stockcheckCounthreeQuantity : item.itemcheckCountwoQuantity != null
                                ? item.itemcheckCountwoQuantity : item.itemcheckCountoneQuantity != null
                                    ? item.itemcheckCountoneQuantity : 0).toFixed(2),
                        FinalstockQuantity: item.finalstockQuantity != null ? (item.finalstockQuantity).toFixed(2) : item.stockcheckCounthreeQuantity != null ? (item.stockcheckCounthreeQuantity).toFixed(2) : item.itemcheckCountwoQuantity != null ? (item.itemcheckCountwoQuantity).toFixed(2) : item.itemcheckCountoneQuantity != null ? (item.itemcheckCountoneQuantity).toFixed(2) : 0.00,
                        stockadjustFlag: item.stockcheckStatus != 4 ? true : false,
                        isEdit:false,
                        isEdited:item.isFinalized
                    };

                });
                this.totalPages = rData.data.totalPages;
                this.currentPage = rData.data.number;
                this.tempfilteredItems = this.inventoryItems;
                this.countingstatus = rData.data.content[0].itemcheckStatus;

                const start = parseInt(this.config.branchBinconfigStartNumber, 10);
                const end = parseInt(this.config.branchBinconfigEndNumber, 10);
                const prefix = this.config.branchBinconfigIsleName;
                const result = [];
                for (let i = start; i <= end; i++) {
                    result.push(`${prefix}${i}`);
                }
                this.binlocationList = result;
                this.isLoading = false;
            }
        });
    }
    getstockcheckDetailsbyId(stockcheckId: any) {
        this.authService.getstockcheckDetailsbyId({ stockcheckId: stockcheckId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.genStockCountSheetsParams.patchValue({
                    stockcheckId: rData.data.stockcheckId,
                    stockcheckNumber: rData.data.stockcheckNumber,
                    stockcheckCompany: rData.data.stockcheckCompany,
                    companyName: rData.data.stockcheckCompany?.companyName,
                    branchName: rData.data.stockcheckBranch?.branchName,
                    stockcheckBranch: rData.data.stockcheckBranch,
                    stockcheckCostFilter: rData.data.stockcheckCostFilter,
                    stockcheckQuantityFilter: rData.data.stockcheckQuantityFilter,
                    filterstockValue: rData.data.stockcheckFilterValue.toFixed(2),
                    filterstockLineItemsWithQuantity: rData.data.stockcheckFilterLineitems,
                    filterstockQuantity: rData.data.stockcheckFilterQuantity,
                    stockcheckStockQuantity: rData.data.stockQuantity,
                    stockcheckValue: rData.data.stockcheckValue,
                    selectedstockValue: rData.data.stockcheckFilterValue,
                    selectedstockLineItemsWithQuantity: rData.data.stockcheckFilterLineitems,
                    selectedstockQuantity: rData.data.stockcheckFilterQuantity,
                    stockcheckBinfrom: rData.data.stockcheckBinfrom,
                    stockcheckBinto: rData.data.stockcheckBinto,
                    stockcheckStatus: rData.data.stockcheckStatus,
                });
                this.overallprogress = (rData.data.overallProgress).toFixed(2) + '%';
                this.overallProgressValue = Number(rData.data.overallProgress);
                console.log("--------this.overallProgressValue-------", this.overallProgressValue);
                this.getDatasForPurchase(rData.data.stockcheckCompany?.companyId);
                this.countonetotqty = rData.data.totalcountoneqty;
                this.countwototqty = rData.data.totalcountwoqty;
                this.counthreetotqty = rData.data.totalcounthreeqty;
                this.config = rData.data.stockcheckBranch.binLocations[0];
                this.countonevarvalue = rData.data.totalcountoneVar;
                this.countwovarvalue = rData.data.totalcountwoVar;
                this.counthreevarvalue = rData.data.totalcounthreeVar;
                this.countoneTotvalue = rData.data.totalcountoneValue;
                this.finalvarvalue = rData.data.totalfinalvarValue;
                if ((rData.data.stockcheckStatus > 0 && rData.data.stockcheckStatus < 4) || rData.data.stockcheckStatus == 11) {
                    this.varCountTotal = rData.data.totalcountoneqty - this.genStockCountSheetsParams.value.selectedstockQuantity;
                    // this.varValTotal = rData.data.totalcountoneVar;
                    this.varValTotal = rData.data.totalcountoneValue-this.genStockCountSheetsParams.value.selectedstockValue;
                    this.varCountpercentageTotal = (((rData.data.totalcountoneqty - this.genStockCountSheetsParams.value.selectedstockQuantity) / this.genStockCountSheetsParams.value.selectedstockQuantity) * 100).toFixed(2);
                    this.varValpercentageTotal = (((rData.data.totalcountoneValue-this.genStockCountSheetsParams.value.selectedstockValue) / this.genStockCountSheetsParams.value.selectedstockValue) * 100).toFixed(2);
                    this.finalphyqty = rData.data.totalcountoneqty;
                } else if ((rData.data.stockcheckStatus >= 4 && rData.data.stockcheckStatus < 7) || rData.data.stockcheckStatus == 11) {
                    this.varCountTotal = rData.data.totalcountwoqty - this.genStockCountSheetsParams.value.selectedstockQuantity;
                    this.varValTotal = rData.data.totalcountwoVar - this.genStockCountSheetsParams.value.selectedstockValue;
                    this.varCountpercentageTotal = (((rData.data.totalcountwoqty - this.genStockCountSheetsParams.value.selectedstockQuantity) / this.genStockCountSheetsParams.value.selectedstockQuantity) * 100).toFixed(2);
                    this.varValpercentageTotal = (((rData.data.totalcountwoVar - this.genStockCountSheetsParams.value.selectedstockValue) / this.genStockCountSheetsParams.value.selectedstockValue) * 100).toFixed(2);
                    this.finalphyqty = rData.data.totalcountwoqty;
                } else if (rData.data.stockcheckStatus >= 7 && rData.data.stockcheckStatus !=10 && rData.data.stockcheckStatus !=11) {
                    this.varCountTotal = rData.data.totalcounthreeqty - this.genStockCountSheetsParams.value.selectedstockQuantity;
                    this.varValTotal = rData.data.totalcounthreeVar - this.genStockCountSheetsParams.value.selectedstockValue;
                    this.varCountpercentageTotal = (((rData.data.totalcounthreeqty - this.genStockCountSheetsParams.value.selectedstockQuantity) / this.genStockCountSheetsParams.value.selectedstockQuantity) * 100).toFixed(2);
                    this.varValpercentageTotal = (((rData.data.totalcounthreeVar - this.genStockCountSheetsParams.value.selectedstockValue) / this.genStockCountSheetsParams.value.selectedstockValue) * 100).toFixed(2);
                    this.finalphyqty = rData.data.totalcounthreeqty;
                } else {
                    this.varCountTotal = rData.data.totalvarcountqty;
                    this.varValTotal = rData.data.totalVarvalue;
                    this.varCountpercentageTotal = rData.data.totalVarcountqtyPercent;
                    this.varValpercentageTotal = rData.data.totalVarvaluePercent;
                    this.finalphyqty = rData.data.totalfinalqty;
                }

                this.getstockcheckItemsbyId();
                //   this.tempinventoryItems = this.inventoryItems = rData.data.stockcheckItems.map((item: any) => {
                //       console.log(item.itemcheckitemmaster.itemMaster.itemasterNumber + "------item------", item.stockcheckCounthreeQuantity != null ? item.stockcheckCounthreeQuantity : item.itemcheckCountwoQuantity != null ? item.itemcheckCountwoQuantity : item.itemcheckCountoneQuantity != null ? item.itemcheckCountoneQuantity : 0)
                //       return {
                //           ...item,
                //           ItemcheckId: item.ItemcheckId,
                //           itemasterId: item.itemcheckitemmaster.itemMaster.itemasterId,
                //           Itemcheckitemmaster: item.itemcheckitemmaster,
                //           partNumber: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemasterNumber),
                //           partName: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemasterName),
                //           brand: this.toUpperCase(item.itemcheckitemmaster.itemMaster?.itemasterBrandId?.brandName),
                //           type: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemAttribute[0]?.itemattributeValueId.attributevalueContent),
                //           unit: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemasterUnitId?.unitName),
                //           unitCost: item.itemcheckitemAverageprice.toFixed(2),
                //           bin: this.toUpperCase(item.itemcheckBinlocation),
                //           locQty: item.itemcheckCurrentQuantity,
                //           assignedTo: item.itemcheckassignedBy ? this.toUpperCase(item.itemcheckassignedBy?.userName) : 'Not Assigned',
                //           count1:
                //               item.itemcheckCountoneQuantity === null || item.itemcheckCountoneQuantity === undefined
                //                   ? ''
                //                   : item.itemcheckCountoneQuantity,

                //           count2:
                //               item.itemcheckCountwoQuantity === null || item.itemcheckCountwoQuantity === undefined
                //                   ? ''
                //                   : item.itemcheckCountwoQuantity,

                //           count3:
                //               item.stockcheckCounthreeQuantity === null || item.stockcheckCounthreeQuantity === undefined
                //                   ? ''
                //                   : item.stockcheckCounthreeQuantity,



                //           avgCost: item.itemcheckitemAverageprice,
                //           count1by: item.countoneName,
                //           count2by: item.countwoName,
                //           count3by: item.counthreeName,
                //           varCount:  item.finalstockQuantity - item.itemcheckCurrentQuantity,
                //           varValue: ((item.finalstockQuantity) - item.itemcheckCurrentQuantity) * item.itemcheckitemAverageprice,
                //           varCountpercentage: ((item.finalstockQuantity - item.itemcheckCurrentQuantity) / item.itemcheckCurrentQuantity) * 100,
                //           valuepercentage: ((item.finalstockQuantity - item.itemcheckCurrentQuantity) / item.itemcheckCurrentQuantity) * 100,
                //           finalstock: (item.finalstockQuantity != null?item.finalstockQuantity :item.stockcheckCounthreeQuantity != null
                //               ? item.stockcheckCounthreeQuantity : item.itemcheckCountwoQuantity != null
                //                   ? item.itemcheckCountwoQuantity : item.itemcheckCountoneQuantity != null
                //                       ? item.itemcheckCountoneQuantity : 0).toFixed(2),
                //           FinalstockQuantity: item.finalstockQuantity!=null?(item.finalstockQuantity).toFixed(2):item.stockcheckCounthreeQuantity != null ? (item.stockcheckCounthreeQuantity).toFixed(2) : item.itemcheckCountwoQuantity != null ? (item.itemcheckCountwoQuantity).toFixed(2) : item.itemcheckCountoneQuantity != null ? (item.itemcheckCountoneQuantity).toFixed(2) : 0.00,
                //           stockadjustFlag: item.stockcheckStatus != 4 ? true : false,
                //       };

                //   });
                //   console.log("------this.inventoryItems------", this.inventoryItems)
                //   this.tempfilteredItems = this.inventoryItems;
                this.calculateTotals();
            } else {
            }
        });
    }
    navigateToStockEdit(value: any) {
        // this.router.navigate(['/access-module/sales/customer-list/customer-create'], { queryParams: { param: btoa(btoa(value)) } });
    }
    sortBy(field: 'avgCost' | 'varCount' | 'varValue') {
        this.filtereditemListParams.page = 0;
        this.filtereditemListParams.size = this.pageSize;
        this.filtereditemListParams.sortField = field;
        if (this.sortDirection == 'asc') this.sortDirection = 'desc';
        else this.sortDirection = 'asc';
        this.filtereditemListParams.sortDir = this.sortDirection;
        this.getSortedstockcheckItemsbyId();
    }
    getSortIcon(field: string) {
        if (this.sortField !== field) return '';
        return this.sortDirection === 'asc' ? '▲' : '▼';
    }
    changePage(page: number) {
        if (page >= 0 && page < this.totalPages) {
            this.currentPage = page;
            this.filtereditemListParams.page = page;
            this.getstockcheckItemsbyId();
        }
    }
    calculateTotals(): void {
        this.totalstockValue = this.inventoryItems.reduce((sum, item) => {
            const locQty = Number(item.locQty) || 0;
            const avgCost = Number(item.avgCost) || 0;
            return sum + (locQty * avgCost);
        }, 0);

        this.newtotalstockValue = this.inventoryItems.reduce((sum, item) => {
            let locQty = 0;
            if (item.stockcheckStatus == 4) {
                locQty = Number(item.locQty);
            } else {
                locQty = Number(item.count3 ? item.count3 : item.count2 ? item.count2 : item.count1) || 0;
            }
            const avgCost = Number(item.avgCost) || 0;
            return sum + (locQty * avgCost);
        }, 0);

        this.vartotalstockValue = this.newtotalstockValue - this.totalstockValue;
        this.vartotalstockValuePerc = (this.vartotalstockValue / this.totalstockValue) * 100;
        const totalqty = this.inventoryItems.reduce((sum, item) => {
            const locQty = Number(item.locQty) || 0;
            return sum + locQty;
        }, 0);
        //   this.genStockCountSheetsParams.patchValue({
        //     //   selectedstockQuantity: totalqty,
        //       selectedstockValue: this.totalstockValue
        //   });
        this.countonevarqty = this.inventoryItems.reduce((sum, item) => {
            const locQty = Number(item.count1) || 0;
            return sum + locQty;
        }, 0);
        //   this.countonetotqty = this.countonevarqty;
        this.countonevarqty = this.countonevarqty - totalqty;

        //   this.countonevarvalue = this.inventoryItems.reduce((sum, item) => {
        //       const locQty = Number(item.count1) || 0;
        //       const avgCost = Number(item.avgCost) || 0;
        //       return sum + (locQty * avgCost);
        //   }, 0);

        this.countonevarperc = (((this.countonevarvalue / this.totalstockValue) * 100)).toFixed(2) + "%";
        this.countwovarqty = this.inventoryItems.reduce((sum, item) => {
            let locQty = 0;
            if (item.stockcheckStatus == 4) {
                locQty = Number(item.locQty);
            } else {
                locQty = Number(item.count2) || 0;
            }
            return sum + locQty;
        }, 0);
        //   this.countwototqty = this.countwovarqty;
        // if(Number(this.countwovarqty)>0){
        this.countOneFinalQty = this.inventoryItems.reduce((sum, item) => {
            if (item.itemcheckStatus === 4 && item.itemcheckCountoneQuantity == item.locQty) {
                const qty =
                    item.itemcheckCountoneQuantity ??
                    0;

                return sum + qty;
            }
            return sum; // very important!
        }, 0);
        this.countOneFinalValue = this.inventoryItems.reduce((sum, item) => {
            if (item.itemcheckStatus === 4 && item.itemcheckCountoneQuantity == item.locQty) {
                const qty =
                    item.itemcheckCountoneQuantity ??
                    0;

                return sum + (qty * item.avgCost);
            }
            return sum; // very important!
        }, 0);
        this.countwovarqty = this.countwovarqty - totalqty + this.countOneFinalQty;
        // }
        //   this.countwovarvalue = this.inventoryItems.reduce((sum, item) => {
        //       let locQty = 0;
        //       if (item.stockcheckStatus == 4) {
        //           locQty = Number(item.locQty);
        //       } else {
        //           locQty = Number(item.count2) || 0;
        //       }
        //       const avgCost = Number(item.avgCost) || 0;
        //       return sum + (locQty * avgCost);
        //   }, 0);
        //   this.countwovarvalue=this.countwovarvalue+this.countOneFinalValue;
        this.preFinalQty = this.inventoryItems.reduce((sum, item) => {
            if (item.itemcheckStatus === 4) {
                const qty =
                    item.itemcheckCountwoQuantity ??
                    item.itemcheckCountoneQuantity ??
                    0;

                return sum + qty;
            }
            return sum; // very important!
        }, 0);

        this.preFinalValue = this.inventoryItems.reduce((sum, item) => {
            if (item.itemcheckStatus === 4) {
                const qty =
                    item.itemcheckCountwoQuantity ??
                    item.itemcheckCountoneQuantity ??
                    0;

                return sum + (qty * item.avgCost);
            }
            return sum; // very important!
        }, 0);

        this.countwovarperc = (((this.countwovarvalue / this.totalstockValue) * 100)).toFixed(2) + "%";
        this.counthreevarqty = this.inventoryItems.reduce((sum, item) => {
            let locQty = 0;
            if (item.stockcheckStatus > 6) {
                locQty = Number(item.locQty);
            } else {
                locQty = Number(item.count3) || 0;
            }
            return sum + locQty;
        }, 0);
        //   this.counthreetotqty = this.counthreevarqty;
        // if(this.counthreevarqty>0){
        this.counthreevarqty = this.counthreevarqty - totalqty + this.preFinalQty;
        // }

        //   this.counthreevarvalue = this.inventoryItems.reduce((sum, item) => {
        //       let locQty = 0;
        //       if (item.stockcheckStatus > 6) {
        //           locQty = Number(item.locQty);
        //       } else {
        //           locQty = Number(item.count3) || 0;
        //       }
        //       const avgCost = Number(item.avgCost) || 0;
        //       return sum + (locQty * avgCost);
        //   }, 0);
        //     this.finalvarvalue = this.inventoryItems.reduce((sum, item) => {
        //       let locQty = 0;

        //         locQty = Number(item.finalstockQuantity) || 0;

        //       const avgCost = Number(item.avgCost) || 0;
        //       return sum + (locQty * avgCost);
        //   }, 0);
        //   this.finalvarvalue = this.finalvarvalue;
        //   this.counthreevarvalue=this.counthreevarvalue+this.preFinalValue;
        this.counthreevarperc = (((this.counthreevarvalue / this.totalstockValue) * 100)).toFixed(2) + "%";
        //   this.finalphyqty = this.inventoryItems.reduce((sum, item) => {
        //       let locQty = 0;
        //       if (item.stockcheckStatus > 6) {
        //           locQty = Number(item.locQty);
        //       } else {
        //           locQty = Number(item.finalstock) || 0;
        //       }
        //       const avgCost = Number(item.avgCost) || 0;
        //       return sum + locQty;
        //   }, 0);

        //   this.varCountTotal = this.inventoryItems.reduce((sum, item) => {

        //       return sum + item.varCount;
        //   }, 0);
        //   this.varValTotal = this.inventoryItems.reduce((sum, item) => {

        //       return sum + item.varValue;
        //   }, 0);

        //   this.varCountpercentageTotal = (((this.varCountTotal / this.genStockCountSheetsParams.value.selectedstockQuantity) * 100)).toFixed(2) + "%";
        //   this.varValpercentageTotal = (((this.varValTotal / this.genStockCountSheetsParams.value.selectedstockValue) * 100)).toFixed(2) + "%";




    }

    filterStockItems(): void {
        this.inventoryItems = this.tempfilteredItems.filter(item => {

            // Text filters
            const matchStock = !this.searchStockItem || item.partNumber.toLowerCase().includes(this.searchStockItem.toLowerCase());
            const matchBin = !this.searchBins || item.bin?.toLowerCase().includes(this.searchBins.toLowerCase());
            const matchBrand = !this.searchBrand || item.brand.toLowerCase().includes(this.searchBrand.toLowerCase());
            const matchType = !this.searchType || item.type.toLowerCase().includes(this.searchType.toLowerCase());
            const matchAssignee = !this.searchAssignee || item.assignedTo?.toLowerCase().includes(this.searchAssignee.toLowerCase());

            // AVG COST FILTER
            const matchAvgCost =
                this.avgCostFilterValue == null ||
                (this.avgCostFilterOption === '0' ? item.avgCost === this.avgCostFilterValue :
                    this.avgCostFilterOption === '1' ? item.avgCost > this.avgCostFilterValue :
                        item.avgCost < this.avgCostFilterValue);

            // LOCAL QTY FILTER
            const matchLocQty =
                this.locQtyFilterValue == null ||
                (this.avgCostFilterOption === '0' ? item.locQty === this.locQtyFilterValue :
                    this.avgCostFilterOption === '1' ? item.locQty > this.locQtyFilterValue :
                        item.locQty < this.locQtyFilterValue);

            // VAR COUNT FILTER
            const matchVarCount =
                this.varCountFilterValue == null ||
                (this.avgCostFilterOption === '0' ? item.varCount === this.varCountFilterValue :
                    this.avgCostFilterOption === '1' ? item.varCount > this.varCountFilterValue :
                        item.varCount < this.varCountFilterValue);

            // VAR VALUE FILTER
            const matchVarValue =
                this.varValueFilterValue == null ||
                (this.avgCostFilterOption === '0' ? item.varValue === this.varValueFilterValue :
                    this.avgCostFilterOption === '1' ? item.varValue > this.varValueFilterValue :
                        item.varValue < this.varValueFilterValue);

            return (
                matchStock &&
                matchBin &&
                matchBrand &&
                matchType &&
                matchAssignee &&
                matchAvgCost &&
                matchLocQty &&
                matchVarCount &&
                matchVarValue
            );
        });
    }

    searchFilterList(): void {
        let input = {
            stockcheckId: this.stockcheckId,
            partNumber: this.searchStockItem,
            brand: this.searchBrand,
            type: this.searchType,
            bin: this.searchBins
        }
        this.authService.searchstockcheckItems(input).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.tempinventoryItems = this.inventoryItems = rData.data.map((item: any) => {
                    return {
                        ...item,
                        ItemcheckId: item.ItemcheckId,
                        itemasterId: item.itemcheckitemmaster.itemMaster.itemasterId,
                        Itemcheckitemmaster: item.itemcheckitemmaster,
                        partNumber: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemasterNumber),
                        partName: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemasterName),
                        brand: this.toUpperCase(item.itemcheckitemmaster.itemMaster?.itemasterBrandId?.brandName),
                        type: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemAttribute[0]?.itemattributeValueId.attributevalueContent),
                        unit: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemasterUnitId?.unitName),
                        unitCost: item.itemcheckitemAverageprice.toFixed(2),
                        bin: this.toUpperCase(item.itemcheckBinlocation),
                        locQty: item.itemcheckCurrentQuantity,
                        assignedTo: item.itemcheckassignedBy ? this.toUpperCase(item.itemcheckassignedBy?.userName) : 'Not Assigned',
                        count1:
                            item.itemcheckCountoneQuantity === null || item.itemcheckCountoneQuantity === undefined
                                ? ''
                                : item.itemcheckCountoneQuantity,

                        count2:
                            item.itemcheckCountwoQuantity === null || item.itemcheckCountwoQuantity === undefined
                                ? ''
                                : item.itemcheckCountwoQuantity,

                        count3:
                            item.stockcheckCounthreeQuantity === null || item.stockcheckCounthreeQuantity === undefined
                                ? ''
                                : item.stockcheckCounthreeQuantity,



                        avgCost: item.itemcheckitemAverageprice,
                        count1by: item.countoneName,
                        count2by: item.countwoName,
                        count3by: item.counthreeName,

                        varCount: item.finalstockQuantity - item.itemcheckCurrentQuantity,
                        varValue: ((item.finalstockQuantity) - item.itemcheckCurrentQuantity) * item.itemcheckitemAverageprice,
                        varCountpercentage: ((item.finalstockQuantity - item.itemcheckCurrentQuantity) / item.itemcheckCurrentQuantity) * 100,
                        valuepercentage: ((item.finalstockQuantity - item.itemcheckCurrentQuantity) / item.itemcheckCurrentQuantity) * 100,
                        finalstock: (item.finalstockQuantity != null ? item.finalstockQuantity : item.stockcheckCounthreeQuantity != null
                            ? item.stockcheckCounthreeQuantity : item.itemcheckCountwoQuantity != null
                                ? item.itemcheckCountwoQuantity : item.itemcheckCountoneQuantity != null
                                    ? item.itemcheckCountoneQuantity : 0).toFixed(2),
                        FinalstockQuantity: item.finalstockQuantity != null ? (item.finalstockQuantity).toFixed(2) : item.stockcheckCounthreeQuantity != null ? (item.stockcheckCounthreeQuantity).toFixed(2) : item.itemcheckCountwoQuantity != null ? (item.itemcheckCountwoQuantity).toFixed(2) : item.itemcheckCountoneQuantity != null ? (item.itemcheckCountoneQuantity).toFixed(2) : 0.00,
                        stockadjustFlag: item.stockcheckStatus != 4 ? true : false,
                        isEdit:false,
                        isEdited:item.isFinalized
                    };

                });
                this.totalPages = 1;
                this.currentPage = 1;

            }
        });
    }

    onDiscard() {
        if (this.genStockCountSheetsParams.value.stockcheckStatus < 4 || this.countingstatus == 1) {
            const encryptedscId = CryptoJS.AES.encrypt(String(this.stockcheckId), environment.secret_key).toString();
            const activeTab = CryptoJS.AES.encrypt(String(2), environment.secret_key).toString();
            this.router.navigate(['/access-module/inventory/stock-check-module'], { queryParams: { stockcheckId: encryptedscId, activeTab: activeTab } });
        } else if ((this.genStockCountSheetsParams.value.stockcheckStatus == 11 || this.genStockCountSheetsParams.value.stockcheckStatus < 7) || this.countingstatus == 2) {
            const encryptedscId = CryptoJS.AES.encrypt(String(this.stockcheckId), environment.secret_key).toString();
            const activeTab = CryptoJS.AES.encrypt(String(3), environment.secret_key).toString();
            this.router.navigate(['/access-module/inventory/stock-check-module'], { queryParams: { stockcheckId: encryptedscId, activeTab: activeTab } });
        } else if ((this.genStockCountSheetsParams.value.stockcheckStatus == 12 || this.genStockCountSheetsParams.value.stockcheckStatus < 10) || this.countingstatus == 3) {
            const encryptedscId = CryptoJS.AES.encrypt(String(this.stockcheckId), environment.secret_key).toString();
            const activeTab = CryptoJS.AES.encrypt(String(4), environment.secret_key).toString();
            this.router.navigate(['/access-module/inventory/stock-check-module'], { queryParams: { stockcheckId: encryptedscId, activeTab: activeTab } });

        } else {
            this.router.navigate(['/access-module/inventory/stock-check-list-module']);
        }
    }

    FinalizestockCheck() {
        this.stockadjustitems = this.inventoryItems.filter((item) => item.stockadjustFlag === true);
        this.FinalizeStockCheckModal.open();
    }

    Finalize() {
        this.isButtonDisabled = true;
        this.genStockCountSheetsParams.patchValue({
            stockcheckItems: this.stockadjustitems
        });
        console.log("-------------this.genStockCountSheetsParams.value-------------------", this.genStockCountSheetsParams.value);
        this.authService.FinalizeStockcheckData(this.genStockCountSheetsParams.value).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.appService.createToast('Stock count finalized and updated successfully for the selected bins', 'success');
                this.router.navigate(['/access-module/inventory/stock-check-list-module']);
            } else {
                this.isButtonDisabled = false;
            }
        });

    }

    getCount2Color(item: any): string {
        if (item.count2 === '' || item.count2 === null || item.count2 === undefined) {
            return 'transparent';
        }

        const count2 = Number(item.count2);
        const locQty = Number(item.locQty);

        if (count2 < locQty) return '#ffb2b9';
        if (count2 > locQty) return '#9eb9ff';
        if (count2 === locQty) return '#d4edda';

        return 'transparent';
    }
    getCount3Color(item: any): string {
        if (item.count3 === '' || item.count3 === null || item.count3 === undefined) {
            return 'transparent';
        }

        const count3 = Number(item.count3);
        const locQty = Number(item.locQty);

        if (count3 < locQty) return '#ffb2b9';
        if (count3 > locQty) return '#9eb9ff';
        if (count3 === locQty) return '#d4edda';

        return 'transparent';
    }

    onQuantityChange(item: any,index: number) {

        this.authService.updateFinalPhyqtyforStockCheck(item).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.appService.createToast('Stock count finalized qty updated successfully', 'success');
                this.inventoryItems[index].isEdited = true;
                this.getstockcheckDetailsbyId(this.stockcheckId);
            }
        });
    }
    onPhyChange(item: any, index: number, event: any) {
        console.log("----===--",event);
        this.inventoryItems[index].finalstockQuantity = event.target.value;
        this.inventoryItems[index].FinalstockQuantity = event.target.value;
        this.inventoryItems[index].varCount = event.target.value - this.inventoryItems[index].itemcheckCurrentQuantity;
        this.inventoryItems[index].varValue = (event.target.value - this.inventoryItems[index].itemcheckCurrentQuantity) * this.inventoryItems[index].unitCost;
        this.inventoryItems[index].varCountpercentage = ((this.inventoryItems[index].varCount) / this.inventoryItems[index].itemcheckCurrentQuantity) * 100;
        this.inventoryItems[index].valuepercentage = ((this.inventoryItems[index].varValue) / (this.inventoryItems[index].itemcheckCurrentQuantity * this.inventoryItems[index].unitCost)) * 100;
        // this.stockadjustitems[index].finalstockQuantity = event.target.value;
        this.calculateTotals();

    }
    onFilterChange(val: any) {
        if (val == 0) {
            this.inventoryItems = this.tempinventoryItems.filter(item =>
                item.itemcheckStatus !== 4 &&
                Number(item.count3) !== Number(item.locQty)
            );
            this.calculateTotals();
        } else {
            this.inventoryItems = this.tempinventoryItems;
            this.calculateTotals();
        }
    }

    exportAll() {
        this.isExporting = true;
        this.authService.ExportstockcheckDetailsbyId({ stockcheckId: this.stockcheckId }).subscribe(blob => {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'Stockcheck_Items.xlsx';
            a.click();
            window.URL.revokeObjectURL(url);
            this.isExporting = false;

        });
    }


    getSortedstockcheckItemsbyId() {
        this.isLoading = true;
        this.tempinventoryItems = this.inventoryItems = [];
        this.authService.getSortedstockcheckItemsbyId(this.filtereditemListParams).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.tempinventoryItems = this.inventoryItems = rData.data.content.map((item: any) => {
                    return {
                        ...item,
                        ItemcheckId: item.ItemcheckId,
                        itemasterId: item.itemcheckitemmaster.itemMaster.itemasterId,
                        Itemcheckitemmaster: item.itemcheckitemmaster,
                        partNumber: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemasterNumber),
                        partName: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemasterName),
                        brand: this.toUpperCase(item.itemcheckitemmaster.itemMaster?.itemasterBrandId?.brandName),
                        type: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemAttribute[0]?.itemattributeValueId.attributevalueContent),
                        unit: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemasterUnitId?.unitName),
                        unitCost: item.itemcheckitemAverageprice.toFixed(2),
                        bin: this.toUpperCase(item.itemcheckBinlocation),
                        locQty: item.itemcheckCurrentQuantity,
                        assignedTo: item.itemcheckassignedBy ? this.toUpperCase(item.itemcheckassignedBy?.userName) : 'Not Assigned',
                        count1:
                            item.itemcheckCountoneQuantity === null || item.itemcheckCountoneQuantity === undefined
                                ? ''
                                : item.itemcheckCountoneQuantity,

                        count2:
                            item.itemcheckCountwoQuantity === null || item.itemcheckCountwoQuantity === undefined
                                ? ''
                                : item.itemcheckCountwoQuantity,

                        count3:
                            item.stockcheckCounthreeQuantity === null || item.stockcheckCounthreeQuantity === undefined
                                ? ''
                                : item.stockcheckCounthreeQuantity,



                        avgCost: item.itemcheckitemAverageprice,
                        count1by: item.countoneName,
                        count2by: item.countwoName,
                        count3by: item.counthreeName,
                        varCount: item.finalstockQuantity - item.itemcheckCurrentQuantity,
                        varValue: ((item.finalstockQuantity) - item.itemcheckCurrentQuantity) * item.itemcheckitemAverageprice,
                        varCountpercentage: ((item.finalstockQuantity - item.itemcheckCurrentQuantity) / item.itemcheckCurrentQuantity) * 100,
                        valuepercentage: ((item.finalstockQuantity - item.itemcheckCurrentQuantity) / item.itemcheckCurrentQuantity) * 100,
                        finalstock: (item.finalstockQuantity != null ? item.finalstockQuantity : item.stockcheckCounthreeQuantity != null
                            ? item.stockcheckCounthreeQuantity : item.itemcheckCountwoQuantity != null
                                ? item.itemcheckCountwoQuantity : item.itemcheckCountoneQuantity != null
                                    ? item.itemcheckCountoneQuantity : 0).toFixed(2),
                        FinalstockQuantity: item.finalstockQuantity != null ? (item.finalstockQuantity).toFixed(2) : item.stockcheckCounthreeQuantity != null ? (item.stockcheckCounthreeQuantity).toFixed(2) : item.itemcheckCountwoQuantity != null ? (item.itemcheckCountwoQuantity).toFixed(2) : item.itemcheckCountoneQuantity != null ? (item.itemcheckCountoneQuantity).toFixed(2) : 0.00,
                        stockadjustFlag: item.stockcheckStatus != 4 ? true : false,
                        isEdit:false,
                        isEdited:item.isFinalized
                    };

                });
                this.totalPages = rData.data.totalPages;
                this.currentPage = rData.data.number;
                this.tempfilteredItems = this.inventoryItems;
                this.countingstatus = rData.data.content[0].itemcheckStatus;

                const start = parseInt(this.config.branchBinconfigStartNumber, 10);
                const end = parseInt(this.config.branchBinconfigEndNumber, 10);
                const prefix = this.config.branchBinconfigIsleName;
                const result = [];
                for (let i = start; i <= end; i++) {
                    result.push(`${prefix}${i}`);
                }
                this.binlocationList = result;
                this.isLoading = false;
            }
        });
    }
    refreshOverallProgress() {
        this.getstockcheckDetailsbyId(this.stockcheckId);
    }
    enableEdit(index:any){
        this.inventoryItems[index].isEdit = true;
    }
    updateQuantity(item:any,index: number, event: any){
        console.log("-------item--------",item);
        this.onQuantityChange(item,index);
         this.inventoryItems[index].isEdit = false;
         
    }
}
