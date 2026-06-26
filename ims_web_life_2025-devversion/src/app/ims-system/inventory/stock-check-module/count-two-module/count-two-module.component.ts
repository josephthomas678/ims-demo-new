import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import Swal from 'sweetalert2';
interface Item {
    partNumber: string;
    partName: string;
    brand: string;
    type: string;
    locQty: number;
    unitCost: number;
    bin: string;
    assigned: boolean;
}

@Component({
    selector: 'app-count-two-module',
    templateUrl: './count-two-module.component.html',
    styleUrls: ['./count-two-module.component.css'],
})
export class CountTwoModuleComponent implements OnInit {
    @ViewChild('AddEmployeeModal') AddEmployeeModal!: ModalComponent;
    @ViewChild('EditEmployeeModal') EditEmployeeModal!: ModalComponent;
    @Input() generateStockDetails: any;
    @Output() countTwoSave = new EventEmitter<object>();
    createCountTwoParams!: FormGroup;
    addemployeeParams!: FormGroup;
    isSubmit = false;
    isSubmitForm = false;
    tab1: string = 'allitem';
    tab2: string = 'assigneeone';
    searchStockItem = '';
    searchBins = '';
    searchBrand = '';
    searchType = '';
    searchAssignee = '';
    items: any[] = [];
    filteredItems: any[] = [];
    tempfilteredItems: any[] = [];
    userList: any[] = [];
    binType: string = 'random';
    binSummary: any;
    binGrid: any[] = [];
    selectedBins: string[] = [];
    selectedEditedBins: string[] = [];
    disabledBins: string[] = [];
    groupedBins: { [key: string]: { id: string; number: string; status: string }[] } = {};
    editgroupedBins: { [key: string]: { id: string; number: string; status: string }[] } = {};
    binlocationList: any = [];
    assigneduserList: any = [];
    assigneduserItemList: any = [];
    selectedemployee: any;
    totalselectedBinlength = 0;
    totalallocatedBinlength = 0;
    totalallocatedEditBinlength = 0;
    totalLineItems = 0;
    progress: any;
    overallprogress: any;
    overallProgressValue =0;
    stockcheckId: any;
    totalselectedBins: string[] = [];
    selectedRacks: string[] = [];
    selectedEditRacks: string[] = [];
    assigned_progress: any;
    previousVal = null;

    searchAssignedPart: string = '';
    originalAssignedItems: any[] = [];

    data = {
        status: 'In Progress',
        progress: '45%',
    };

    bins: { [key: string]: number } = {
        'A-100': 25,
        'A-101': 10,
        'A-102': 5,
        'A-103': 4,
        'A-104': 4,
        'A-105': 2,
    };

    binOptions = [
        { value: '1', label: 'A 100' },
        { value: '2', label: 'A 101' },
        { value: '3', label: 'A 102' },
        { value: '4', label: 'A 103' },
        { value: '5', label: 'A 104' },
        { value: '6', label: 'A 105' },
    ];

    dataList = [
        { status: 'Complete', progress: '100%' },
        { status: 'Pending', progress: '0%' },
        { status: 'In Progress', progress: '45%' },
        { status: 'Canceled', progress: '30%' },
        { status: 'In Progress', progress: '75%' },
    ];

    constructor(public fb: FormBuilder, public appService: AppService, private service: PostAuthService, private router: Router) {
        this.createCountTwoParams = this.fb.group({
            stockcheckNumber: [''],
            countOneDetails: [''],
            binsSelected: ['', [Validators.required]],
            assignedId: ['', [Validators.required]],
            binCountOne: [''],
            selectedstockValue: [''],
            selectedstockLineItemsWithQuantity: [''],
            selectedstockQuantity: [''],
            filterstockValue: [''],
            filterstockLineItemsWithQuantity: [''],
            filterstockQuantity: [''],
            companyName: [''],
            branchName: [''],
            stockcheckBinfrom: [''],
            stockcheckBinto: [''],
            stockcheckCostFilter: [''],
            binIdFrom: [''],
            binIdTo: [''],
            totalQty: [''],
            totalLineitems: [''],
            totalValue: [''],
            stockcheckStatus: [0],
        });

        this.addemployeeParams = this.fb.group({
            assignedId: [''],
        });
    }

    async ngOnInit(): Promise<void> {
        this.createCountTwoParams.patchValue({
            countOneDetails: this.generateStockDetails,
            selectedstockValue: this.generateStockDetails.value.selectedstockValue,
            selectedstockLineItemsWithQuantity: this.generateStockDetails.value.selectedstockLineItemsWithQuantity,
            selectedstockQuantity: this.generateStockDetails.value.selectedstockQuantity,
            filterstockValue: this.generateStockDetails.value.filterstockValue,
            filterstockLineItemsWithQuantity: this.generateStockDetails.value.filterstockLineItemsWithQuantity,
            filterstockQuantity: this.generateStockDetails.value.filterstockQuantity,
            stockcheckBinfrom: this.generateStockDetails.value.stockcheckBinfrom,
            stockcheckBinto: this.generateStockDetails.value.stockcheckBinto,
            companyName: this.generateStockDetails.value.stockcheckCompany?.companyName,
            branchName: this.generateStockDetails.value.stockcheckBranch?.branchName,
            stockcheckCostFilter: this.generateStockDetails.value.stockcheckCostFilter,
            stockcheckStatus: this.generateStockDetails.value.stockcheckStatus,
        });

        this.stockcheckId = this.generateStockDetails.value.stockcheckId;
        if (this.stockcheckId) {
            this.getCount2Data();
            this.service
                .get_all_user_list({ companyId: this.generateStockDetails.value.stockcheckCompany?.companyId, branchId: '', userId: '', userLevel: 1 })
                .subscribe((rData: any) => {
                    if (rData.status === 'Success') {
                        this.userList = rData.data.map((item: any) => {
                            return {
                                ...item,
                                userNameView: this.toUpperCase(item.userName),
                            };
                        });
                    }
                });
        }
    }

    calculateBinRangeLength(binFrom: string, binTo: string): number {
        const binRegex = /^([A-Z]+)(\d+)$/i;

        const fromMatch = binFrom.match(binRegex);
        const toMatch = binTo.match(binRegex);

        if (!fromMatch || !toMatch) {
            throw new Error('Invalid bin format');
        }

        const fromLetter = fromMatch[1];
        const fromNumber = parseInt(fromMatch[2], 10);

        const toLetter = toMatch[1];
        const toNumber = parseInt(toMatch[2], 10);

        if (fromLetter !== toLetter) {
            throw new Error('Bin letters must match');
        }
        this.totalselectedBinlength = Math.abs(toNumber - fromNumber) + 1;
        return Math.abs(toNumber - fromNumber) + 1;
    }

    toUpperCase(text: string): string {
        return text.toUpperCase();
    }

    stockTakingVariation(value: any) {
        const encryptedscId = CryptoJS.AES.encrypt(String(this.stockcheckId), environment.secret_key).toString();
        this.router.navigate(['/access-module/inventory/stock-talking-variation-module'], { queryParams: { stockcheckId: encryptedscId } });
    }

    DiscardEmployeeModal() {
        this.totalselectedBins = this.totalselectedBins.filter((item) => !this.selectedBins.includes(item));
        this.AddEmployeeModal.close();
        this.totalallocatedBinlength = this.totalallocatedBinlength - this.selectedBins.length;
        this.loadbinallocProgresspy(this.totalallocatedBinlength, this.totalselectedBinlength - this.totalallocatedBinlength);
        this.createCountTwoParams.patchValue({
            binIdFrom: '',
            binIdTo: '',
            assignedId: '',
            totalLineitems: '',
            totalValue: '',
            totalQty: '',
        });
    }

    filterStockItems(): void {
        this.filteredItems = this.tempfilteredItems.filter(
            (item) =>
                (!this.searchStockItem || item.partNumber.toLowerCase().includes(this.searchStockItem.toLowerCase())) &&
                (!this.searchBins || item.bin.toLowerCase().includes(this.searchBins.toLowerCase())) &&
                (!this.searchBrand || item.brand.toLowerCase().includes(this.searchBrand.toLowerCase())) &&
                (!this.searchType || item.type.toLowerCase().includes(this.searchType.toLowerCase())) &&
                (!this.searchAssignee || item.assignedTo.toLowerCase().includes(this.searchAssignee.toLowerCase()))
        );
    }

    searchFilterList(): void {
        this.filterStockItems();
    }
    getCount2Data() {
        this.service.getcount2stockcheckDetailsbyId({ stockcheckId: this.stockcheckId }).subscribe((rData) => {
            if (rData.status == 'Success') {
                let finalizeditemQty = rData.data.stockcheckItems.reduce((sum: number, item: { itemcheckStatus: number; itemcheckCurrentQuantity: any; }) => {  
                    return sum + item.itemcheckCurrentQuantity;
                }, 0);
                this.overallprogress = (rData.data.overallProgress).toFixed(2)+'%';
                this.overallProgressValue = Number(rData.data.overallProgress);
                
                this.calculateBinRangeLength(rData.data.stockcheckBinfrom, rData.data.stockcheckBinto);
                this.totalallocatedBinlength = rData.data.assignedBins.length;
                this.totalselectedBins = rData.data.assignedBins;
                if (this.totalallocatedBinlength > 0) {
                    
                this.progress = ((this.totalallocatedBinlength / this.totalselectedBinlength) * 100).toFixed(2) + '%';
                }else{
                    this.progress = 0;
                }

                this.createCountTwoParams.patchValue({
                    stockcheckNumber: rData.data.stockcheckNumber,
                    filterstockQuantity:finalizeditemQty
                });
                 this.totalLineItems = rData.data.stockcheckItems.length;
                this.filteredItems = rData.data.stockcheckItems.map((item: any) => {
                    return {
                        ...item.salesitemId,

                        itemasterId: item.itemcheckitemmaster.itemMaster.itemasterId,
                        partNumber: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemasterNumber),
                        partName: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemasterName),
                        brand: this.toUpperCase(item.itemcheckitemmaster.itemMaster?.itemasterBrandId?.brandName),
                        type: this.toUpperCase(item.itemcheckitemmaster.itemMaster.itemAttribute[0]?.itemattributeValueId.attributevalueContent),
                        unitCost: item.itemcheckitemAverageprice.toFixed(2),
                        unitName: this.toUpperCase(item.itemcheckitemmaster.itemMaster?.itemasterUnitId?.unitName),
                        bin: this.toUpperCase(item.itemcheckBinlocation),
                        locQty: item.itemcheckCurrentQuantity,
                        assignedTo: item.itemcheckassignedBy ? this.toUpperCase(item.itemcheckassignedBy?.userName) : 'Not Assigned',
                        assignedUserId: item.itemcheckassignedBy ? item.itemcheckassignedBy.userId : 0,
                        count1qty: item.itemcheckCountoneQuantity,
                        count2qty: item.itemcheckCountwoQuantity,
                    };
                });
                this.loadbinallocProgresspy(this.totalallocatedBinlength, this.totalselectedBinlength - this.totalallocatedBinlength);
                this.tempfilteredItems = this.filteredItems;
                const uniqueAssignments = Array.from(
                    new Map(
                        this.filteredItems.map((item) => [item.assignedUserId, { assignedUserId: item.assignedUserId, assignedTo: item.assignedTo }])
                    ).values()
                );
                this.assigneduserList = uniqueAssignments;
                this.assigneduserList = uniqueAssignments.filter((item) => item.assignedUserId !== 0);
                if (this.assigneduserList.length > 0) this.changeAssigneeTab(this.assigneduserList[0].assignedUserId);
                this.generateBinlistwithoutStock();
                const match1 = this.createCountTwoParams.value.stockcheckBinfrom.match(/^([A-Za-z]+)(\d+)$/);
                const match2 = this.createCountTwoParams.value.stockcheckBinto.match(/^([A-Za-z]+)(\d+)$/);
                if (match1 && match2) {
                    const prefix = match1[1];
                    const number1 = match1[2];
                    const number2 = match2[2];
                    const start = parseInt(number1, 10);
                    const end = parseInt(number2, 10);
                    const result = [];
                    for (let i = start; i <= end; i++) {
                        result.push(`${prefix}${i}`);
                    }
                    this.binlocationList = result;
                }
            }
        });
    }
    generateItems(): void {
        const binKeys = Object.keys(this.bins);
        let idCounter = 1;
        binKeys.forEach((bin) => {
            const count = this.bins[bin];
            for (let i = 0; i < count; i++) {
                this.items.push({
                    partNumber: `PN-${idCounter.toString().padStart(3, '0')}`,
                    partName: `Part ${idCounter}`,
                    brand: `Brand ${(idCounter % 5) + 1}`,
                    type: `Type ${(idCounter % 3) + 1}`,
                    locQty: Math.floor(Math.random() * 100) + 1,
                    unitCost: parseFloat((Math.random() * 100).toFixed(2)),
                    bin: bin,
                    assigned: false,
                });
                idCounter++;
            }
        });
    }

    onChangeReceiver(event: any) {
        this.createCountTwoParams.patchValue({
            assignedBy: event,
            assignedId: event.userId,
        });
    }

    onDiscard() {}

    onCountTwoSave() {
        this.countTwoSave.emit({ tab: 4, countTwoId: '1' });
    }

    changeEmployeeModal() {
        this.EditEmployeeModal.open();
    }

    assignEmployeeModal() {
        const match1 = this.createCountTwoParams.value.stockcheckBinfrom.match(/^([A-Za-z]+)(\d+)$/);
        const match2 = this.createCountTwoParams.value.stockcheckBinto.match(/^([A-Za-z]+)(\d+)$/);

        if (match1 && match2) {
            const prefix = match1[1];
            const number1 = match1[2];
            const number2 = match2[2];
            const start = parseInt(number1, 10);
            const end = parseInt(number2, 10);
            const result = [];
            for (let i = start; i <= end; i++) {
                result.push(`${prefix}${i}`);
            }
            this.binlocationList = result;
            this.generateBinGrid(prefix, number1, number2, this.totalselectedBins, this.disabledBins);
            this.groupedBins = this.groupBins(this.binGrid);
            console.log('---this.groupedBins--', this.groupedBins);
        } else {
            console.log('Invalid format');
        }
        this.selectedRacks = [];
        this.AddEmployeeModal.open();
    }

    changeEmployee() {
        this.EditEmployeeModal.close();
    }
    assignEmployee() {
        this.AddEmployeeModal.close();
    }

    generateBinlistwithoutStock() {
        const prefix = this.createCountTwoParams.value.stockcheckBinfrom.match(/[A-Za-z]+/)![0];
        const start = parseInt(this.createCountTwoParams.value.stockcheckBinfrom.replace(prefix, ''));
        const end = parseInt(this.createCountTwoParams.value.stockcheckBinto.replace(prefix, ''));
        // Generate full range of bins
        const allBinsInRange: string[] = [];
        for (let i = start; i <= end; i++) {
            allBinsInRange.push(`${prefix}${i}`);
        }
        const uniqueBins: string[] = [...new Set(this.filteredItems.map((item) => item.bin))];

        // Exclude uniqueBins
        const filteredBins = allBinsInRange.filter((bin) => !uniqueBins.includes(bin));
        this.disabledBins = filteredBins;
        if (this.disabledBins.length > 0) {
            this.totalselectedBinlength = this.totalselectedBinlength - this.disabledBins.length;
        }

        if (this.totalallocatedBinlength > 0) {
            console.log("------totalallocatedBinlength---1--------",this.totalallocatedBinlength);
            console.log("------totalselectedBinlength----2-------",this.totalselectedBinlength);
            this.progress = ((this.totalallocatedBinlength / this.totalselectedBinlength) * 100).toFixed(2) + '%';
        } else {
            this.progress = 0;
        }
        this.loadbinallocProgresspy(this.totalallocatedBinlength, this.totalselectedBinlength - this.totalallocatedBinlength);
    }
    generateBinGrid(startIsle: string, startRack: string, endRack: string, occupiedBins: string[] = [], disabledBins: string[] = []) {
        const startNo = parseInt(startRack);
        const endNo = parseInt(endRack);
        this.binGrid = [];
        const racks = this.getRackRange(startIsle, startIsle);
        for (let rack of racks) {
            for (let i = startNo; i <= endNo; i++) {
                const binId = `${rack}-${i}`;
                const binId1 = `${rack}${i}`;

                let status: 'occupied' | 'available' | 'disabled';

                if (disabledBins.includes(binId1)) {
                    status = 'disabled';
                } else if (occupiedBins.includes(binId1)) {
                    status = 'occupied';
                } else {
                    status = 'available';
                }

                this.binGrid.push({ id: binId, status });
            }
        }
    }

    getRackRange(start: string, end: string): string[] {
        const startCharCode = start.charCodeAt(0);
        const endCharCode = end.charCodeAt(0);
        const racks = [];
        for (let i = startCharCode; i <= endCharCode; i++) {
            racks.push(String.fromCharCode(i));
        }
        return racks;
    }

    toggleSelection(bin: any) {
        if (bin.status == 'available' && this.previousVal == null) {
            this.previousVal = bin.number;
        } else if (bin.status == 'available' && this.previousVal != null && Number(this.previousVal) != Number(bin.number)) {
            let availablebins = this.groupedBins['A'].filter((x) => x.status === 'available');
            if (availablebins.length > 0) {
                availablebins.map((item: any) => {
                    if (Number(item.number) > Number(this.previousVal) && Number(item.number) < Number(bin.number)) {
                        item.status = 'selected';
                        this.selectedBins.push(item.binloc);
                        this.totalselectedBins.push(item.binloc);
                        this.selectedRacks.push(item.number);
                        // this.calculateSelectedbinValues();
                        this.totalallocatedBinlength = this.totalallocatedBinlength + 1;
                    }
                });
            }
        } else {
            const index = this.totalselectedBins.findIndex((eachItem: any) => eachItem === bin.binloc);
            if (index !== -1) {
                this.totalselectedBins.splice(index, 1);
            }
        }
        if (bin.status === 'occupied') return;
        if (bin.status === 'disabled') return;
        if (bin.status === 'selected') {
            bin.status = 'available';
            this.selectedBins = this.selectedBins.filter((binloc) => binloc !== bin.binloc);
            this.selectedRacks = this.selectedRacks.filter((number) => number !== bin.number);
            // this.totalselectedBins = this.selectedBins;
            this.calculateSelectedbinValues();
            this.totalallocatedBinlength = this.totalallocatedBinlength - 1;
        } else {
            bin.status = 'selected';
            this.selectedBins.push(bin.binloc);
            this.totalselectedBins.push(bin.binloc);
            this.selectedRacks.push(bin.number);
            this.calculateSelectedbinValues();
            this.totalallocatedBinlength = this.totalallocatedBinlength + 1;
        }
        this.createCountTwoParams.controls['binsSelected'].setValue(this.selectedBins);
        this.loadbinallocProgresspy(this.totalallocatedBinlength, this.totalselectedBinlength - this.totalallocatedBinlength);
        console.log('-------bin----2---', bin);
        
    }

    calculateSelectedbinValues() {
        console.log('-----this.totalselectedBins------', this.selectedBins);
        let filterParams = {
            stockcheckCompany: this.generateStockDetails.value.stockcheckCompany,
            stockcheckBranch: this.generateStockDetails.value.stockcheckBranch,
            assignedBins: this.selectedBins,
            stockcheckCostFilter: this.generateStockDetails.value.stockcheckCostFilter,
            stockcheckId:this.stockcheckId
        };
        this.service.getselectedBinStockReportForassignee(filterParams).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.createCountTwoParams.patchValue({
                    totalQty: rData.data.stockQuantity.toFixed(2),
                    totalLineitems: rData.data.stockLineItemsWithQuantity.toFixed(2),
                    totalValue: rData.data.stockValue.toFixed(2),
                });
            } else {
                // this.isLoading = false;
            }
        });
    }

    groupBins(bins: any[]): { [key: string]: any[] } {
        const grouped: { [key: string]: any[] } = {};
        bins.forEach((bin) => {
            const [letter, number] = bin.id.split('-');
            if (!grouped[letter]) grouped[letter] = [];
            grouped[letter].push({
                ...bin,
                number: number,
                binloc: letter + number,
            });
        });
        return grouped;
    }

    loadbinallocProgresspy(allocated: Number, nonallocated: Number) {
        this.binSummary = {
            chart: {
                height: 180,
                type: 'pie',
                zoom: {
                    enabled: false,
                },
                toolbar: {
                    show: false,
                },
            },
            labels: ['Selected Bins', 'Assigned Bins'],
            colors: ['#3b82f6', '#10b981'],
            responsive: [
                {
                    breakpoint: 480,
                    options: {
                        chart: {
                            width: 200,
                        },
                    },
                },
            ],
            stroke: {
                show: false,
            },
            legend: {
                position: 'bottom',
            },
            series: [allocated, nonallocated],
        };
    }

    // changeAssigneeTab(selectedUser: any) {
    //     this.tab2 = selectedUser;

    //     this.assigneduserItemList = this.tempfilteredItems.filter((item) => item.assignedUserId == selectedUser);
    //     const assignedLength = this.assigneduserItemList.filter((item: { count2qty: null }) => item.count2qty != null);
    //     this.assigned_progress = ((assignedLength.length / this.assigneduserItemList.length) * 100).toFixed(2) + '%';
    // }

    changeAssigneeTab(selectedUser: any) {
        this.tab2 = selectedUser;

        // get items belonging to this assignee
        this.assigneduserItemList = this.tempfilteredItems.filter((item) => item.assignedUserId == selectedUser);

        // backup original list for search reset
        this.originalAssignedItems = [...this.assigneduserItemList];

        // apply search if user typed something
        this.filterAssignedItems();

        const assignedLength = this.assigneduserItemList.filter((item: { count2qty: null }) => item.count2qty != null);

        this.assigned_progress = ((assignedLength.length / this.assigneduserItemList.length) * 100).toFixed(2) + '%';
    }
    filterAssignedItems() {
        const key = this.searchAssignedPart.toLowerCase().trim();

        if (!key) {
            this.assigneduserItemList = [...this.originalAssignedItems];
            return;
        }

        this.assigneduserItemList = this.originalAssignedItems.filter((item) => item.partNumber?.toLowerCase().includes(key));
    }

    AssignEmployee() {
        if (this.createCountTwoParams.value.assignedId) {
            this.isSubmit = true;
            let inputData = {
                assignedBins: this.selectedBins,
                assignedId: this.createCountTwoParams.value.assignedId,
                stockcheckId: this.stockcheckId,
            };
            this.service.assignemployeeForCount2StockCheck(inputData).subscribe((rData) => {
                if (rData.status == 'Success') {
                    const matchingUser = this.userList.find((user) => user.userId === this.createCountTwoParams.value.assignedId);
                    this.filteredItems.forEach((item) => {
                        if (this.selectedBins.includes(item.bin)) {
                            item.assignedTo = matchingUser.userName;
                            item.assignedUserId = matchingUser.userId;
                        }
                    });
                    this.createCountTwoParams.patchValue({
                        binIdFrom: '',
                        binIdTo: '',
                        assignedId: '',
                        totalLineitems: '',
                        totalValue: '',
                        totalQty: '',
                    });

                    this.selectedBins = [];
                    const uniqueAssignments = Array.from(
                        new Map(
                            this.filteredItems.map((item) => [item.assignedUserId, { assignedUserId: item.assignedUserId, assignedTo: item.assignedTo }])
                        ).values()
                    );

                    this.assigneduserList = uniqueAssignments.filter((item) => item.assignedUserId !== 0);
                    if (this.assigneduserList.length > 0) this.changeAssigneeTab(this.assigneduserList[0].assignedUserId);
                    this.progress = ((this.totalallocatedBinlength / this.totalselectedBinlength) * 100).toFixed(2) + '%';
                    this.appService.createToast('Employee assigned successfully for the selected bins', 'success');
                    this.AddEmployeeModal.close();
                    this.isSubmit = false;
                    // }
                } else {
                    this.isSubmit = false;
                }
            });
        } else {
            this.appService.createToast('Please select the Assignee', 'warning');
            this.isSubmit = false;
        }
    }
    startcount2() {
        if (this.progress == '100.00%') {
            this.service.startountTwo({ stockcheckId: this.stockcheckId }).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.appService.createToast('Count 2 started successfully for the selected bins', 'success');
                    this.router.navigate(['/access-module/inventory/stock-check-list-module']);
                } else {
                    this.appService.createToast('Something went wrong please try again', 'error');
                }
            });
        } else {
            this.appService.createToast('Please complete the assigning before start count 2 ', 'warning');
        }
    }

    navigateToCount3() {
                if(this.overallprogress == '100.00%'){
                            Swal.fire({
                              title: 'Do you want to finalize this stock check..?',
                              icon: 'warning',
                              showCancelButton: true,
                              confirmButtonText: 'Yes, Finalize',
                              cancelButtonText: 'Initiate count 3',
                              allowOutsideClick: false,
                              allowEscapeKey: false,
                              allowEnterKey: false,
                              customClass: {
                                popup: 'swal-wide'
                              }
                            }).then((result) => {
                              if (!result.isConfirmed) {
                               console.log("---------no-----------");
                                this.service.initialiseCountthree({ stockcheckId: this.stockcheckId }).subscribe((rData: any) => {
                                    if (rData.status == 'Success') {
                                        this.appService.createToast('Count 2 Completed and Count 3 initialized successfully for the selected bins', 'success');
                                        const encryptedscId = CryptoJS.AES.encrypt(String(this.stockcheckId), environment.secret_key).toString();
                                        const activeTab = CryptoJS.AES.encrypt(String(4), environment.secret_key).toString();
                                        this.router.navigate(['/access-module/inventory/stock-check-module'], { queryParams: { stockcheckId: encryptedscId, activeTab: activeTab } });
                                    } else {
                                    }
                                });
                              }else{
                               console.log("---------yes-----------");
                                    const encryptedscId = CryptoJS.AES.encrypt(String(this.stockcheckId), environment.secret_key).toString();
                                    this.router.navigate(['/access-module/inventory/stock-talking-variation-module'], { queryParams: { stockcheckId: encryptedscId } });
                              }
                            });
                        }else{
                            this.appService.createToast('Please complete the count 2 ', 'warning');
                            this.isSubmit = false;
        
                        }
    }

    onDiscardClick() {
        Swal.fire({
            icon: 'warning',
            title: 'Discard this Page?',
            text: 'The changes may not be saved and redirect to stock check list. Do you want to proceed?',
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
                this.router.navigate(['/access-module/inventory/stock-check-list-module']);
            }
        });
    }

    onAssigneeChange() {
        const grouped = this.assigneduserItemList.reduce((acc: { [x: string]: any[] }, item: { bin: string | number }) => {
            acc[item.bin] = acc[item.bin] || [];
            acc[item.bin].push(item);
            return acc;
        }, {} as Record<string, any[]>);

        const binsAllNull = Object.keys(grouped).filter((bin) => grouped[bin].every((x: { count2qty: null }) => x.count2qty == null));
        this.convertBins(binsAllNull);
        this.assigneduserItemList = this.assigneduserItemList.filter((item: { bin: string }) => binsAllNull.includes(item.bin));
        this.EditEmployeeModal.open();
    }

    convertBins(input: any): void {
        // 1. Get prefix (A)
        const prefix = input[0].match(/[A-Za-z]+/)![0];

        // 2. Build final structure using only input items
        const result: any = {};
        result[prefix] = [];

        input.forEach((bin: string) => {
            const number = bin.replace(prefix, ''); // extract number part

            result[prefix].push({
                id: `${prefix}-${number}`,
                status: 'available',
                number: number,
                binloc: bin,
            });
        });

        this.editgroupedBins = result;
    }
    onEdittoggleSelection(bin: any) {
        if (bin.status == 'available' && this.previousVal == null) {
            this.previousVal = bin.number;
        } else if (bin.status == 'available' && this.previousVal != null && Number(this.previousVal) != Number(bin.number)) {
            let availablebins = this.editgroupedBins['A'].filter((x) => x.status === 'available');
            if (availablebins.length > 0) {
                availablebins.map((item: any) => {
                    if (Number(item.number) > Number(this.previousVal) && Number(item.number) < Number(bin.number)) {
                        item.status = 'selected';
                        this.selectedEditedBins.push(item.binloc);
                    }
                });
            }
        } else {
        }
        if (bin.status === 'occupied') return;
        if (bin.status === 'disabled') return;
        if (bin.status === 'selected') {
            bin.status = 'available';
            this.selectedEditedBins = this.selectedEditedBins.filter((binloc) => binloc !== bin.binloc);
        } else {
            bin.status = 'selected';
            this.selectedEditedBins.push(bin.binloc);
        }
    }

    onChangeAssignEmployee() {
        this.service
            .updateCount2Assignee({ stockcheckId: this.stockcheckId, userId: this.createCountTwoParams.value.assignedId, bins: this.selectedEditedBins })
            .subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.getCount2Data();
                    this.editgroupedBins = {};
                    this.appService.createToast('Count 2 Assignee changed successfully for the selected bins', 'success');
                } else {
                }
            });
    }
refreshOverallProgress(){
    this.getCount2Data();
}
}
