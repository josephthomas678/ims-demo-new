import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { FormBuilder, FormGroup } from '@angular/forms';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { ModalComponent } from 'angular-custom-modal';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-sales-order-settlement-list',
  templateUrl: './sales-order-settlement-list.component.html',
  styleUrls: ['./sales-order-settlement-list.component.css']
})
export class SalesOrderSettlementListComponent implements OnInit {

  @ViewChild('PaymentHistoryModal') PaymentHistoryModal !: ModalComponent;
  itemsLoad: boolean = true;
  salesSettlementList: any[] = [];
  search = '';
  salesSettlementrform!: FormGroup;
  salesSettlementCalendar: FlatpickrOptions;
  companyList: any;
  filteredColumns: any[] = [];
  paymentDetails: any[] = [];
  maxDatestartandend: any;
  pricestandardData: any;
  defaultDate: any = '';
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  totalRows: number = 0;

  filteredSettlementListParams = {
    'companyId': '',
    'customerType': 0,
    'salesettlementStartDate': '',
    'salesettlementEndDate': '',
    'customerName': '',
    'page': 1,
    'size': 10,
    'settlementType':0
  }

  cols: any[] = [
    { field: 'settledId', title: 'Receipt #' },
    { field: 'salesettlementDate', title: 'Settled Date' },
    { field: 'socustomerName', title: 'Customer' },
    { field: 'settleDate', title: 'Settled Range' },
    { field: 'settleTotal', title: 'Total Amount', type: 'number' },
    { field: 'settleDiscount', title: 'Discount' },
    { field: 'settlePaid', title: 'Paid Amount' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  colspayment: any[] = [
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
    private router: Router,
    private service: ItemMasterService,
    private postAuthservice: PostAuthService,
    public fb: FormBuilder,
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
    this.salesSettlementrform = this.fb.group({
      date3: [`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`],
    });
    this.salesSettlementCalendar = {
      defaultDate: `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.DateFilter(`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`, true);
    this.maxDatestartandend = today.toISOString().split('T')[0];
    this.filteredSettlementListParams['customerType'] = 0;
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.filteredSettlementListParams.companyId = this.selectedCompanyId;
      this.getAllSalesSettlementList();
      this.getDatasForPurchase(this.selectedCompanyId);
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.filteredSettlementListParams.companyId = this.selectedCompanyId;
      this.getAllSalesSettlementList();
      this.getDatasForPurchase(this.selectedCompanyId);
    } else {
      this.getAllCompanyList();
      this.getAllSalesSettlementList();
      this.getDatasForPurchase(-1);
    }
  }

  ngOnInit(): void {
    const savedFilters = sessionStorage.getItem('salesFilters');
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
          this.filteredSettlementListParams = JSON.parse(savedFilters);
        } else {
          this.DateFilter(this.defaultDate, true);
        }
        this.getAllSalesSettlementList();
        sessionStorage.removeItem('salesFilters');
      });
    } else {
      this.getAllSalesSettlementList();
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

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  changeServer(data: any) {
    this.filteredSettlementListParams.page = data.current_page;
    this.filteredSettlementListParams.size = data.pagesize;
    this.getAllSalesSettlementList();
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

  exportToExcel() {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Sales Order Settlement');
    worksheet.columns = [
      { header: 'Receipt #', key: 'settledId', width: 15 },
      { header: 'Settled Date', key: 'salesettlementDate', width: 15 },
      { header: 'Customer', key: 'socustomerName', width: 30 },
      { header: 'Settled Range', key: 'settleDate', width: 25 },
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
    this.salesSettlementList.forEach(row => {
      const newRow = worksheet.addRow({
        ...row,
      });
      [5, 6, 7].forEach(colIndex => {
        newRow.getCell(colIndex).alignment = { horizontal: 'right' };
      });
      if (row.type) {
        newRow.getCell(3).font = { color: { argb: 'FF0000' }, bold: true };
      }
    });
    workbook.xlsx.writeBuffer().then((data) => {
      const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, 'sales_order_settlement.xlsx');
    });
  }

  getDatasForPurchase(companyId: any) {
    this.postAuthservice.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.pricestandardData = rData.data.pricestandardData;
      }
    });
  }

  getStandardPriceParams(item: any): string {
    const purchaseorderStandard = item ? item : 0;
    let formatedtotal = this.formatPrice(Number(purchaseorderStandard), this.pricestandardData['priceStandardName'], false);
    return formatedtotal;
  }

  printreceipt(value: any): void {
    value.isPrint = true
    const printSettings = {
      companyId: this.filteredSettlementListParams.companyId,
      orderId: value.salesettlementId,
      printType: 0,
    };
    this.postAuthservice.soSettlementReceiptPrint(printSettings).subscribe((response: any) => {
      value.isPrint = false;
      const blob = response.body || response;
      const contentDisposition = response.headers?.get('Content-Disposition') || '';
      let fileName = value.costsheetNumber
        ? `S-Settlement-SOS-${value.salesettlementId}.pdf`
        : `S-Settlement-SOS-${value.salesettlementId}.pdf`;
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
  }

  getAllCompanyList() {
    this.postAuthservice.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        this.filteredSettlementListParams['companyId'] = this.companyList[0]['companyId'];
        this.getAllSalesSettlementList();
      }
    });
  }

  getAllSalesSettlementList() {
    this.itemsLoad = true;
    this.filteredSettlementListParams.customerName = this.filteredSettlementListParams.customerName
      ? this.filteredSettlementListParams.customerName.trimStart()
      : "";
    this.service.getSalesSettlementFilteredList(this.filteredSettlementListParams).subscribe(
      (rData: any) => {
        this.totalRows = rData.data.totalElements;
        this.salesSettlementList = rData.data.content.map((sosettlement: any) => {
          return {
            ...sosettlement,
            settledId: "SOS-" + sosettlement.salesettlementId,
            socompanyName: sosettlement.salesettlementCompany
              ? this.capitalize(sosettlement.salesettlementCompany.companyName)
              : '-',
            socustomerName:
              sosettlement.salesettlementCustomer?.customerType === 1
                ? this.capitalize(sosettlement.salesettlementCustomer.customerCompanyName)
                : this.capitalize(sosettlement.salesettlementCustomer.customerContactName),
            settleDate:
              sosettlement.salesettlementStartDate && sosettlement.salesettlementEndDate
                ? `${this.formatDate(sosettlement.salesettlementStartDate)} - ${this.formatDate(
                  sosettlement.salesettlementEndDate
                )}`
                : '-',
            salesettlementDate: sosettlement.salesettlementDate
              ? this.formatDate(sosettlement.salesettlementDate)
              : '-',
            settleTotal: sosettlement.salesettlementDiscountAmount
              ? (
                parseFloat(sosettlement.salesettlementPaidAmount) +
                parseFloat(sosettlement.salesettlementDiscountAmount)
              ).toFixed(2)
              : sosettlement.salesettlementPaidAmount,
            settleDiscount: sosettlement.salesettlementDiscountAmount ?? 0.0,
            settlePaid: sosettlement.salesettlementPaidAmount ?? 0.0,
            settleBalance:
              parseFloat(sosettlement.salesettlementPayable) -
              parseFloat(sosettlement.salesettlementPaidAmount),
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
      this.filteredSettlementListParams['salesettlementStartDate'] = startDate;
      this.filteredSettlementListParams['salesettlementEndDate'] = endDate;
    } else if (startDate) {
      this.filteredSettlementListParams['salesettlementStartDate'] = startDate;
      this.filteredSettlementListParams['salesettlementEndDate'] = startDate;
    }
  }

  createSalesOrderSettlement() {
    this.router.navigate(['/access-module/accounts/sales-settlement-create']);
  }

  viewSalesOrderSettlement(Id: any) {
    sessionStorage.setItem('salesFilters', JSON.stringify(this.filteredSettlementListParams));
    const encryptedSalesSettlementId = CryptoJS.AES.encrypt(String(Id.salesettlementId), environment.secret_key).toString();
    this.router.navigate(['/access-module/accounts/sales-settlement-view'], { queryParams: { salesettlementId: encryptedSalesSettlementId } });
  }

  togglepayments(data: any) {
    this.paymentDetails = data.salesettlementPayments.map((reciept: any) => {
      return {
        ...reciept,
        paymentcreatedon: this.formatDate(reciept.paymentCreatedOn),
        paymentnote: reciept.paymentNote ? reciept.paymentNote : '-',
        paymentMethoed: this.toUpperCase(reciept.paymentType.paymentMethodName),
        paymentrecevieddate: reciept.paymentDate ? this.formatDate(reciept.paymentDate) : '-',
        recievedBy: (reciept.paymentReceivedBy) ? this.toUpperCase(reciept.paymentReceivedBy.userName) : '-',
        bankName: reciept.paymentBank ? this.toUpperCase(reciept.paymentBank?.bankName) : '-',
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
      return this.colspayment;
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
    let filteredColumns = [...this.colspayment];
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

TallyexportToExcel() {

  this.service.TallyexportToExcel(this.filteredSettlementListParams)
    .subscribe((blob: Blob) => {

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Sales_Settlement_Report.xlsx';
      a.click();

      window.URL.revokeObjectURL(url);
    });
}

  
}