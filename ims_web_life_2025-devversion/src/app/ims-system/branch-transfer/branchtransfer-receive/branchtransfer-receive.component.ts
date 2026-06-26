import { Component, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
@Component({
    selector: 'app-branchtransfer-receive',
    templateUrl: './branchtransfer-receive.component.html',
    styleUrls: ['./branchtransfer-receive.component.css']
})
export class BranchtransferReceiveComponent implements OnInit {

    @ViewChild('AssigneeModal') AssigneeModal!: ModalComponent;
    branchTransferReceive!: FormGroup;
    transferRequestId!: any;
    loadingFlag = false;
    bTransferNumber: any;
    userList: any[] = [];
    assignedUser: any;
    isButtonDisabled = false;
    constructor(
        private route: ActivatedRoute,
        private service: PostAuthService,
        public fb: FormBuilder,
        private router: Router,
        private appService: AppService
    ) {
        this.branchTransferReceive = this.fb.group({
            bTransferId: [''],
            companyId: ['', [Validators.required]],
            company: [Object],
            bTransferSourcebranchId: ['', [Validators.required]],
            bTransferDestinationbranchId: ['', [Validators.required]],
            branchDetails: [Object],
            branchItems: this.fb.array([]),
            bTransferCustomer: [Object],
            branchCustomerId: ['', [Validators.required, Validators.min(0)]],
            bTransferNumber: [''],
            bTransferRequestedBy: [Object],
            bTransferRequestedOn: [''],
            bTransferReceivedBy:[''],
            bTransferAssignedTo: [''],
            bTransferStatus: [''],
            asigneeName:[''],
            bTransferNote:['']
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
        return this.branchTransferReceive.get('branchItems') as FormArray;
    }

    getBranchTransferDetails(transferId: any) {
        this.service.branchTransfer_Request_DetailsbyId({ transferId: transferId }).subscribe((rData: any) => {
            if (rData.statusCode == 200 && rData.status === 'Success') {
                this.bTransferNumber = rData.data.bTransferNumber;
                this.branchTransferReceive.patchValue({
                    bTransferId: rData.data.bTransferId,
                    branchDetails: rData.data.branchDetails,
                    bTransferCustomer: rData.data.bTransferCustomer,
                    bTransferNumber: rData.data.bTransferNumber,
                    bTransferRequestedBy: rData.data.bTransferRequestedBy,
                    bTransferRequestedOn: rData.data.bTransferRequestedOn,
                    bTransferSourcebranchId:rData.data.bTransferSourcebranchId,
                    bTransferDestinationbranchId:rData.data.bTransferDestinationbranchId,
                    asigneeName:rData.data.asigneeName,
                    bTransferStatus:rData.data.bTransferStatus,
                    bTransferNote:rData.data.bTransferNote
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
                            bItemtransferedquantity: [item.bItemtransferedquantity],
                            bItemreceivedquantity:[item.bItemreceivedquantity],
                            bItemmaster:[item.bItemmaster],
                            branchitemReqbyOthers: [0],
                            branchitemSReqbySelf: [0],
                            branchitemPendingOrder: [0],
                        })
                    );
                });
                this.loadingFlag = true;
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

    preventInvalidQuanity(event: KeyboardEvent) {
        const invalidChars = ['e', 'E', '+', '-', '.'];
        if (invalidChars.includes(event.key)) {
            event.preventDefault();
        }
    }

    onReceivedQuantityChange(item: any, index: number) {
        if (parseFloat(item.bItemreceivedquantity) > parseFloat(item.bItemtransferedquantity)) {

                this.branchItems.controls[index].patchValue({
                    bItemreceivedquantity: '',
                });
                if (item.bItemreceivedquantity) this.appService.createToast("Received quantity couldn't exceed the Transfered quantity", 'warning');
            
        }
    }

    getDatasForPurchase(companyId: any) {
        this.service.getDatasForPurchase({ company_id: companyId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.userList = rData.data.userList;
            }
        });
    }

    branchTransaferRejected() {
        this.branchTransferReceive.patchValue({
            bTransferStatus: 2,
        });
     }

    branchTransaferApproved(status: any) {
        this.branchTransferReceive.patchValue({
            bTransferStatus: status,
        });
        this.service.branchTransfer_Request_receive(this.branchTransferReceive.value).subscribe((rData: any) => {
            if (rData.statusCode == 200 && rData.status === 'Success') {
                // this.router.navigate(['/access-module/branch-transfer/branch-transfer-request-list']);
                this.appService.createToast('Transfer Request Received Successfully', 'success');
            } else {
                this.appService.createToast('Request Failed!!!!', 'error');
            }
        });
    }

    onUserChange(event: any) {
        this.branchTransferReceive.patchValue({
            bTransferReceivedBy: event,
        });
    }

    branchTransafer(status: any) {
        this.branchTransferReceive.patchValue({
            bTransferStatus: status,
        });
        this.AssigneeModal.open()
    }

    Receive() {
        this.isButtonDisabled = true;
    this.service.branchTransfer_Request_receive(this.branchTransferReceive.value).subscribe((rData: any) => {
            if (rData.statusCode == 200 && rData.status === 'Success') {
                this.router.navigate(['/access-module/branch-transfer/branch-transfer-request-list']);
                this.appService.createToast('Transfer Request Accept Successfully', 'success');
            } else {
                this.isButtonDisabled = false;
                this.appService.createToast('Request Failed!!!!', 'error');
            }
        });
    }
    Discard(){
        this.router.navigate(['/access-module/branch-transfer/branch-transfer-request-list']);
    }
 preventNegativeValue(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (parseFloat(input.value) < 0) {
      input.value = input.value.replace('-', '');
      input.dispatchEvent(new Event('input'));
    }
  }
}