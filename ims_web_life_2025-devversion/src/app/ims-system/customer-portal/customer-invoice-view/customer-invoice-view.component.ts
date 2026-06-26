import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { CustomerPortalService } from 'src/app/service/customer-portal.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';

@Component({
  selector: 'app-customer-invoice-view',
  templateUrl: './customer-invoice-view.component.html',
  styleUrls: ['./customer-invoice-view.component.css']
})
export class CustomerInvoiceViewComponent {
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
        private service: CustomerPortalService,
        public fb: FormBuilder,
        private router: Router,
        private appService: AppService,
        private preservice: PostAuthService,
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
        this.route.queryParams.subscribe((params: { [x: string]: string; }) => {
            const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['salesInvoiceId']), environment.secret_key);
            this.salesInvoiceId = bytes.toString(CryptoJS.enc.Utf8);
        });
        this.getSalesOrderDetailsById();
        const today = new Date();
        this.minDate = today.toISOString().split('T')[0];
        const maxDate = new Date();
        maxDate.setFullYear(today.getFullYear() + 1);
        this.maxDate = maxDate.toISOString().split('T')[0];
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


    getSalesOrderDetailsById() {
        this.service.getAllSalesDetailsById({ salesorderId: this.salesInvoiceId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {

                this.salesInvoiceParams.patchValue({
                    isItemNumberAllowed:rData?.data?.salesorderCustomer?.customerIspartnumberFlag,
                    isBrandAllowed:rData?.data?.salesorderCustomer?.customerIsbrandFlag,
                    isItemTypeAllowed:rData?.data?.salesorderCustomer?.customerIstypeFlag,
                });
                this.companyId = rData.data.salesorderCompany.companyId;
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
                if (rData.data.salesorderStatus == 5 || rData.data.salesorderStatus == 8) {
                    this.getReceiptDetails();
                }
            }
        });
    }

    getReceiptDetails() {
        // this.service.getReceiptDetailsBysalesOrderId({ salesorderId: this.salesInvoiceId }).subscribe((rData: any) => {
        //     if (rData.status == 'Success') {
        //         this.recieptDetails = rData.data.map((receipt: any) => {
        //             return {
        //                 ...receipt,
        //                 salesSettlement: "SOS-" + receipt.paymentSalesSettlementId?.salesettlementId,
        //                 paymentcreatedon: this.formatDate(receipt.paymentCreatedOn),
        //                 paymentnote: receipt.paymentNote ? receipt.paymentNote : '-',
        //                 paymentMethoed: this.toUpperCase(receipt.paymentType.paymentMethodName),
        //                 paymentrecevieddate: receipt.paymentDate ? this.formatDate(receipt.paymentDate) : '-',
        //                 recievedBy: receipt.paymentReceivedBy ? this.toUpperCase(receipt.paymentReceivedBy.userName) : '-',
        //                 bankName: receipt.paymentBank ? this.toUpperCase(receipt.paymentBank.bankName) : '-',
        //                 cardNumber: receipt.paymentCardNumber ? this.toUpperCase(receipt.paymentCardNumber) : '-',
        //                 cardName: receipt.paymentCardName ? this.toUpperCase(receipt.paymentCardName) : '-',
        //                 chequeNumber: receipt.paymentChequeNumber ? this.toUpperCase(receipt.paymentChequeNumber) : '-',
        //                 transactionNumber: receipt.paymentTransactionNumber ? this.toUpperCase(receipt.paymentTransactionNumber) : '-',
        //                 referenceNumber: receipt.paymentReferenceNumber ? receipt.paymentReferenceNumber : '-',
        //                 chequeDate: receipt.paymentExpiryDate ? this.formatDate(receipt.paymentExpiryDate) : '-',
        //                 amount: receipt.paymentAmount.toFixed(2),
        //             };
        //         });
        //     }
        // });
    }

    // printView(): void {
    //     this.isPrint = true;
    //     const printSettings = {
    //         companyId: this.companyId,
    //         orderId: this.salesInvoiceId,
    //         printType: 0,
    //         isitemNumberFlag: this.salesInvoiceParams.value.isItemNumberAllowed,
    //         isRemoveSpecialCharaAllowed: this.salesInvoiceParams.value.isRemoveSpecialCharaAllowed,
    //         isbrandFlag: this.salesInvoiceParams.value.isBrandAllowed,
    //         isitemTypeFlag: this.salesInvoiceParams.value.isItemTypeAllowed,
    //     };
    //     this.service.saleInvoicePrint(printSettings).subscribe((blob) => {
    //         const url = window.URL.createObjectURL(blob);
    //         const pdfWindow = window.open(url, '_blank');
    //         if (pdfWindow) {
    //             pdfWindow.onload = () => {
    //                 pdfWindow.print();
    //             };
    //             this.isPrint = false;
    //         }
    //     });
    // }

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
        this.preservice.saleInvoicePrint(printSettings).subscribe((blob) => {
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




    get totalAmount(): number {
        return this.tableData.reduce((sum, row) => sum + row.amount, 0);
    }


    navigatetoSalesOrderInvoiceList() {
        this.router.navigate(['/access-module/customer-invoices']);
    }
}
