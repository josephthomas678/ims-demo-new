import { ActivatedRoute, Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormArray } from '@angular/forms';

interface ClassInfo {
  icon: string;
  label: string;
  color: string;
}
@Component({
    selector: 'app-sales-order-invoice',
    templateUrl: './sales-order-invoice.component.html',
    styleUrls: ['./sales-order-invoice.component.css'],
})
export class SalesOrderInvoiceComponent implements OnInit {

    @ViewChild('ReceiptPaymentMethodModal') ReceiptPaymentMethodModal!: ModalComponent;
    salesInvoiceParams!: FormGroup;
    salesInvoiceId!: any;
    selectedCustomer: any;
    invoiceDetails: any;
    salesItems: any[] = [];
    paymentMethodsList: any[] = [];
    userList: any[] = [];
    bankList: any[] = [];
    shippingAddress: string = '';
    emailId: string = '';
    invoiceDate: string = '';
    paymentMethod: any;
    pmethod = '';
    received = '';
    minDate!: string;
    maxDate!: string;
    receiptForm = {
        pmethod: null,
        received: null,
        chequeNumber: '',
        chequeDate: '',
        bankName: '',
        transactionNumber: '',
    };
    recieptDetails: any = [];
    vat: string = '0';
    paymentForm: FormGroup;
    isSubmitParams = false;
    tableData: any[] = [];
    showMenu = false;
    isload: boolean = false;
    isPrint: boolean = false;
    isDownload: boolean = false;
    companyId: string = '0';
    isPaymentSubmitForm = false;
    cols: any[] = [
        { field: 'salesSettlement', title: 'Receipt#' },
        { field: 'paymentcreatedon', title: 'Transaction Date' },
        { field: 'paymentMethoed', title: 'Payment Method' },
        { field: 'cardNumber', title: 'Card No' },
        { field: 'chequeNumber', title: 'Cheque No' },
        { field: 'chequeDate', title: 'Cheque Date' },
        { field: 'bankName', title: 'Bank Name' },
        { field: 'recievedBy', title: 'Received By', cellClass: 'justify-center' },
        { field: 'amount', title: 'Amount' },
        { field: 'paymentrecevieddate', title: 'Payment Received Date' },
        { field: 'paymentnote', title: 'Notes' },
    ];

    constructor(
        private route: ActivatedRoute,
        private service: PostAuthService,
        public fb: FormBuilder,
        private router: Router,
        private appService: AppService
    ) {
        this.paymentForm = this.fb.group({
            paymentId: [null],
            paymentCustomer: [Object, Validators.required],
            paymentSalesId: [Object, Validators.required],
            paymentTransactionNumber: [''],
            paymentCardNumber: [''],
            paymentCardName: [''],
            paymentReferenceNumber: [''],
            paymentDate: [new Date(), Validators.required],
            paymentNote: [''],
            paymentAmount: [null, [Validators.required, Validators.min(0)]],
            paymentBranch: [null, Validators.required],
            paymentType: [Object, Validators.required],
            paymentTypeName: [''],
            paymentMethod: ['', Validators.required],
            receiverId: ['', Validators.required],
            receiverName: [''],
            paymentReceivedBy: [Object],
            paymentChequeNumber: [''],
            paymentExpiryDate: [''],
            paymentBankId: [null],
            paymentBank: [null],
            paymentMethodIsCardNumber: [false],
            paymentMethodIsCardName: [false],
            paymentMethodIsBankName: [false],
            paymentMethodIsReferenceNumber: [false],
            paymentMethodIsChequeNumber: [false],
            paymentMethodIsExpiryDate: [false],
            paymentMethodIsTransactionNumber: [false],
            paymentData: this.fb.array([]),
            discount: [0],
        });
        this.salesInvoiceParams = this.fb.group({
            isItemNumberAllowed: [false],
            isRemoveSpecialCharaAllowed: [false],
            isBrandAllowed: [false],
            isItemTypeAllowed: [false],
        });
    }



    preventInvalidInput(event: KeyboardEvent) {
        const invalidChars = ['e', 'E', '+', '-'];
        if (invalidChars.includes(event.key)) {
            event.preventDefault();
        }
    }

    capitalize(customerName: string): string {
        return customerName.charAt(0).toUpperCase() + customerName.slice(1);
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    }

    toUpperCase(text: string): string {
        return text.toUpperCase();
    }

    ngOnInit(): void {
        this.route.queryParams.subscribe((params) => {
            const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['salesInvoiceId']), environment.secret_key);
            this.salesInvoiceId = bytes.toString(CryptoJS.enc.Utf8);
        });
        this.getSalesOrderDetailsById();
        const today = new Date();
        this.minDate = today.toISOString().split('T')[0];
        const maxDate = new Date();
        maxDate.setFullYear(today.getFullYear() + 1);
        this.maxDate = maxDate.toISOString().split('T')[0];

                this.paymentForm.get('paymentMethod')?.valueChanges.subscribe(value => {
    const receiverCtrl = this.paymentForm.get('receiverId');

    if (value === 9) {
        receiverCtrl?.disable();   // ✅ works
        receiverCtrl?.reset();     // optional: clear value
    } else {
        receiverCtrl?.enable();    // ✅ works
    }
});
    }

    toggleSettingsCheckbox(controlName: string, event: Event): void {
        const isChecked = (event.target as HTMLInputElement).checked;
        this.salesInvoiceParams.patchValue({
            [controlName]: isChecked,
        });
    }

    toggleMenu(): void {
        this.showMenu = !this.showMenu;
    }

    getFilteredColumns(): any[] {
        if (!this.recieptDetails || this.recieptDetails.length === 0) {
            return this.cols;
        }
        const hasChequePayment = this.recieptDetails.some((row: any) => row.paymentMethoed?.toLowerCase() === 'cheque');
        const hasCardPayment = this.recieptDetails.some((row: any) => row.paymentMethoed?.toLowerCase() === 'card');
        let filteredColumns = [...this.cols];
        if (hasCardPayment) {
            filteredColumns = filteredColumns.filter((col) => !['chequeNumber', 'chequeDate', 'bankName'].includes(col.field));
        }
        if (hasChequePayment) {
            filteredColumns = filteredColumns.filter((col) => col.field !== 'cardNumber');
        }
        return filteredColumns;
    }

    getTaxingSchemeBycompanyId($event: any) {
        this.service.get_taxing_scheme_by_company({ companyId: $event }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.vat = rData.data.taxingRate;
            }
        });
    }

    getSalesOrderDetailsById() {
        this.service.getAllSalesDetailsById({ salesorderId: this.salesInvoiceId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.companyId = rData.data.salesorderCompany.companyId;
                this.getTaxingSchemeBycompanyId(rData.data.salesorderCompany.companyId);
                this.selectedCustomer = rData.data.salesorderCustomer;
                this.invoiceDate = this.formatDate(rData.data.salesorderApprovedeDate);
                const address = this.selectedCustomer.customerAddress.find((addr: { custAddressPrimary: string }) => addr.custAddressPrimary == '1');
                if (address) {
                    this.shippingAddress = `
          ${address.custAddressBuildingName ? address.custAddressBuildingName + ',' : ''}
          ${address.custAddressStreetName ? address.custAddressStreetName + ',' : ''}
          ${address.custAddressLandMark ? address.custAddressLandMark + ',' : ''} 
          ${address.custAddressCity?.cityName || ' - '} ,
          ${address.custAddressCity?.cityState?.stateName || ' - '},
          ${address.custAddressCity?.cityState?.stateCountry?.countryName || ' - '}
          `.trim();
                } else {
                    this.shippingAddress = 'Address not available';
                }
                this.invoiceDetails = rData.data;
                this.salesItems = rData.data.salesItems;
                if (rData.data.salesorderStatus == 5 || rData.data.salesorderStatus == 8 || rData.data.salesorderStatus == 9) {
                    this.getReceiptDetails();
                }
            }
        });
    }

    getReceiptDetails() {
        this.service.getReceiptDetailsBysalesOrderId({ salesorderId: this.salesInvoiceId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.recieptDetails = rData.data.map((receipt: any) => {
                    return {
                        ...receipt,
                        salesSettlement: "SOS-" + receipt.paymentSalesSettlementId?.salesettlementId,
                        paymentcreatedon: this.formatDate(receipt.paymentCreatedOn),
                        paymentnote: receipt.paymentNote ? receipt.paymentNote : '-',
                        paymentMethoed: this.toUpperCase(receipt.paymentType.paymentMethodName),
                        paymentrecevieddate: receipt.paymentDate ? this.formatDate(receipt.paymentDate) : '-',
                        recievedBy: receipt.paymentReceivedBy ? this.toUpperCase(receipt.paymentReceivedBy.userName) : '-',
                        bankName: receipt.paymentBank ? this.toUpperCase(receipt.paymentBank.bankName) : '-',
                        cardNumber: receipt.paymentCardNumber ? this.toUpperCase(receipt.paymentCardNumber) : '-',
                        cardName: receipt.paymentCardName ? this.toUpperCase(receipt.paymentCardName) : '-',
                        chequeNumber: receipt.paymentChequeNumber ? this.toUpperCase(receipt.paymentChequeNumber) : '-',
                        transactionNumber: receipt.paymentTransactionNumber ? this.toUpperCase(receipt.paymentTransactionNumber) : '-',
                        referenceNumber: receipt.paymentReferenceNumber ? receipt.paymentReferenceNumber : '-',
                        chequeDate: receipt.paymentExpiryDate ? this.formatDate(receipt.paymentExpiryDate) : '-',
                        amount: receipt.paymentAmount.toFixed(2),
                    };
                });
            }
        });
    }

    printView(): void {
        this.isPrint = true;
        const printSettings = {
            companyId: this.companyId,
            orderId: this.salesInvoiceId,
            printType: 0,
            isitemNumberFlag: this.salesInvoiceParams.value.isItemNumberAllowed,
            isRemoveSpecialCharaAllowed: this.salesInvoiceParams.value.isRemoveSpecialCharaAllowed,
            isbrandFlag: this.salesInvoiceParams.value.isBrandAllowed,
            isitemTypeFlag: this.salesInvoiceParams.value.isItemTypeAllowed,
        };
        this.service.saleInvoicePrint(printSettings).subscribe((blob) => {
            const url = window.URL.createObjectURL(blob);
            const pdfWindow = window.open(url, '_blank');
            if (pdfWindow) {
                pdfWindow.onload = () => {
                    pdfWindow.print();
                };
                this.isPrint = false;
            }
        });
    }

    downloadView(): void {
        this.isDownload = true;
        const printSettings = {
            companyId: this.companyId,
            orderId: this.salesInvoiceId,
            printType: 1,
            isitemNumberFlag: this.salesInvoiceParams.value.isItemNumberAllowed,
            isRemoveSpecialCharaAllowed: this.salesInvoiceParams.value.isRemoveSpecialCharaAllowed,
            isbrandFlag: this.salesInvoiceParams.value.isBrandAllowed,
            isitemTypeFlag: this.salesInvoiceParams.value.isItemTypeAllowed,
        };
        this.service.saleInvoicePrint(printSettings).subscribe((blob) => {
            this.isDownload = false
            const fileName = `Invoice_${this.invoiceDetails.salesorderInvoiceNumber}.pdf`;
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            a.click();
            window.URL.revokeObjectURL(url);
        });
    }

    generateReceipt() {
        this.service.payment_method_list_Sales().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                 if(this.selectedCustomer?.customerIsAdvanceNeeded ==true){
                                this.paymentMethodsList = rData.data;
                                }else{
                                this.paymentMethodsList = rData.data.filter(
                                    (method: { paymentMethodId: number; }) => method.paymentMethodId !== 9
                                    );

                                }
            } else {
            }
        });
        this.paymentForm.patchValue({
            paymentCustomer: this.invoiceDetails.salesorderCustomer,
            paymentSalesId: this.invoiceDetails,
            paymentAmount: (this.invoiceDetails.salesorderTotal + this.invoiceDetails.salesorderVAT - this.invoiceDetails.salesorderDiscount).toFixed(2),
            paymentBranch: this.invoiceDetails.salesorderBranch,
        });
        this.ReceiptPaymentMethodModal.open();
    }

    onBankChange(data: any) {
        console.log(data);
        this.paymentForm.patchValue({
            paymentBank: data,
        });
    }

    onChangePaymentMethod(event: any) {
        if (event) {
            const selectedMethod = this.paymentMethodsList.find((method) => method.paymentMethodId === event);
            this.service.get_user_list().subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    this.userList = rData.data;
                    this.userList = rData.data.map((user: any) => {
                        return {
                            ...user,
                            userNameView: this.toUpperCase(user.userName),
                        };
                    });
                    const localUserId = atob(atob(atob(localStorage.getItem('userId')!)));
                    const matchingUser = this.userList.find((user) => String(user.userId) === localUserId);
                    if (matchingUser) {
                        this.onChangeReceiver(matchingUser);
                        // this.paymentForm.patchValue({ receiverId: matchingUser.userId });
                    }
                }
            });
            if (event == 3 || event == 4) {
                this.service.getBankList().subscribe((rData: any) => {
                    if (rData.status == 'Success') {
                        this.bankList = rData.data;
                    }
                });
            }
            this.paymentForm.patchValue({
                paymentAmount:null,
            });
            this.toggleConditionalFields(selectedMethod);
        }
    }

    onChangeReceiver(event: any) {
        this.paymentForm.patchValue({
            paymentReceivedBy: event,
            receiverId: event.userId,
        });

    }

    get paymentData(): FormArray {
        return this.paymentForm.get('paymentData') as FormArray;
    }

    addPaymentDetails(): void {
        this.isPaymentSubmitForm = true;
        if (this.paymentForm.get('paymentAmount')?.value) {
            if(this.paymentForm.get('paymentMethod')?.value==9 && parseFloat(this.paymentForm.value.paymentAmount)>parseFloat(this.selectedCustomer?.customeradvanceBalance)){
                this.paymentForm.patchValue({
               paymentAmount:'' 
            })
            this.appService.createToast('Enter a valid amount, Amount Exceds the Advance Amount', 'warning');
            return;
            }
            let totalpaying = 0.0;
            if (this.tableData.length > 0) {
                totalpaying = this.tableData.reduce((acc, control) => {
                    return acc + parseFloat(control.amount);
                }, 0);
            }
            totalpaying = totalpaying + parseFloat(this.paymentForm.get('paymentAmount')?.value);
            let soTotal = (
                (this.invoiceDetails?.salesorderTotal || 0) +
                (this.invoiceDetails?.salesorderVAT || 0) -
                (this.invoiceDetails?.salesorderDiscount || 0)
            ).toFixed(2);
            if (totalpaying > parseFloat(soTotal)) {
                this.appService.createToast('Enter a valid amount', 'warning');
                return;
            } else {
                const row = {
                    paymentMethod: this.getPaymentMethodName(this.paymentForm.get('paymentMethod')?.value),
                    receiverName: this.getReceiverName(this.paymentForm.get('receiverId')?.value),
                    bankName: this.paymentForm.get('paymentBank')?.value || null,
                    cardNumber: this.paymentForm.get('paymentCardNumber')?.value || '',
                    cardName: this.paymentForm.get('paymentCardName')?.value || '',
                    referenceNumber: this.paymentForm.get('paymentReferenceNumber')?.value || '',
                    chequeNumber: this.paymentForm.get('paymentChequeNumber')?.value || '',
                    transactionNumber: this.paymentForm.get('paymentTransactionNumber')?.value || '',
                    chequeDate: this.paymentForm.get('paymentExpiryDate')?.value || '',
                    amount: this.paymentForm.get('paymentAmount')?.value || '',
                };
                this.tableData.push(row);
                const selectedMethod = this.paymentMethodsList.find((method) => method.paymentMethodId === this.paymentForm.get('paymentMethod')?.value);
                const ReceiverDetails = this.userList.find((usr) => usr.userId === this.paymentForm.get('receiverId')?.value);
                this.paymentData.push(
                    this.fb.group({
                        paymentSalesId: this.invoiceDetails,
                        paymentTransactionNumber: this.paymentForm.get('paymentTransactionNumber')?.value || '',
                        paymentCardNumber: this.paymentForm.get('paymentCardNumber')?.value || '',
                        paymentCardName: this.paymentForm.get('paymentCardName')?.value || '',
                        paymentReferenceNumber: this.paymentForm.get('paymentReferenceNumber')?.value || '',
                        paymentDate: this.paymentForm.get('paymentDate')?.value || new Date(),
                        paymentAmount: this.paymentForm.get('paymentAmount')?.value || '',
                        paymentCompany: this.invoiceDetails.salesorderCompany,
                        paymentType: selectedMethod,
                        paymentNote: this.paymentForm.get('paymentNote')?.value || '',
                        paymentBank: this.paymentForm.get('paymentBank')?.value || null,
                        paymentChequeNumber: this.paymentForm.get('paymentChequeNumber')?.value || '',
                        paymentExpiryDate: this.paymentForm.get('paymentExpiryDate')?.value || '',
                        paymentReceivedBy: ReceiverDetails,
                        discount: 0,
                    })
                );
                this.paymentForm.patchValue({
                    paymentMethod: '',
                    paymentBank: null,
                    paymentChequeNumber: '',
                    paymentCardNumber: '',
                    paymentReferenceNumber: '',
                    paymentCardName: '',
                    paymentTransactionNumber: '',
                    paymentExpiryDate: '',
                    paymentAmount: '',
                    paymentMethodIsReferenceNumber: false,
                    paymentMethodIsCardName: false,
                    paymentMethodIsCardNumber: false,
                    paymentMethodIsTransactionNumber: false,
                    paymentMethodIsBankName: false,
                    paymentMethodIsChequeNumber: false,
                    paymentMethodIsExpiryDate: false,
                });
            }
        } else {
            this.appService.createToast('Please Enter the amount.', 'warning');
        }
    }

    getPaymentMethodName(paymentMethodId: number): string {
        const method = this.paymentMethodsList.find((m) => m.paymentMethodId === paymentMethodId);
        return method ? method.paymentMethodName : '';
    }

    getReceiverName(receiverId: number): string {
        const receiver = this.userList.find((u) => u.userId === receiverId);
        return receiver ? receiver.userName : '';
    }

    toggleConditionalFields(paymentMethod: any) {
        if (paymentMethod && paymentMethod.paymentMethodIsChequeNumber) {
            this.paymentForm.get('paymentChequeNumber')?.setValidators([Validators.required]);
        } else {
            this.paymentForm.get('paymentChequeNumber')?.clearValidators();
        }
        if (paymentMethod && paymentMethod.paymentMethodIsExpiryDate) {
            this.paymentForm.get('paymentExpiryDate')?.setValidators([Validators.required]);
        } else {
            this.paymentForm.get('paymentExpiryDate')?.clearValidators();
        }
        this.paymentForm.get('paymentChequeNumber')?.updateValueAndValidity();
        this.paymentForm.get('paymentExpiryDate')?.updateValueAndValidity();
        this.paymentForm.patchValue({
            paymentType: paymentMethod,
            paymentMethodIsCardName: paymentMethod.paymentMethodIsCardName,
            paymentMethodIsCardNumber: paymentMethod.paymentMethodIsCardNumber,
            paymentMethodIsBankName: paymentMethod.paymentMethodIsBankName,
            paymentMethodIsChequeNumber: paymentMethod.paymentMethodIsChequeNumber,
            paymentMethodIsExpiryDate: paymentMethod.paymentMethodIsExpiryDate,
            paymentMethodIsTransactionNumber: paymentMethod.paymentMethodIsTransactionNumber,
            paymentMethodIsReferenceNumber: paymentMethod.paymentMethodIsReferenceNumber,
        });
    }

    onDiscountChange() {
        this.paymentData.value[0].discount = this.paymentForm.get('discount')?.value;
    }

    onSubmit() {
        this.isload = true;
        this.isSubmitParams = true;
        let totalPaidAmount = 0.0;
        const totalAmount = this.paymentData.value.reduce((acc: number, control: { paymentAmount: string }) => {
            return acc + parseFloat(control.paymentAmount);
        }, 0);
        const invoiceAmount = (
            parseFloat(this.invoiceDetails?.salesorderTotal) +
            parseFloat(this.invoiceDetails?.salesorderVAT || 0) -
            parseFloat(this.invoiceDetails?.salesorderDiscount || 0)
        ).toFixed(2);
        if (this.paymentForm.get('discount')?.value && this.paymentForm.get('discount')?.value > 0) {
            totalPaidAmount = totalAmount + parseFloat(this.paymentForm.get('discount')?.value);
        } else {
            totalPaidAmount = totalAmount;
        }
        if (totalPaidAmount.toFixed(2) != invoiceAmount) {
            this.appService.createToast('Invoice amount and paying amount should be same', 'warning');
            this.isload = false;
        } else {
            // if (this.paymentForm.valid) {
            this.service.sales_receipt_creation(this.paymentData.value).subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    this.router.navigate(['/access-module/sales/sales-order-invoice-list']);
                    this.isload = false;
                    this.appService.createToast('Sales Order Receipt Created Successfully', 'success');
                } else if (rData.statusCode === 1008) {
                    this.appService.createToast('Enter Required field', 'error');
                    this.isload = false;
                }
            });
        }
        // } else {
        //   this.appService.createToast('Enter Required field', 'error');
        // }
    }

    get totalAmount(): number {
        return this.tableData.reduce((sum, row) => sum + row.amount, 0);
    }

    removePaymentRow(i: any) {
        console.log(i);
        this.tableData.splice(i, 1);
        this.paymentData.removeAt(i);
    }

    closeModal() {
        this.pmethod = '';
        this.paymentMethod = null;
        this.ReceiptPaymentMethodModal.close();
    }

    navigatetoSalesOrderInvoiceList() {
        this.router.navigate(['/access-module/sales/sales-order-invoice-list']);
    }

        checkamountWithAdvance(){
        const advanceTotal = this.tableData
  .filter(p => p.paymentMethod === 'ADVANCE')
  .reduce((sum, p) => sum + (Number(p.amount) || 0), 0)+parseFloat(this.paymentForm.value.paymentAmount);
        if(parseFloat(advanceTotal)>parseFloat(this.selectedCustomer?.customeradvanceBalance)){
            this.paymentForm.patchValue({
               paymentAmount:'' 
            })
            this.appService.createToast('Enter a valid amount, Amount Exceds the Advance Amount', 'warning');
            return;
        }
    }

  getClassInfo(cls: string | null | undefined): ClassInfo {

  if (!cls) {
    return { icon: '⚪', label: 'Unclassified', color: 'transparent' };
  }

  const value = cls.toUpperCase();

  if (value === 'DEAD') {
    return { icon: '🔴', label: 'High Risk Stock', color: '#ef4444' };
  }
  if (value === 'NEW'){
    return { icon: '🟣', label: 'New Stock',color: 'rgb(28, 116, 143)' };
    }
  const green  = ['AF','BF','CF'];
  const yellow = ['AN','BN','CN'];
  const orange = ['AS','BS','CS'];

  if (green.includes(value)) {
    return { icon: '🟢', label: 'Core Stock', color: '#22c55e' };
  }

  if (yellow.includes(value)) {
    return { icon: '🔵', label: 'Controlled Stock', color: '#eab308' };
  }

  if (orange.includes(value)) {
    return { icon: '🟡', label: 'At-Risk Stock', color: '#f97316' };
  }

  return { icon: '⚪', label: 'Unclassified', color: 'transparent' };
}
getClassTooltip(cls: string): string {
  const info = this.getClassInfo(cls);

  if (!info) return '';

  const meanings: any = {
    AF: 'Core Stock — Fast moving & profitable',
    BF: 'Core Stock — Fast moving & profitable',
    CF: 'Core Stock — Fast moving & profitable',

    AN: 'Controlled Stock — Needs monitoring',
    BN: 'Controlled Stock — Needs monitoring',
    CN: 'Controlled Stock — Needs monitoring',

    AR: 'At-Risk Stock — Slow moving / capital blocking',
    BR: 'At-Risk Stock — Slow moving / capital blocking',
    CR: 'At-Risk Stock — Slow moving / capital blocking',

    DEAD: 'Dead / Exit Stock — No movement in last year'
  };

  return meanings[cls] || info.label || cls;
}
}
