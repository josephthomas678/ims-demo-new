import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ModalComponent } from 'angular-custom-modal';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-purchase-order-settlement-view',
  templateUrl: './purchase-order-settlement-view.component.html',
  styleUrls: ['./purchase-order-settlement-view.component.css']
})

export class PurchaseOrderSettlementViewComponent implements OnInit {

  viewPurchaseSettlementParams!: FormGroup;
  purchasesettlementId!: number;
  posettlementDetails: any;
  vendorName: string = '';
  totalGoods: number = 0;
  totalVAT: number = 0;
  totalAmount: number = 0;
  totalPaid: number = 0;
  totalBalance: number = 0;
  isLoading: boolean = true;
  filteredColumns: any;
  @ViewChild('PaymentHistoryModal') PaymentHistoryModal !: ModalComponent;
  tableData: any[] = [];
  paymentDetails: any[] = [];
  purchasesettlementItems: any[] = [];
  isPrint: boolean = false;
  isReceipt: boolean = false;
  companyId: string = '0';

  receiptcols: any[] = [
    { field: 'paymentcreatedon', title: 'Transaction Date' },
    { field: 'paymentMethoed', title: 'Payment Method' },
    { field: 'cardNumber', title: 'Card No' },
    { field: 'transactionNumber', title: 'Transaction No' },
    { field: 'chequeNumber', title: 'Cheque No' },
    { field: 'chequeDate', title: 'Cheque Date' },
    { field: 'bankName', title: 'Bank Name' },
    { field: 'recievedBy', title: 'Received By', cellClass: 'justify-center' },
    { field: 'amount', title: 'Amount' },
    { field: 'paymentrecevieddate', title: 'Payment Received Date' },
    { field: 'paymentnote', title: 'Notes' }
  ];

  constructor(
    public fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: PostAuthService
  ) {
    this.viewPurchaseSettlementParams = this.fb.group({
      poSettlementTotal: ['0.00'],
      poSettlementDiscount: ['0.00'],
      poSettlementNetamount: ['0.00'],
      poSettlementBalanceamount: ['0.00']
    });
  }

  ngOnInit(): void {
    setTimeout(() => {
      this.isLoading = false;
    }, 1000);
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['purchasesettlementId']), environment.secret_key);
      this.purchasesettlementId = Number(bytes.toString(CryptoJS.enc.Utf8));
    });
    this.getSettlementDetails();
  }

  getSettlementDetails() {
    this.authService.getPOSettlementDetails({ purchasesettlementId: this.purchasesettlementId }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.posettlementDetails = rData.data;
        this.companyId = rData.data.purchasesettlementCompany.companyId
        this.vendorName = rData.data.purchasesettlementSupplier?.supplierDisplayName;
        this.purchasesettlementItems = rData.data.purchasesettlementItems;
        this.tableData = rData.data.purchasesettlementPayments ? rData.data.purchasesettlementPayments : [];
        const totalAmount = rData.data.purchasesettlementPayable || 0;
        const discountAmount = rData.data.purchasesettlementDiscountAmount || 0;
        const netAmount = totalAmount - discountAmount;
        const balAmount = rData.data.purchasesettlementTotalBalanceAmount || 0;
        this.totalBalance = rData.data.purchasesettlementItems
          .filter((item: any) => item.purchasesettlementItemType === 0)
          .reduce((sum: number, item: any) => sum + (item.purchasesettlementItemBalanceAmount || 0), 0);
        this.viewPurchaseSettlementParams.patchValue({
          poSettlementTotal: totalAmount.toFixed(2),
          poSettlementDiscount: discountAmount ? discountAmount.toFixed(2) : '0.00',
          poSettlementNetamount: netAmount.toFixed(2),
          poSettlementBalanceamount: balAmount.toFixed(2),
        });
        this.calculateTotals();
      } else {
        this.isLoading = false;
      }
    });
  }

  printreceipt(): void {
    this.isReceipt = true
    const printSettings = {
      companyId: this.companyId,
      orderId: this.purchasesettlementId,
      printType: 1,
    };
    this.authService.poSettlementReceiptPrint(printSettings).subscribe((response: any) => {
      this.isReceipt = false;
      const blob = response.body || response;
      const contentDisposition = response.headers?.get('Content-Disposition') || '';
      let fileName = this.purchasesettlementId
        ? `P-Settlement-POS-${this.purchasesettlementId}.pdf`
        : `P-Settlement-POS-${this.purchasesettlementId}.pdf`;
      const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
      if (fileNameMatch && fileNameMatch[1]) {
        fileName = fileNameMatch[1];
      }
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        this.isReceipt = false;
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

  print(): void {
    this.isPrint = true
    const printSettings = {
      companyId: this.companyId,
      orderId: this.purchasesettlementId,
    };
    this.authService.poSettlementPrint(printSettings).subscribe((response: any) => {
      this.isPrint = false;
      const blob = response.body || response;
      const contentDisposition = response.headers?.get('Content-Disposition') || '';
      let fileName = this.purchasesettlementId
        ? `P-Settlement-POS-${this.purchasesettlementId}.pdf`
        : `P-Settlement-POS-${this.purchasesettlementId}.pdf`;
      const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
      if (fileNameMatch && fileNameMatch[1]) {
        fileName = fileNameMatch[1];
      }
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        this.isReceipt = false;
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

  calculateTotals() {
    this.totalGoods = 0;
    this.totalVAT = 0;
    this.totalAmount = 0;
    this.totalPaid = 0;
    for (const item of this.posettlementDetails?.purchasesettlementItems) {
      this.totalGoods += item.purchasesettlementItemcostsheetId?.costsheetTotal || 0;
      this.totalVAT += item.purchasesettlementItemcostsheetId?.costsheetVAT || 0;
      this.totalAmount += (item.purchasesettlementItemcostsheetId?.costsheetVAT || 0) +
        (item.purchasesettlementItemcostsheetId?.costsheetTotal || 0);
      this.totalPaid += item.purchasesettlementItemPaidAmount || 0;
    }
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  onPaymentHistory() {
    this.paymentDetails = this.tableData.map((reciept: any) => {
      return {
        ...reciept,
        paymentcreatedon: this.formatDate(reciept.paymentCreatedOn),
        paymentnote: reciept.paymentNote ? reciept.paymentNote : '-',
        paymentMethoed: this.toUpperCase(reciept.paymentType.paymentMethodName),
        paymentrecevieddate: reciept.paymentDate ? this.formatDate(reciept.paymentDate) : '-',
        recievedBy: (reciept.paymentReceivedBy) ? this.toUpperCase(reciept.paymentReceivedBy.userName) : '-',
        bankName: reciept.paymentBankName ? this.toUpperCase(reciept.paymentBankName) : '-',
        cardNumber: reciept.paymentCardNumber ? this.toUpperCase(reciept.paymentCardNumber) : '-',
        cardName: reciept.paymentCardName ? this.toUpperCase(reciept.paymentCardName) : '-',
        chequeNumber: reciept.paymentChequeNumber ? this.toUpperCase(reciept.paymentChequeNumber) : '-',
        transactionNumber: reciept.paymentTransactionNumber ? this.toUpperCase(reciept.paymentTransactionNumber) : '-',
        referenceNumber: reciept.paymentReferenceNumber ? reciept.paymentReferenceNumber : '-',
        chequeDate: reciept.paymentExpiryDate ? this.formatDate(reciept.paymentExpiryDate) : '-',
        amount: (reciept.paymentAmount).toFixed(2),
      };
    });
    this.filteredColumns = this.getFilteredColumns();
    this.PaymentHistoryModal.open();
  }

  getFilteredColumns(): any[] {
    if (!this.paymentDetails || this.paymentDetails.length === 0) {
      return this.receiptcols;
    }
    const hasChequePayment = this.paymentDetails.some(
      (row: any) => row.paymentMethoed?.toLowerCase() === 'cheque'
    );
    const hasCardPayment = this.paymentDetails.some(
      (row: any) => row.paymentMethoed?.toLowerCase() === 'card'
    );
    const hasCashPayment = this.paymentDetails.some(
      (row: any) => row.paymentMethoed?.toLowerCase() === 'cash'
    );
    const hasbankPayment = this.paymentDetails.some(
      (row: any) => row.paymentMethoed?.toLowerCase().replace(/\s+/g, '') === 'banktransfer'
    );
    let filteredColumns = [...this.receiptcols];
    if (hasCardPayment) {
      filteredColumns = filteredColumns.filter(
        col => !['chequeNumber', 'chequeDate', 'bankName'].includes(col.field)
      );
    }
    if (hasCashPayment) {
      filteredColumns = filteredColumns.filter(
        col => !['chequeNumber', 'cardNumber', 'transactionNumber', 'chequeDate', 'bankName'].includes(col.field)
      )
    }
    if (hasChequePayment) {
      filteredColumns = filteredColumns.filter(
        col => !['cardNumber', 'transactionNumber'].includes(col.field)
      );
    }
    if (hasbankPayment) {
      filteredColumns = filteredColumns.filter(
        col => !['cardNumber', 'transactionNumber', 'chequeNumber', 'transactionNumber', 'chequeDate'].includes(col.field)

      );
    }
    return filteredColumns;
  }

  closeModal() {
    this.PaymentHistoryModal.close();
  }

  onSubmit() {
    this.router.navigate(['/access-module/accounts/purchase-settlement']);
  }

  exportToExcel() {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Purchase Settlement View');
    worksheet.mergeCells('A1:B1');
    worksheet.getCell('A1').value = `Vendor Name: ${this.vendorName}`;
    worksheet.getCell('A1').font = { bold: true };
    worksheet.getCell('A1').alignment = { horizontal: 'left' };
    const startDate = new Date(this.posettlementDetails.purchasesettlementStartDate);
    const endDate = new Date(this.posettlementDetails.purchasesettlementEndDate);
    const formatDate = (date: Date) => `${String(date.getDate()).padStart(2, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${date.getFullYear()}`;
    worksheet.mergeCells('A2:B2');
    worksheet.getCell('A2').value = `Date Range: ${formatDate(startDate)} - ${formatDate(endDate)}`;
    worksheet.getCell('A2').font = { bold: true };
    worksheet.getCell('A2').alignment = { horizontal: 'left' };
    const headerRows = [
      ['A3:A4', 'Invoice No'],
      ['B3:B4', 'Vendor Invoice No'],
      ['C3:C4', 'Invoice Type'],
      ['D3:D4', 'Bill Date'],
      ['E3:E4', 'Ref. Doc'],
      ['F3:F4', 'Cost Sheet Amount'],
      ['G3:G4', 'Settled Amount'],
      ['H3:H4', 'Balance Amount'],
    ];
    headerRows.forEach(([range, title]) => {
      worksheet.mergeCells(range);
      const cell = worksheet.getCell(range.split(':')[0]);
      cell.value = title;
      cell.font = { bold: true };
      cell.alignment = { horizontal: 'center' };
    });
    worksheet.getRow(3).font = { bold: true };
    worksheet.getRow(4).font = { bold: true };
    worksheet.getRow(3).alignment = { horizontal: 'center' };
    worksheet.getRow(4).alignment = { horizontal: 'center' };
    worksheet.columns = Array.from({ length: 28 }, () => ({ width: 25 }));
    let currentRow = 5;
    const formatDateStr = (str: string): string => {
      if (!str) return '';
      const date = new Date(str);
      return `${String(date.getDate()).padStart(2, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${date.getFullYear()}`;
    };
    const getFormattedDate = (d: string) => (d ? formatDate(new Date(d)) : '');
    this.purchasesettlementItems.forEach(row => {
      const purchaseOrder = row.purchasesettlementItemcostsheetId || {};

      const paymentDetails = row.salesettlementPayments || [];
      const netTotal = (Number(purchaseOrder.costsheetTotal || 0) + Number(purchaseOrder.costsheetVAT || 0));
      const formatPaymentDetails = (methodId: number): string[] => {
        const filtered = paymentDetails.filter((p: any) => p.paymentType?.paymentId === methodId);
        return ['Amount', 'Rcvd By', 'Rcvd Date', 'Notes'].map((_, idx) =>
          filtered.map((p: any) => {
            const parts = [
              p.paymentAmount?.toFixed(2) || '',
              p.paymentReceivedBy?.userName || '',
              formatDateStr(p.paymentDate),
              p.paymentNote || ''
            ];
            return parts[idx];
          }).join('\n---------------------------------\n')
        );
      };
      const getTapPayments = (): string[] => {
        const others = paymentDetails.filter((p: any) => ![1, 2, 3, 4].includes(p.paymentType?.paymentId));
        const fields = ['Amount', 'Rcvd By', 'Rcvd Date', 'Notes'].map((_, idx) =>
          others.map((p: any) => {
            const parts = [
              p.paymentAmount?.toFixed(2) || '',
              p.paymentReceivedBy?.userName || '',
              formatDateStr(p.paymentDate),
              p.paymentNote || ''
            ];
            return parts[idx];
          }).join('\n')
        );
        return fields;
      };
      const rowData = [
        row.purchasesettlementItemType === 0 ? purchaseOrder.costsheetInvoiceNumber || '' : row.referenceDoc || '',
        row.purchasesettlementItemType === 0 ? purchaseOrder.costsheetSupplierInvoiceNumber || '' : purchaseOrder.costsheetSupplierInvoiceNumber || '',
        row.purchasesettlementItemType === 0 ? 'Vendor Invoice' : 'Return Invoice',
        getFormattedDate(purchaseOrder.costsheetSupplierInvoiceDate),
        row.purchasesettlementItemType === 0
          ? row.purchasesettlementItemcostsheetId?.costsheetPurchaseOrder.purchaseorderNumber || ''
          : row.purchasesettlementItemcostsheetId?.costsheetInvoiceNumber || '',
        ...(row.purchasesettlementItemType === 0
          ? [
            Number(netTotal || 0).toFixed(2)
          ]
          : [
            Number(-1 * netTotal || 0).toFixed(2)
          ]),
        Number(row.purchasesettlementItemPaidAmount || 0).toFixed(2),
        Number(row.purchasesettlementItemBalanceAmount || 0).toFixed(2),
        ...formatPaymentDetails(1), // Cash
        ...formatPaymentDetails(2), // Card
        ...formatPaymentDetails(3), // Cheque
        ...formatPaymentDetails(4), // Bank
        ...getTapPayments()
      ];
      const addedRow = worksheet.addRow(rowData);
      addedRow.eachCell(cell => {
        cell.alignment = {
          horizontal: 'center',
          vertical: 'middle',
          wrapText: true
        };
      });
      currentRow++;
    });
    workbook.xlsx.writeBuffer().then((data) => {
      const blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      saveAs(blob, 'purchase_settlement_view_report.xlsx');
    });
  }
}
