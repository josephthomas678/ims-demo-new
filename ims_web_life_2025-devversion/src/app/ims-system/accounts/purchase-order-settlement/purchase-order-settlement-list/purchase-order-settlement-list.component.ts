import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ItemMasterService } from 'src/app/service/item-master.service';
import * as CryptoJS from 'crypto-js';
import { environment } from 'src/environments/environment';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { ModalComponent } from 'angular-custom-modal';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-purchase-order-settlement-list',
    templateUrl: './purchase-order-settlement-list.component.html',
    styleUrls: ['./purchase-order-settlement-list.component.css'],
})

export class PurchaseOrderSettlementListComponent implements OnInit {
    @ViewChild('PaymentHistoryModal') PaymentHistoryModal!: ModalComponent;
    itemsLoad: boolean = true;
    maxDatestartandend: any;
    filteredColumns: any;
    defaultDate: any = '';
    companyList: any = [];
    purchaseSettlementList: any[] = [];
    paymentDetails: any[] = [];
    supplierList: any[] = [];
    purchaseSettlementrform!: FormGroup;
    purchaseSettlementCalendar: FlatpickrOptions;
    search = '';
    userRoleLevel: number = 1;
    selectedCompanyId: string = '0';
    selectedBranchId: string = '0';
    totalRows: number = 0;

    filteredpurchaseSettlementListParams = {
        companyId: '',
        supplierName: '',
        supplierId: '',
        purchasesettlementStartDate: '',
        purchasesettlementEndDate: '',
        page: 1,
        size: 10
    };

    cols: any[] = [
        { field: 'settledId', title: 'Payment #' },
        { field: 'purchasesettlementDate', title: 'Settled Date' },
        { field: 'posupplierName', title: 'Vendor' },
        { field: 'settleRangeDate', title: 'Settled Range' },
        { field: 'settleTotal', title: 'Total Amount' },
        { field: 'settleDiscount', title: 'Discount' },
        { field: 'settlePaid', title: 'Paid Amount' },
        { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
    ];

    receiptcols: any[] = [
        { field: 'paymentrecevieddate', title: 'Payment Received Date' },
        { field: 'paymentMethoed', title: 'Payment Method' },
        { field: 'cardNumber', title: 'Card No' },
        { field: 'recievedBy', title: 'Received By', cellClass: 'justify-center' },
        { field: 'amount', title: 'Amount' },
        { field: 'paymentcreatedon', title: 'Transaction Date' },
        { field: 'paymentnote', title: 'Notes' },
    ];

    constructor(
        private router: Router,
        private service: ItemMasterService,
        private postAuthservice: PostAuthService,
        public fb: FormBuilder
    ) {
        const today = new Date();
        const sevenDaysEarlier = new Date();
        sevenDaysEarlier.setDate(today.getDate());
        const formatDate = (date: Date): string => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };
        this.purchaseSettlementrform = this.fb.group({
            date3: [`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`],
        });
        this.purchaseSettlementCalendar = {
            defaultDate: this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
            dateFormat: 'Y-m-d',
            mode: 'range',
            position: 'auto left',
        };
        this.DateFilter(`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`, true);
        this.maxDatestartandend = today.toISOString().split('T')[0];
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.getDatasForPurchase(this.selectedCompanyId);
            this.filteredpurchaseSettlementListParams.companyId = this.selectedCompanyId.toString();
            this.getAllPurchaseSettlementList();
        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
            this.getDatasForPurchase(this.selectedCompanyId);
            this.filteredpurchaseSettlementListParams.companyId = this.selectedCompanyId;
            this.companyList = this.companyList.map((element: any) => {
                return {
                    companyId: element.userCompanyMasterId?.companyId.toString(),
                    companyName: element.userCompanyMasterId?.companyName
                };
            });
            this.getAllPurchaseSettlementList();
        } else {
            this.getDatasForPurchase(-1);
        }
    }

    ngOnInit(): void {
        const savedFilters = sessionStorage.getItem('purchaseFilters');
        if (savedFilters) {
            Swal.fire({
                title: 'Restore Previous Filters?',
                text: 'Do you want to apply your previous filter settings?',
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Yes',
                cancelButtonText: 'No',
            }).then((result) => {
                if (result.isConfirmed) {
                    this.filteredpurchaseSettlementListParams = JSON.parse(savedFilters);
                } else {
                    this.DateFilter(this.defaultDate, true);
                }
                this.getAllPurchaseSettlementList();
                sessionStorage.removeItem('purchaseFilters');
            });
        } else {
            this.getAllPurchaseSettlementList();
        }
    }

    capitalize(text: string) {
        return text
            .replace('_', ' ')
            .replace('-', ' ')
            .toLowerCase()
            .split(' ')
            .map((s: string) => s.charAt(0).toUpperCase() + s.substring(1))
            .join(' ');
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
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

    changeServer(data: any) {
        this.filteredpurchaseSettlementListParams.page = data.current_page;
        this.filteredpurchaseSettlementListParams.size = data.pagesize;
        this.getAllPurchaseSettlementList();
    }

    getAllCompanyList() {
        this.postAuthservice.getCompanyList().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.companyList = rData.data;
                this.filteredpurchaseSettlementListParams['companyId'] = this.companyList[0]['companyId'];
                this.getAllPurchaseSettlementList();
            }
        });
    }

    getDatasForPurchase(companyId: any) {
        this.postAuthservice.getDatasForPurchase({ company_id: companyId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.supplierList = rData.data.splrDetails;
            }
        });
    }

    onSupplierChange($event: any) {
        console.log($event)
        this.filteredpurchaseSettlementListParams.supplierId = $event;
    }

    printreceipt(value: any): void {
        value.isPrint = true;
        const printSettings = {
            orderId: value.purchasesettlementId,
            printType: 0,
        };
        this.postAuthservice.poSettlementReceiptPrint(printSettings).subscribe((response: any) => {
            value.isPrint = false;
            const blob = response.body || response;
            const contentDisposition = response.headers?.get('Content-Disposition') || '';
            let fileName = value.costsheetNumber
                ? `P-Settlement-POS-${value.purchasesettlementId}.pdf`
                : `P-Settlement-POS-${value.purchasesettlementId}.pdf`;
            const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
            if (fileNameMatch && fileNameMatch[1]) {
                fileName = fileNameMatch[1];
            }
            const url = window.URL.createObjectURL(blob);
            const pdfWindow = window.open(url, '_blank');
            if (pdfWindow) {
                value.isPrint = false;
                pdfWindow.onload = () => {
                    pdfWindow.print();
                };
            }
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        });
    };

    getAllPurchaseSettlementList() {
        this.itemsLoad = true;
        this.service.getpurchaseSettlementFilteredList(this.filteredpurchaseSettlementListParams).subscribe((rData: any) => {
            this.totalRows = rData.data.totalElements;
            this.purchaseSettlementList = rData.data.content.map((posettlement: any) => {
                return {
                    ...posettlement,
                    settledId: 'POS-' + posettlement.purchasesettlementId,
                    pocompanyName: posettlement.purchasesettlementCompany ? this.capitalize(posettlement.purchasesettlementCompany.companyName) : '-',
                    posupplierName: posettlement.purchasesettlementSupplier
                        ? this.toCamelCase(posettlement.purchasesettlementSupplier.supplierDisplayName)
                        : '-',
                    settleRangeDate:
                        posettlement.purchasesettlementStartDate && posettlement.purchasesettlementEndDate
                            ? `${this.formatDate(posettlement.purchasesettlementStartDate)} - ${this.formatDate(posettlement.purchasesettlementEndDate)}`
                            : '-',
                    settleTotal: posettlement.purchasesettlementDiscountAmount
                        ? (parseFloat(posettlement.purchasesettlementPaidAmount) + parseFloat(posettlement.purchasesettlementDiscountAmount)).toFixed(2)
                        : posettlement.purchasesettlementPaidAmount,
                    settleDiscount: posettlement.purchasesettlementDiscountAmount ? posettlement.purchasesettlementDiscountAmount.toFixed(2) : '0.00',
                    purchasesettlementDate: posettlement.purchasesettlementDate ? this.formatDate(posettlement.purchasesettlementDate) : '-',
                    settlePaid: posettlement.purchasesettlementPaidAmount.toFixed(2) ?? 0.0,
                };
            });
            this.itemsLoad = false;
        },
            (error) => {
                console.error('Failed to fetch settlement list', error);
                this.itemsLoad = false;
            }

        );
    }

    DateFilter(event: any, type = false) {
        const value = !type ? event.target.value : event;
        const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
        if (startDate && endDate) {
            this.filteredpurchaseSettlementListParams['purchasesettlementStartDate'] = startDate;
            this.filteredpurchaseSettlementListParams['purchasesettlementEndDate'] = endDate;
        } else if (startDate) {
            this.filteredpurchaseSettlementListParams['purchasesettlementStartDate'] = startDate;
            this.filteredpurchaseSettlementListParams['purchasesettlementEndDate'] = startDate;
        }
    }

    createPurchaseOrderSettlement() {
        this.router.navigate(['/access-module/accounts/purchase-settlement-create']);
    }

    viewPOSettlement(Id: any) {
        sessionStorage.setItem('purchaseFilters', JSON.stringify(this.filteredpurchaseSettlementListParams));
        const encryptedpurchasesettlementId = CryptoJS.AES.encrypt(String(Id.purchasesettlementId), environment.secret_key).toString();
        this.router.navigate(['/access-module/accounts/purchase-settlement-view'], { queryParams: { purchasesettlementId: encryptedpurchasesettlementId } });
    }

    togglepayments(data: any) {
        this.paymentDetails = data.purchasesettlementPayments.map((reciept: any) => {
            return {
                ...reciept,
                paymentcreatedon: this.formatDate(reciept.paymentCreatedOn),
                paymentnote: reciept.paymentNote ? reciept.paymentNote : '-',
                paymentMethoed: this.toUpperCase(reciept.paymentType.paymentMethodName),
                paymentrecevieddate: reciept.paymentDate ? this.formatDate(reciept.paymentDate) : '-',
                recievedBy: reciept.paymentReceivedBy ? this.toUpperCase(reciept.paymentReceivedBy.userName) : '-',
                bankName: reciept.paymentBankName ? this.toUpperCase(reciept.paymentBankName) : '-',
                cardNumber: reciept.paymentCardNumber ? this.toUpperCase(reciept.paymentCardNumber) : '-',
                cardName: reciept.paymentCardName ? this.toUpperCase(reciept.paymentCardName) : '-',
                chequeNumber: reciept.paymentChequeNumber ? this.toUpperCase(reciept.paymentChequeNumber) : '-',
                transactionNumber: reciept.paymentTransactionNumber ? this.toUpperCase(reciept.paymentTransactionNumber) : '-',
                referenceNumber: reciept.paymentReferenceNumber ? reciept.paymentReferenceNumber : '-',
                chequeDate: reciept.paymentExpiryDate ? this.formatDate(reciept.paymentExpiryDate) : '-',
                amount: reciept.paymentAmount.toFixed(2),
            };
        });
        this.filteredColumns = this.getFilteredColumns();
        this.PaymentHistoryModal.open();
    }

    getFilteredColumns(): any[] {
        if (!this.paymentDetails || this.paymentDetails.length === 0) {
            return this.receiptcols;
        }
        const hasChequePayment = this.paymentDetails.some((row: any) => row.paymentMethoed?.toLowerCase() === 'cheque');
        const hasCardPayment = this.paymentDetails.some((row: any) => row.paymentMethoed?.toLowerCase() === 'card');
        const hasCashPayment = this.paymentDetails.some((row: any) => row.paymentMethoed?.toLowerCase() === 'cash');
        const hasbankPayment = this.paymentDetails.some((row: any) => row.paymentMethoed?.toLowerCase().replace(/\s+/g, '') === 'banktransfer');
        let filteredColumns = [...this.receiptcols];
        if (hasCardPayment) {
            filteredColumns = filteredColumns.filter((col) => !['chequeNumber', 'chequeDate', 'bankName'].includes(col.field));
        }
        if (hasCashPayment) {
            filteredColumns = filteredColumns.filter(
                (col) => !['chequeNumber', 'cardNumber', 'transactionNumber', 'chequeDate', 'bankName'].includes(col.field)
            );
        }
        if (hasChequePayment) {
            filteredColumns = filteredColumns.filter((col) => !['cardNumber', 'transactionNumber'].includes(col.field));
        }
        if (hasbankPayment) {
            filteredColumns = filteredColumns.filter(
                (col) => !['cardNumber', 'transactionNumber', 'chequeNumber', 'transactionNumber', 'chequeDate'].includes(col.field)
            );
        }
        return filteredColumns;
    }

    closeModal() {
        this.PaymentHistoryModal.close();
    }

    exportToExcel() {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Purchase Order Settlement');
        worksheet.columns = [
            { header: 'Payment #', key: 'settledId', width: 15 },
            { header: 'Settled Date', key: 'purchasesettlementDate', width: 15 },
            { header: 'Vendor', key: 'posupplierName', width: 35 },
            { header: 'Settled Range', key: 'settleRangeDate', width: 25 },
            { header: 'Total Amount', key: 'settleTotal', width: 15 },
            { header: 'Discount', key: 'settleDiscount', width: 15 },
            { header: 'Paid Amount', key: 'settlePaid', width: 15 },
        ];
        const headerRow = worksheet.getRow(1);
        headerRow.eachCell((cell, colIndex) => {
            cell.font = { bold: true };
            if ([5, 6, 7].includes(colIndex)) {
                cell.alignment = { horizontal: 'right' };
            }
        });
        this.purchaseSettlementList.forEach((row) => {
            const newRow = worksheet.addRow({
                ...row,
            });
            [5, 6, 7].forEach((colIndex) => {
                newRow.getCell(colIndex).alignment = { horizontal: 'right' };
            });
            if (row.type) {
                newRow.getCell(3).font = { color: { argb: 'FF0000' }, bold: true };
            }
        });
        workbook.xlsx.writeBuffer().then((data) => {
            const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            saveAs(blob, 'purchase_order_settlement.xlsx');
        });
    }
}
