import { Component, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { ModalComponent } from 'angular-custom-modal';

@Component({
    selector: 'app-branchtransfer-request-respond-view',
    templateUrl: './branchtransfer-request-respond-view.component.html',
    styleUrls: ['./branchtransfer-request-respond-view.component.css'],
})
export class BranchtransferRequestRespondViewComponent {

    @ViewChild('AssigneeModal') AssigneeModal!: ModalComponent;
    branchTransfer!: FormGroup;
    transferRequestId!: any;
    loadingFlag = false;
    isButtonDisabled = true;
    bTransferNumber: any;
    userList: any[] = [];
    assignedUser: any;
    constructor(
        private route: ActivatedRoute,
        private service: PostAuthService,
        public fb: FormBuilder,
        private router: Router,
        private appService: AppService
    ) {
        this.branchTransfer = this.fb.group({
            bTransferId: [''],
            company: [Object],
            bTransferSourcebranchId: ['', [Validators.required]],
            bTransferDestinationbranchId:['', [Validators.required]],
            branchDetails: [Object],
            branchItems: this.fb.array([]),
            bTransferCustomer: [Object],
            branchCustomerId: [''],
            bTransferNumber: [''],
            bTransferRequestedBy: [Object],
            bTransferRequestedOn: [''],
            bTransferAssignedTo: [''],
            bTransferStatus: [''],
            bTransferType:['0']
        });
    }

    ngOnInit(): void {
        this.route.queryParams.subscribe((params) => {
            const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['bTransferId']), environment.secret_key);
            this.transferRequestId = bytes.toString(CryptoJS.enc.Utf8);
        });
        if (this.transferRequestId) {
            this.getBranchTransferDetails(this.transferRequestId);
        }
    }

    get branchItems(): FormArray {
        return this.branchTransfer.get('branchItems') as FormArray;
    }

    getBranchTransferDetails(transferId: any) {
        this.service.branchTransfer_Request_DetailsbyId({ transferId: transferId }).subscribe((rData: any) => {
            if (rData.statusCode == 200 && rData.status === 'Success') {
                this.bTransferNumber = rData.data.bTransferNumber;
                this.branchTransfer.patchValue({
                    
                    bTransferId: rData.data.bTransferId,
                    bTransferSourcebranchId:rData.data.bTransferSourcebranchId,
                    bTransferDestinationbranchId:rData.data.bTransferDestinationbranchId,
                    branchDetails: rData.data.branchDetails,
                    bTransferCustomer: rData.data.bTransferCustomer,
                    bTransferNumber: rData.data.bTransferNumber,
                    bTransferStatus:rData.data.bTransferStatus,
                    bTransferRequestedBy: rData.data.bTransferRequestedBy,
                    bTransferRequestedOn: rData.data.bTransferRequestedOn,
                    bTransferType:rData.data.bTransferType
                });
                this.getDatasForPurchase(rData.data.branchDetails?.branchCompany?.companyId);
                (this.branchItems as FormArray).clear();
                rData.data.branchItems.forEach((item: any, index: number) => {
                    this.branchItems.push(
                        this.fb.group({
                            bItemId: [item.bItemId],
                            partNumber: [item.bItemmaster.itemMaster.itemasterNumber],
                            partName: [item.bItemmaster.itemMaster.itemasterName],
                            brandName: [item.bItemmaster.itemMaster.itemasterBrandId.brandName],
                            typeName: [item.bItemmaster.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueContent],
                            bItemrequestedquantity: [item.bItemrequestedquantity],
                            branchitemStockQuantity: [item.destItemDetails?.iteminventoryStockQuantity],
                            branchitemPendingOrder:[item.destItemDetails?.reservedStockQuantity],
                            bItemtransferedquantity: [item.bItemtransferedquantity,[Validators.required, Validators.min(1)]],
                            bItemmaster:[item.bItemmaster],
                            branchitemReqbyOthers: [0],
                            branchitemSReqbySelf: [0],
                            committedStockQuantity:[item.committedStockQuantity],
                            reservedStockQuantity:[item.reservedStockQuantity],
                            intransistStockQuantity:[item.intransistStockQuantity],

                        })
                    );
                });
                this.loadingFlag = true;
                this.isButtonDisabled = false;
            }
        });
    }

    handleInput(event: KeyboardEvent | Event): void {
        const inputElement = event.target as HTMLInputElement;
        if (event instanceof KeyboardEvent) {
            const allowedKeys = ['Backspace', 'Tab', 'Delete', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape'];
            const inputChar = event.key;
            if (allowedKeys.includes(inputChar) || (event.ctrlKey && ['a', 'c', 'v', 'x'].includes(inputChar.toLowerCase()))) {
                return;
            }
            if (!/^[0-9.]$/.test(inputChar) || (inputChar === '.' && inputElement.value.includes('.'))) {
                event.preventDefault();
            }
        }
        if (event instanceof Event) {
            let value = inputElement.value;
            const regex = /^\d+(\.\d{0,2})?$/;
            if (!regex.test(value)) {
                value = value.replace(/[^0-9.]/g, '');
                const decimalIndex = value.indexOf('.');
                if (decimalIndex >= 0) {
                    value = value.substring(0, decimalIndex + 3);
                }
                inputElement.value = value;
            }
        }
    }

preventInvalidInput(event: KeyboardEvent) {
    const invalidChars = ['e', 'E', '+', '-'];
    if (invalidChars.includes(event.key)) {
      event.preventDefault();
    }
  }
    preventNegativeValue(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (parseFloat(input.value) < 0) {
      input.value = input.value.replace('-', '');
      input.dispatchEvent(new Event('input'));
    }
  }
    preventInvalidQuanity(event: KeyboardEvent) {
        const invalidChars = ['e', 'E', '+', '-', '.'];
        if (invalidChars.includes(event.key)) {
            event.preventDefault();
        }
    }

    onSupplyQuantityChange(item: any, index: number) {
        if (parseFloat(item.bItemtransferedquantity) <= parseFloat(item.branchitemStockQuantity)) {
            if (parseFloat(item.bItemrequestedquantity) >= parseFloat(item.bItemtransferedquantity)) {
            } else {
                this.branchItems.controls[index].patchValue({
                    bItemtransferedquantity: '',
                });
                if (item.bItemtransferedquantity) this.appService.createToast("Supply quantity couldn't exceed the Requested quantity", 'warning');
            }
        } else {
            this.branchItems.controls[index].patchValue({
                bItemtransferedquantity: '',
            });
            if (item.bItemtransferedquantity) this.appService.createToast("Supply quantity couldn't exceed the Stock in hand", 'warning');
        }
    }

    getDatasForPurchase(companyId: any) {
        this.service.getDatasForPurchase({ company_id: companyId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.userList = rData.data.userList;
            }
        });
    }

    branchTransaferRejected() { }

    branchTransaferApproved(status: any) {
    if (this.branchTransfer.valid) {
        this.isButtonDisabled = true;
        this.branchTransfer.patchValue({
            bTransferStatus: status,
        });
        this.service.branchTransfer_Request_accept(this.branchTransfer.value).subscribe((rData: any) => {
            if (rData.statusCode == 200 && rData.status === 'Success') {
                this.router.navigate(['/access-module/branch-transfer/branch-transfer-request-list']);
                this.appService.createToast('Transfer Request Accept Successfully', 'success');
            } else {
                this.branchTransfer.patchValue({
                    bTransferStatus: 0,
                });
                this.isButtonDisabled = false;
                this.appService.createToast('Request Failed!!!!', 'error');
            }
        });
    }else{
            this.isButtonDisabled = false;
            this.appService.createToast('Please enter the No.of Quantity!!!!', 'error');
    }
    }

    onUserChange(event: any) {
        this.branchTransfer.patchValue({
            bTransferAssignedTo: event,
        });
    }

    branchTransafer() {
        this.isButtonDisabled = true;
         if (this.branchTransfer.valid) {
        this.AssigneeModal.open()
         }else{
            this.logFormValidationErrors(this.branchTransfer);
            this.isButtonDisabled = false;
            this.appService.createToast('Please enter the No.of Quantity!!!!', 'error');
    }
    }

    TransferNow() {
        this.isButtonDisabled = true;
        if (this.branchTransfer.valid) {
            
        this.branchTransfer.patchValue({
            bTransferStatus: 3,
        });
        this.service.branchTransfer_Request_accept(this.branchTransfer.value).subscribe((rData: any) => {
            if (rData.statusCode == 200 && rData.status === 'Success') {
                this.router.navigate(['/access-module/branch-transfer/branch-transfer-request-list']);
                this.appService.createToast('Transfer Request Accept Successfully', 'success');
            } else {
                this.isButtonDisabled = false;
                this.appService.createToast('Request Failed!!!!', 'error');
            }
        });
    }else{
        
            this.isButtonDisabled = false;
            this.appService.createToast('Please enter the No.of Quantity!!!!', 'error');
    }
    }
    Discard(){
        this.router.navigate(['/access-module/branch-transfer/branch-transfer-request-list']);
    }
    discardModal(){
        this.AssigneeModal.close();
         this.isButtonDisabled = false;
    }

      logFormValidationErrors(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach((key: string) => {
      const control = formGroup.get(key);
      if (control && control.invalid) {
        const errors = control.errors;
        console.log(`Fieldzzz: ${key}, Errors:`, errors);
      }
    });
  }
}
