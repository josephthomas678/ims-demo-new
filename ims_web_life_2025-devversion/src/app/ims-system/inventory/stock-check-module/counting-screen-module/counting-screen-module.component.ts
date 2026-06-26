import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { environment } from 'src/environments/environment';
import Swal from 'sweetalert2';
import * as CryptoJS from 'crypto-js';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { AppService } from 'src/app/service/app.service';
@Component({
    selector: 'app-counting-screen-module',
    templateUrl: './counting-screen-module.component.html',
    styleUrls: ['./counting-screen-module.component.css'],
})
export class CountingScreenModuleComponent implements OnInit {
    isShowNoteMenu = false;
    binlocationListTo: any = [];
    binlocationListFrom: any = [];
    countingDetails: Array<any> = [];
    tempcountingDetails: any;
    selectedBins: any = [];
    selectedbin: any;
    selectedpart: any;
    userId: any;
    stockcheckstatus: any;
    countingstatus: any;
    isFinalize = 0;
    isSubmit:boolean = false;
    partNumberList:any = [];
    userRoleLevel: number = 1;
    constructor(
        public fb: FormBuilder,
        private route: ActivatedRoute,
        private router: Router,
        private service: PostAuthService,
        public appService: AppService
    ) {
        this.route.queryParams.subscribe((params) => {
            const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['userId']), environment.secret_key);
            this.userId = bytes.toString(CryptoJS.enc.Utf8);
            this.getstockcheckAssignedList(this.userId);
        });

        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
    }

    ngOnInit() {}

    onSubmitCount(item: any) {
        if (item.itemcheckStatus === 1) {
            item.submittedQuantity = item.itemcheckCountoneQuantity;
        } else if (item.itemcheckStatus === 2) {
            item.submittedQuantity = item.itemcheckCountwoQuantity;
        } else if (item.itemcheckStatus === 3) {
            item.submittedQuantity = item.stockcheckCounthreeQuantity;
        }
    }

    defaultParams = {
        id: null,
        title: '',
        description: '',
        tag: '',
        user: '',
        thumb: '',
    };

    onBinSearch() {
        if (this.selectedbin) {
            this.countingDetails = this.tempcountingDetails.filter((item: { itemcheckBinlocation: any }) => item.itemcheckBinlocation === this.selectedbin);
            this.partNumberList = this.countingDetails.map((item: { itemcheckitemmaster: { itemMaster: { itemasterNumber: any; }; }; }) =>
                    item?.itemcheckitemmaster?.itemMaster?.itemasterNumber
                    );   
        } else {
            this.countingDetails = this.tempcountingDetails;
        }
    }

    onPartNumberSearch() {
        if (this.selectedpart) {
           this.countingDetails = this.tempcountingDetails.filter((item: { itemcheckitemmaster: { itemMaster: { itemasterNumber: any; }; }; }) =>
            item?.itemcheckitemmaster?.itemMaster?.itemasterNumber === this.selectedpart
            );
        } else {
            this.countingDetails = this.tempcountingDetails;
            this.selectedbin = '';
                    // Move saved items to bottom
        this.countingDetails.sort((a, b) => {
            return a.isSaved === b.isSaved ? 0 : a.isSaved ? 1 : -1;
        });
        }
    }

    getstockcheckAssignedList(userId: any) {
        this.service.getassignedListForemployee({ userId: userId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                // this.countingDetails = rData.data;
                this.tempcountingDetails = rData.data;
                this.stockcheckstatus = rData.data[0].stockcheckStatus;
                this.countingstatus = rData.data[0].itemcheckStatus;
                const uniqueBins = [...new Set(this.tempcountingDetails.map((item: { itemcheckBinlocation: string }) => item.itemcheckBinlocation as string))];
                this.selectedBins = uniqueBins;
                if (this.countingstatus == 1) {
                    this.countingDetails = rData.data.map((element: any) => {
                        return {
                            ...element,
                        isSaved: element.itemcheckCountoneQuantity!=null?true:false
                        };
                    });
                    if (!this.countingDetails.some((item) => item.itemcheckCountoneQuantity === null)) this.isFinalize = 1;
                } else if (this.countingstatus == 2) {
                    this.countingDetails = rData.data.map((element: any) => {
                        return {
                            ...element,
                        isSaved: element.itemcheckCountwoQuantity!=null?true:false
                        };
                    });
                    if (!this.countingDetails.some((item) => item.itemcheckCountwoQuantity === null)) this.isFinalize = 1;
                } else {
                    this.countingDetails = rData.data.map((element: any) => {
                        return {
                            ...element,
                        isSaved: element.stockcheckCounthreeQuantity!=null?true:false
                        };
                    });
                    if (!this.countingDetails.some((item) => item.stockcheckCounthreeQuantity === null)) this.isFinalize = 1;
                }
                if (rData.data[0].isfinalized) {
                    this.isFinalize = 2;
                }

                        // Move saved items to bottom
        this.countingDetails.sort((a, b) => {
            return a.isSaved === b.isSaved ? 0 : a.isSaved ? 1 : -1;
        });
            } else {
            }
        });
    }

    onQuantityChange(item: any) {
        if (item.itemcheckStatus == 1) {
            item.ItemcheckCountoneBy = this.userId;
            this.service.updateCountForcountoneStockCheck(item).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.onSave(item);
                    const index = this.tempcountingDetails.findIndex((eachItem: any) => eachItem.itemcheckId === item.itemcheckId);
                    this.tempcountingDetails[index].itemcheckCountoneQuantity=item.itemcheckCountoneQuantity;
                    this.tempcountingDetails[index].isSaved=true;
                    if (!this.tempcountingDetails.some((item: { itemcheckCountoneQuantity: null; }) => item.itemcheckCountoneQuantity === null)) this.isFinalize = 1;
                }
            });
        } else if (item.itemcheckStatus == 2) {
            item.ItemcheckCounttwoBy = this.userId;
            this.service.updateCountForcountwoStockCheck(item).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.onSave(item);
                    const index = this.tempcountingDetails.findIndex((eachItem: any) => eachItem.itemcheckId === item.itemcheckId);
                    this.tempcountingDetails[index].itemcheckCountwoQuantity=item.itemcheckCountwoQuantity;
                    if (!this.tempcountingDetails.some((item: { itemcheckCountwoQuantity: null; }) => item.itemcheckCountwoQuantity === null)) this.isFinalize = 1;
                }
            });
        } else {
            item.itemcheckCountthreeBy = this.userId;
            this.service.updateCountForcounthreeStockCheck(item).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.onSave(item);
                    const index = this.tempcountingDetails.findIndex((eachItem: any) => eachItem.itemcheckId === item.itemcheckId);
                    this.tempcountingDetails[index].stockcheckCounthreeQuantity=item.stockcheckCounthreeQuantity;
                    if (!this.tempcountingDetails.some((item: { stockcheckCounthreeQuantity: null; }) => item.stockcheckCounthreeQuantity === null)) this.isFinalize = 1;
                }
            });
        }
    }

    oncount1Finalize() {
        this.isSubmit = true;
        this.service.updateAllCountForcountoneStockCheck(this.countingDetails).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.appService.createToast('Count 1 Stock check updated successfully', 'success');
                this.router.navigate(['/access-module/inventory/counting-list-module']);
                this.isSubmit = false;
            }else{
                this.isSubmit = false;
            }
        });
    }

    oncount2Finalize() {
        this.isSubmit = true;
        this.service.updateAllCountForcountwoStockCheck(this.countingDetails).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.appService.createToast('Count 2 Stock check updated successfully', 'success');
                this.router.navigate(['/access-module/inventory/counting-list-module']);
                this.isSubmit = false;
            }else{
                this.isSubmit = false;
            }
        });
    }

    oncount3Finalize() {
        this.isSubmit = true;
        this.service.updateAllCountForcounthreeStockCheck(this.countingDetails).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.appService.createToast('Count 3 Stock check updated successfully', 'success');
                this.router.navigate(['/access-module/inventory/counting-list-module']);
                this.isSubmit = false;
            }else{
                this.isSubmit = false;
            }
        });
    }

    onSave(items: any): void {
        if(items.itemcheckStatus == 1 &&items.itemcheckCountoneQuantity==null){
            this.appService.createToast('Please Enter the Quantity', 'warning');
            return;
        }else if(items.itemcheckStatus == 2 &&items.itemcheckCountwoQuantity==null){
            this.appService.createToast('Please Enter the Quantity', 'warning');
            return;
        }else if(items.itemcheckStatus == 3 &&items.stockcheckCounthreeQuantity==null){
            this.appService.createToast('Please Enter the Quantity', 'warning');
            return;  
        }
        const qtyFieldMap: { [key in 1 | 2 | 3]: string } = {
            1: 'itemcheckCountoneQuantity',
            2: 'itemcheckCountwoQuantity',
            3: 'stockcheckCounthreeQuantity',
        };

        const field = qtyFieldMap[items.itemcheckStatus as 1 | 2 | 3];
        items.savedQuantity = items[field];
        items.isSaved = true;

        // Move saved items to bottom
        this.countingDetails.sort((a, b) => {
            return a.isSaved === b.isSaved ? 0 : a.isSaved ? 1 : -1;
        });
    }

    onDiscard() {
        Swal.fire({
            icon: 'warning',
            title: 'Discard this Page?',
            text: 'The changes may not be saved and redirect to stock check assigned list. Do you want to proceed?',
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
                this.router.navigate(['/access-module/inventory/counting-list-module']);
            }
        });
    }
}
