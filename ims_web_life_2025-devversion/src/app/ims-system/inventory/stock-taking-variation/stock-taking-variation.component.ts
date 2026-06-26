import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { ModalComponent } from 'angular-custom-modal';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
@Component({
    selector: 'app-stock-taking-variation',
    templateUrl: './stock-taking-variation.component.html',
    styleUrls: ['./stock-taking-variation.component.css'],
})
export class StockTakingVariationComponent implements OnInit {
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
    countonevarperc = "0%";
    countwovarqty = 0;
    countwovarvalue = 0;
    countwovarperc = "0%";
    counthreevarqty = 0;
    counthreevarvalue = 0;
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
    countingstatus: any;
    data = {
        status: 'In Progress',
        progress: '45%',
    };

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

    toUpperCase(text: string): string {
        return text.toUpperCase();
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
                this.countingstatus = rData.data.stockcheckItems[0].itemcheckStatus;
                const config = rData.data.stockcheckBranch.binLocations[0];
                const start = parseInt(config.branchBinconfigStartNumber, 10);
                const end = parseInt(config.branchBinconfigEndNumber, 10);
                const prefix = config.branchBinconfigIsleName;
                const result = [];
                for (let i = start; i <= end; i++) {
                    result.push(`${prefix}${i}`);
                }
                this.binlocationList = result;
                this.tempinventoryItems = this.inventoryItems = rData.data.stockcheckItems.map((item: any) => {
                    console.log(item.itemcheckitemmaster.itemMaster.itemasterNumber + "------item------", item.stockcheckCounthreeQuantity != null ? item.stockcheckCounthreeQuantity : item.itemcheckCountwoQuantity != null ? item.itemcheckCountwoQuantity : item.itemcheckCountoneQuantity != null ? item.itemcheckCountoneQuantity : 0)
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
                        // count1: item.itemcheckCountoneQuantity ? item.itemcheckCountoneQuantity : '',
                        // count2: item.itemcheckCountwoQuantity ? item.itemcheckCountwoQuantity : '',
                        // count3: item.stockcheckCounthreeQuantity ? item.stockcheckCounthreeQuantity : '',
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
                        varCount: (item.stockcheckCounthreeQuantity != null ? item.stockcheckCounthreeQuantity : item.itemcheckCountwoQuantity != null ? item.itemcheckCountwoQuantity : item.itemcheckCountoneQuantity != null ? item.itemcheckCountoneQuantity : 0) - item.itemcheckCurrentQuantity,
                        varValue: ((item.stockcheckCounthreeQuantity != null ? item.stockcheckCounthreeQuantity : item.itemcheckCountwoQuantity != null ? item.itemcheckCountwoQuantity : item.itemcheckCountoneQuantity != null ? item.itemcheckCountoneQuantity : 0) - item.itemcheckCurrentQuantity) * item.itemcheckitemAverageprice,
                        varCountpercentage: (((item.stockcheckCounthreeQuantity != null ? item.stockcheckCounthreeQuantity : item.itemcheckCountwoQuantity != null ? item.itemcheckCountwoQuantity : item.itemcheckCountoneQuantity != null ? item.itemcheckCountoneQuantity : 0) - item.itemcheckCurrentQuantity) / item.itemcheckCurrentQuantity) * 100,
                        valuepercentage: (((item.stockcheckCounthreeQuantity != null ? item.stockcheckCounthreeQuantity : item.itemcheckCountwoQuantity != null ? item.itemcheckCountwoQuantity : item.itemcheckCountoneQuantity != null ? item.itemcheckCountoneQuantity : 0) - item.itemcheckCurrentQuantity) / item.itemcheckCurrentQuantity) * 100,
                        // finalstock: item.stockcheckCounthreeQuantity ? (item.stockcheckCounthreeQuantity).toFixed(2) : item.itemcheckCountwoQuantity?(item.itemcheckCountwoQuantity).toFixed(2):item.itemcheckCountoneQuantity?(item.itemcheckCountoneQuantity).toFixed(2): 0.00,
                        finalstock: (item.finalstockQuantity != null?item.finalstockQuantity :item.stockcheckCounthreeQuantity != null
                            ? item.stockcheckCounthreeQuantity : item.itemcheckCountwoQuantity != null
                                ? item.itemcheckCountwoQuantity : item.itemcheckCountoneQuantity != null
                                    ? item.itemcheckCountoneQuantity : 0).toFixed(2),
                        FinalstockQuantity: item.finalstockQuantity!=null?(item.finalstockQuantity).toFixed(2):item.stockcheckCounthreeQuantity != null ? (item.stockcheckCounthreeQuantity).toFixed(2) : item.itemcheckCountwoQuantity != null ? (item.itemcheckCountwoQuantity).toFixed(2) : item.itemcheckCountoneQuantity != null ? (item.itemcheckCountoneQuantity).toFixed(2) : 0.00,
                        stockadjustFlag: item.stockcheckStatus != 4 ? true : false,
                    };

                });
                console.log("------this.inventoryItems------", this.inventoryItems)
                this.tempfilteredItems = this.inventoryItems;
                this.calculateTotals();
            } else {
            }
        });
    }
    navigateToStockEdit(value: any) {
        // this.router.navigate(['/access-module/sales/customer-list/customer-create'], { queryParams: { param: btoa(btoa(value)) } });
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
        this.genStockCountSheetsParams.patchValue({
            selectedstockQuantity: totalqty,
            selectedstockValue: this.totalstockValue
        });
        this.countonevarqty = this.inventoryItems.reduce((sum, item) => {
            const locQty = Number(item.count1) || 0;
            return sum + locQty;
        }, 0);
        this.countonetotqty = this.countonevarqty;
        this.countonevarqty = this.countonevarqty - totalqty;

        this.countonevarvalue = this.inventoryItems.reduce((sum, item) => {
            const locQty = Number(item.count1) || 0;
            const avgCost = Number(item.avgCost) || 0;
            return sum + (locQty * avgCost);
        }, 0);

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
        this.countwototqty = this.countwovarqty;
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

                return sum + (qty* item.avgCost);
            }
            return sum; // very important!
        }, 0);
        this.countwovarqty = this.countwovarqty - totalqty +this.countOneFinalQty;
        // }
        this.countwovarvalue = this.inventoryItems.reduce((sum, item) => {
            let locQty = 0;
            if (item.stockcheckStatus == 4) {
                locQty = Number(item.locQty);
            } else {
                locQty = Number(item.count2) || 0;
            }
            const avgCost = Number(item.avgCost) || 0;
            return sum + (locQty * avgCost);
        }, 0);
        this.countwovarvalue=this.countwovarvalue;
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

                return sum + (qty* item.avgCost);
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
        this.counthreetotqty = this.counthreevarqty;
        // if(this.counthreevarqty>0){
        this.counthreevarqty = this.counthreevarqty - totalqty + this.preFinalQty;
        // }

        this.counthreevarvalue = this.inventoryItems.reduce((sum, item) => {
            let locQty = 0;
            if (item.stockcheckStatus > 6) {
                locQty = Number(item.locQty);
            } else {
                locQty = Number(item.count3) || 0;
            }
            const avgCost = Number(item.avgCost) || 0;
            return sum + (locQty * avgCost);
        }, 0);
        this.counthreevarvalue=this.counthreevarvalue+this.preFinalValue;
        this.counthreevarperc = (((this.counthreevarvalue / this.totalstockValue) * 100)).toFixed(2) + "%";
        this.finalphyqty = this.inventoryItems.reduce((sum, item) => {
            let locQty = 0;
            if (item.stockcheckStatus > 6) {
                locQty = Number(item.locQty);
            } else {
                locQty = Number(item.finalstock) || 0;
            }
            const avgCost = Number(item.avgCost) || 0;
            return sum + locQty;
        }, 0);

        this.varCountTotal = this.inventoryItems.reduce((sum, item) => {

            return sum + item.varCount;
        }, 0);
        this.varValTotal = this.inventoryItems.reduce((sum, item) => {

            return sum + item.varValue;
        }, 0);

        this.varCountpercentageTotal = (((this.varCountTotal / this.genStockCountSheetsParams.value.selectedstockQuantity) * 100)).toFixed(2) + "%";
        this.varValpercentageTotal = (((this.varValTotal / this.genStockCountSheetsParams.value.selectedstockValue) * 100)).toFixed(2) + "%";




    }

    // filterStockItems(): void {
    //     this.inventoryItems = this.tempfilteredItems.filter(
    //         (item) =>
    //             (!this.searchStockItem || item.partNumber.toLowerCase().includes(this.searchStockItem.toLowerCase())) &&
    //             (!this.searchBins || item.bin?.toLowerCase().includes(this.searchBins.toLowerCase())) &&
    //             (!this.searchBrand || item.brand.toLowerCase().includes(this.searchBrand.toLowerCase())) &&
    //             (!this.searchType || item.type.toLowerCase().includes(this.searchType.toLowerCase())) &&
    //             (!this.searchAssignee || item.assignedTo?.toLowerCase().includes(this.searchAssignee.toLowerCase())) &&
    //             (this.avgCostFilterValue === null ||
    //                 (this.avgCostFilterOption === '0'
    //                     ? item.avgCost === this.avgCostFilterValue
    //                     : this.avgCostFilterOption === '1'
    //                     ? item.avgCost > this.avgCostFilterValue
    //                     : item.avgCost < this.avgCostFilterValue)) &&
    //             (this.locQtyFilterValue === null ||
    //                 (this.locQtyFilterOption === '0'
    //                     ? item.locQty === this.locQtyFilterValue
    //                     : this.locQtyFilterOption === '1'
    //                     ? item.locQty > this.locQtyFilterValue
    //                     : item.locQty < this.locQtyFilterValue))&&
    //             (this.varCountFilterValue === null ||
    //                 (this.varCountFilterValue === 0
    //                     ? item.varCount === this.locQtyFilterValue
    //                     : this.varCountFilterValue === 1
    //                     ? item.varCount > this.varCountFilterValue
    //                     : item.varCount < this.varCountFilterValue))&&
    //             (this.varValueFilterValue === null ||
    //                 (this.varValueFilterValue === 0
    //                     ? item.varValue === this.varValueFilterValue
    //                     : this.varValueFilterValue === 1
    //                     ? item.varValue > this.varValueFilterValue
    //                     : item.varValue < this.varValueFilterValue))
    //     );
    // }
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
        this.filterStockItems();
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


    onPhyChange(item: any, index: number, event: any) {
        console.log("-----event.target.value-----", event.target.value);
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

    exportToExcel() {

        const exportData = this.inventoryItems.map(item => ({
            'Part Number': item.partNumber,
            'Part Name': item.partName,
            'Brand': item.brand,
            'Type': item.type,
            'Unit': item.unit,
            'Loc Qty': item.locQty,
            'Loc Value': item.locQty * item.avgCost,
            'Bin': item.bin,
            'Count 1': item.count1,
            'Count 2': item.count2,
            'Count 3': item.count3,
            'Final Physical Count': item.finalstock,
            'Avg Cost': item.avgCost,
            'Var Count': item.varCount,
            'Var Value': item.varValue,
            'Var Count %': item.varCountpercentage,
            'Var Value %': item.valuepercentage
        }));

        // ✅ ADD TOTALS ROW (same as your <tr> sticky row)
        exportData.push({
            'Part Number': 'TOTAL',
            'Part Name': '',
            'Brand': '',
            'Type': '',
            'Unit': '',
            'Loc Qty': this.genStockCountSheetsParams.value.selectedstockQuantity,
            'Loc Value': this.genStockCountSheetsParams.value.selectedstockValue,
            'Bin': '',
            'Count 1': this.countonetotqty,
            'Count 2': this.countwototqty,
            'Count 3': this.counthreetotqty,
            'Final Physical Count': this.finalphyqty,
            'Avg Cost': '',
            'Var Count': this.varCountTotal,
            'Var Value': this.varValTotal,
            'Var Count %': this.varCountpercentageTotal,
            'Var Value %': this.varValpercentageTotal
        });

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Stock Count');

        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

        const blob = new Blob([excelBuffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });

        const fileName = `Stock_Count_${Date.now()}.xlsx`;
        saveAs(blob, fileName);
    }

}
