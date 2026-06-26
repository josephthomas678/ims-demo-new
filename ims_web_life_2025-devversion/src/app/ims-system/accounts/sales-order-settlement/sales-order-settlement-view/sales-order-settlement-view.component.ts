import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import * as CryptoJS from 'crypto-js';
import { environment } from 'src/environments/environment';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { ModalComponent } from 'angular-custom-modal';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-sales-order-settlement-view',
  templateUrl: './sales-order-settlement-view.component.html',
  styleUrls: ['./sales-order-settlement-view.component.css']
})

export class SalesOrderSettlementViewComponent implements OnInit {

  @ViewChild('PaymentHistoryModal') PaymentHistoryModal !: ModalComponent;
  viewSalesSettlementParams!: FormGroup;
  salesettlementId!: number;
  sosettlementDetails: any;
  totalSales: number = 0;
  totalVAT: number = 0;
  totalAmount: number = 0;
  totalPaid: number = 0;
  totalBalance: number = 0;
  isLoading: boolean = true;
  customerName: string = '';
  salesettlementItems: any[] = [];
  selectedInvoices: any[] = [];
  tableData: any[] = [];
  pricestandardData: any;
  paymentDetails: any[] = [];
  isPrint: boolean = false;
  isReceipt: boolean = false;
  companyId: string = "0";

  receiptcols: any[] = [
    { field: 'paymentrecevieddate', title: 'Payment Received Date' },
    { field: 'paymentMethoed', title: 'Payment Method' },
    { field: 'cardNumber', title: 'Card No' },
    { field: 'recievedBy', title: 'Received By', cellClass: 'justify-center' },
    { field: 'amount', title: 'Amount' },
    { field: 'paymentcreatedon', title: 'Transaction Date' },
    { field: 'paymentnote', title: 'Notes' }
  ];

  constructor(
    public fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private service: PostAuthService
  ) {
    this.viewSalesSettlementParams = this.fb.group({
      soSettlementTotal: ['0.00'],
      soSettlementDiscount: ['0.00'],
      soSettlementNetamount: ['0.00'],
      soSettlementBalanceamount: ['0.00']
    });
  }

  ngOnInit(): void {
    setTimeout(() => {
      this.isLoading = false;
    }, 1000);
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['salesettlementId']), environment.secret_key);
      this.salesettlementId = Number(bytes.toString(CryptoJS.enc.Utf8));
    });
    this.getSettlementDetails();
    this.getDatasForPurchase(-1);
  }

  capitalize(input: string): string {
    return input.charAt(0).toUpperCase() + input.slice(1);
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  formatPrice(value: number, format: string, noCommas: boolean = false): string {
    const truncatedValue = Math.round(value * 100) / 100;
    if (noCommas) {
      return truncatedValue.toFixed(2);
    }
    switch (format) {
      case 'UAE':
        return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(truncatedValue);
      case 'IND':
        return this.formatIndianNumber(truncatedValue);
      default:
        return truncatedValue.toFixed(2);
    }
  }

  private formatIndianNumber(value: number): string {
    const parts = value.toString().split('.');
    let integerPart = parts[0];
    const decimalPart = parts[1] ? `.${parts[1]}` : '';
    const lastThree = integerPart.substring(integerPart.length - 3);
    const otherNumbers = integerPart.substring(0, integerPart.length - 3);
    const formattedNumber =
      otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree;
    return formattedNumber + decimalPart;
  }

  parseFormattedPrice(value: any, format: string): number {
    switch (format) {
      case 'UAE':
        return parseFloat(value.replace(/,/g, ''));
      case 'IND':
        return parseFloat(value.replace(/,/g, ''));
      default:
        return parseFloat(value);
    }
  }

  getStandardPriceParams(item: any): string {
    const purchaseorderStandard = item ? item : 0;
    let formatedtotal = this.formatPrice(Number(purchaseorderStandard), this.pricestandardData['priceStandardName'], false);
    return formatedtotal;
  }

  getFormattedAmount(amount: any): number {
    return Number(amount) || 0;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  getDatasForPurchase(companyId: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.pricestandardData = rData.data.pricestandardData;
      }
    });
  }

  printreceipt(): void {
    this.isReceipt = true
    const printSettings = {
      companyId: this.companyId,
      orderId: this.salesettlementId,
      printType: 1,
    };
    this.service.soSettlementReceiptPrint(printSettings).subscribe((response: any) => {
      this.isReceipt = false;
      const blob = response.body || response;
      const contentDisposition = response.headers?.get('Content-Disposition') || '';
      let fileName = this.salesettlementId
        ? `S-Settlement-SOS-${this.salesettlementId}.pdf`
        : `S-Settlement-SOS-${this.salesettlementId}.pdf`;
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
  }

  print(): void {
    this.isPrint = true
    const printSettings = {
      companyId: this.companyId,
      orderId: this.salesettlementId,
    };
    this.service.soSettlementPrint(printSettings).subscribe((response: any) => {
      this.isPrint = false;
      const blob = response.body || response;
      const contentDisposition = response.headers?.get('Content-Disposition') || '';
      let fileName = this.salesettlementId
        ? `S-Settlement-SOS-${this.salesettlementId}.pdf`
        : `S-Settlement-SOS-${this.salesettlementId}.pdf`;
      const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
      if (fileNameMatch && fileNameMatch[1]) {
        fileName = fileNameMatch[1];
      }
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        this.isPrint = false;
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
  }

  getSettlementDetails() {
    this.service.getSalesSettlementById({ salesettlementId: this.salesettlementId }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.sosettlementDetails = rData.data;
        this.companyId = rData.data?.salesettlementCompany?.companyId;
        this.salesettlementItems = rData.data.salesettlementItems;
        this.tableData = rData.data.salesettlementPayments ? rData.data.salesettlementPayments : [];
        this.customerName = rData.data.salesettlementCustomer?.customerType === 1
          ? this.capitalize(rData.data.salesettlementCustomer?.customerCompanyName)
          : this.capitalize(rData.data.salesettlementCustomer?.customerContactName),
          this.totalBalance = rData.data.salesettlementPayable - rData.data.salesettlementPaidAmount;
        const totalAmount = rData.data.salessettlementPayable || 0;
        const discountAmount = rData.data.salesettlementDiscountAmount || 0;
        const netAmount = totalAmount - discountAmount;
        const netTotal = rData.data.salesettlementDiscountAmount ? (parseFloat(rData.data.salesettlementPaidAmount) + parseFloat(rData.data.salesettlementDiscountAmount)).toFixed(2) : parseFloat(rData.data.salesettlementPaidAmount).toFixed(2);
        const balAmount = rData.data.salessettlementTotalBalanceAmount || 0;
        this.viewSalesSettlementParams.patchValue({
          soSettlementTotal: netTotal,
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

  calculateTotals() {
    this.totalSales = 0;
    this.totalVAT = 0;
    this.totalAmount = 0;
    this.totalPaid = 0;
    for (const item of this.sosettlementDetails?.salesettlementItems) {
      if (item.salesorderItemType == 0) {
        this.totalSales += item.salesettlementItemsalesorderId?.salesorderTotal || 0;
        this.totalVAT += item.salesettlementItemsalesorderId?.salesorderVAT || 0;
        this.totalAmount += (item.salesettlementItemsalesorderId?.salesorderTotal || 0) +
          (item.salesettlementItemsalesorderId?.salesorderVAT || 0);
      } else {
        this.totalSales = this.totalSales - item.salesettlementItemsalesorderReturnId?.salesReturnTotal || 0;
        this.totalVAT = this.totalVAT - item.salesettlementItemsalesorderReturnId?.salesReturnVAT || 0;
        this.totalAmount = this.totalAmount + (item.salesettlementItemPaidAmount || 0);
      }
      this.totalPaid += item.salesettlementItemPaidAmount || 0;
    }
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
    this.PaymentHistoryModal.open();
  }

  closeModal() {
    this.PaymentHistoryModal.close();
  }

  onSubmit() {
    this.router.navigate(['/access-module/accounts/sales-settlement']);
  }

  exportToExcel() {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Sales Settlement View');
    worksheet.mergeCells('A1:B1');
    worksheet.getCell('A1').value = `Customer Name: ${this.customerName}`;
    worksheet.getCell('A1').font = { bold: true };
    worksheet.getCell('A1').alignment = { horizontal: 'left' };
    const startDate = new Date(this.sosettlementDetails.salesettlementStartDate);
    const endDate = new Date(this.sosettlementDetails.salesettlementEndDate);
    const formatDate = (date: Date) => `${String(date.getDate()).padStart(2, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${date.getFullYear()}`;
    worksheet.mergeCells('A2:B2');
    worksheet.getCell('A2').value = `Date Range: ${formatDate(startDate)} - ${formatDate(endDate)}`;
    worksheet.getCell('A2').font = { bold: true };
    worksheet.getCell('A2').alignment = { horizontal: 'left' };
    const headerRows = [
      ['A3:A4', 'Invoice No'],
      ['B3:B4', 'Sales/Return'],
      ['C3:C4', 'Invoice Date'],
      ['D3:D4', 'Bill Date'],
      ['E3:E4', 'Total Amount'],
      ['F3:F4', 'Total VAT'],
      ['G3:G4', 'Net Amount'],
      ['H3:H4', 'Settled Amount'],
      // ['I3:L3', 'Cash'],
      // ['M3:P3', 'Card'],
      // ['Q3:T3', 'Cheque'],
      // ['U3:X3', 'Bank Transfer'],
      // ['Y3:AB3', 'Tap']
    ];
    headerRows.forEach(([range, title]) => {
      worksheet.mergeCells(range);
      const cell = worksheet.getCell(range.split(':')[0]);
      cell.value = title;
      cell.font = { bold: true };
      cell.alignment = { horizontal: 'center' };
    });
    // Subheaders
    // const subHeaders = ['Amount', 'Rcvd By', 'Rcvd Date', 'Notes'];
    // subHeaders.forEach((header, idx) => {
    //   for (let i = 0; i < 5; i++) {
    //     worksheet.getRow(4).getCell(9 + (i * 4) + idx).value = header;
    //   }
    // });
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
    this.salesettlementItems.forEach(row => {
      console.log("000=>>> " + JSON.stringify(this.salesettlementItems));
      const salesOrder = row.salesettlementItemsalesorderId || {};
      const salesReturnOrder = row.salesettlementItemsalesorderReturnId || {};
      const paymentDetails = row.salesettlementPayments || [];
      const netTotal = (Number(salesOrder.salesorderTotal || 0) + Number(salesOrder.salesorderVAT || 0));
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
        row.salesorderItemType === 0 ? salesOrder.salesorderInvoiceNumber || '' : salesReturnOrder.salesReturnInvoiceNumber,
        row.salesorderItemType === 3 ? 'Return Invoice' : 'Sale Invoice',
        row.salesorderItemType === 0 ? getFormattedDate(salesOrder.salesorderInvoiceDate) : getFormattedDate(salesReturnOrder.salesReturnApprovedDate),
        getFormattedDate(salesOrder.salesorderApprovedeDate),
        ...(
          row.salesorderItemType === 0
            ? [
              Number(salesOrder.salesorderTotal || 0).toFixed(2),
              Number(salesOrder.salesorderVAT || 0).toFixed(2),
              Number(netTotal || 0).toFixed(2)
            ]
            : [
              Number(-1 * (salesOrder.salesorderTotal || 0)).toFixed(2),
              Number(-1 * (salesOrder.salesorderVAT || 0)).toFixed(2),
              Number(-1 * netTotal || 0).toFixed(2)
            ]
        ),
        Number(row.salesettlementItemPaidAmount || 0).toFixed(2),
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
      saveAs(blob, 'sales_settlement_view_report.xlsx');
    });
  }
}
