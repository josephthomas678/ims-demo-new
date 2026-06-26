import { Component, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { ModalComponent } from 'angular-custom-modal';
import * as saveAs from 'file-saver';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { PostAuthService } from 'src/app/service/post-auth.service';
import * as ExcelJS from 'exceljs';
import { AppService } from 'src/app/service/app.service';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-customer-statement',
  templateUrl: './customer-statement.component.html',
  styleUrls: ['./customer-statement.component.css']
})

export class CustomerStatementComponent {

  @ViewChild('salesReturnDetailsModal') salesReturnDetailsModal !: ModalComponent;
  @ViewChild('salesEachDetailsModal') salesEachDetailsModal !: ModalComponent;
  showFilter: boolean = false;
  SOSummaryList: any[] = [];
  salesTypes: any[] = [];
  filteredSOSummaryList: any[] = [];
  filteredDetailsList: any = [];
  companyList: any;
  companyId: any;
  branchList: any;
  customerName: any;
  search = '';
  SOSummaryCalendarform!: FormGroup;
  SOSummaryCalendar: FlatpickrOptions;
  detailsLoad: boolean = true;
  itemsLoad: boolean = true;
  defaultDate: any
  allTranscLoad: boolean = false;
  salesTotalamt = 0;
  salesTotalVAT = 0;
  salesTotalDiscount = 0;
  salesTotalNet = 0;
  salesTotalGp = 0;
  salesTotalpaid = 0;
  salesGpPercent = 0;
  salesItems: any[] = [];
  salesmanList: any[] = [];
  detailsLoading: boolean = true;
  invoiceDetails: any;
  vat: any;
  userRoleLevel: number = 1;
  printData: any;
  customerList: any[] = [];
  openingBalance = 0;
  isPaidDetailsChecked: boolean = false;
  isLPOChecked: boolean = false;
  companySmtpHost: string = "";
  companySmtpPort: string = "";
  templateList: any[] = [];
  isPrintLoading = false;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  userIsExport = 0;
  DetailsListcols = [
    { field: 'costsheetNumber', title: 'CS NO.' },
    { field: 'costsheetSupplierInvoiceNumber', title: 'Invoice NO.' },
    { field: 'costsheetSupplierInvoiceDate', title: 'Date' },
    { field: 'purchaseorderNumber', title: 'PO NO.' },
    { field: 'costsheetStatus', title: 'Status' },
    { field: 'purchaseorderTransactionType', title: 'Credit Type' },
    { field: 'costsheetTotal', title: 'Total', headerClass: 'justify-end' },
    { field: 'costsheetVAT', title: 'VAT', headerClass: 'justify-end' },
    { field: 'costsheetDiscount', title: 'Discount', headerClass: 'justify-end' },
    { field: 'costsheetExpenses', title: 'Expense', headerClass: 'justify-end' },
    { field: 'costsheetAction', title: 'Action', template: 'costsheetAction', headerClass: 'justify-start' },
  ];

  POSummaryStatusParams = [
    { 'POSummaryStatusID': 0, 'POSummaryStatus': 'Draft' },
    { 'POSummaryStatusID': 1, 'POSummaryStatus': 'Waiting For Admin Approval' },
    { 'POSummaryStatusID': 2, 'POSummaryStatus': 'Finalized' },
    { 'POSummaryStatusID': 3, 'POSummaryStatus': 'Rejected' },
    { 'POSummaryStatusID': 4, 'POSummaryStatus': 'Re-reviewing' },
    { 'POSummaryStatusID': 5, 'POSummaryStatus': 'Settled' },
    { 'POSummaryStatusID': 6, 'POSummaryStatus': 'Partially Settled' },
  ];

  filteredSOSummaryListParams = {
    companyId: '',
    branchId: '',
    salesorderType: 2,
    customerId: '',
    POSummaryType: 1,
    salessummaryStartDate: '',
    salessummaryEndDate: '',
    salesManId: 0,
    paidStatus: 1,
  };

  cols = [
    { field: 'salesorderInvoiceNumber', title: 'INV#' },
    { field: 'salesorderrTransactionType', title: 'SALE MODE' },
    { field: 'salesorderInvoiceDate', title: 'DATE' },
    { field: 'salesorderrcustomerDisplayName', title: 'CUSTOMER' },
    { field: 'salesorderTotal', title: 'TOTAL AMT' },
    { field: 'salesorderDiscount', title: 'TOTAL DISC' },
    { field: 'salesorderNETAmount', title: 'NET AMT' },
    { field: 'salesorderVAT', title: 'VAT AMT' },
    { field: 'salesorderTotalNet', title: 'NET+VAT AMT' },
  ];

  constructor(
    public fb: FormBuilder,
    private router: Router,
    private service: PostAuthService,
    private appService: AppService) {
    const today = new Date();
    const sevenDaysEarlier = new Date();
    sevenDaysEarlier.setDate(today.getDate());
    const formatDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`;
    this.SOSummaryCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userIsExport = Number(localStorage.getItem('userIsExport')) ||0;
    this.userRoleLevel = userRole.roleLevelFlag;
    this.SOSummaryCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.DateFilter(this.defaultDate, true);
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filteredSOSummaryListParams.companyId = this.selectedCompanyId;
      this.filteredSOSummaryListParams.branchId = this.selectedBranchId;
      this.getDatasForPurchase(this.selectedCompanyId);
      this.onCompanyChange(this.selectedCompanyId);
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.filteredSOSummaryListParams.companyId = this.selectedCompanyId;
      this.getDatasForPurchase(this.selectedCompanyId);
      this.onCompanyChange(this.selectedCompanyId);
    } else {
      this.getAllCompanyList();
      this.getDatasForPurchase(-1);
    }
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  capitalize(userName: string): string {
    return userName.charAt(0).toUpperCase() + userName.slice(1);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  ngOnInit() {
    this.getAllEmailTemplateList(this.selectedCompanyId);
  }

  getCustomerList(companyId: any) {
    this.customerList = [];
    this.service.getCustomerListByCompanyId({ companyId }).subscribe((rData) => {
      if (rData.status === "Success") {
        this.customerList = rData.data
          .filter((customer: any) => customer.customerStatusFlag === false)
          .map((customer: any) => ({
            ...customer,
            customerId: customer.customerId,
            customerName: customer.customerType === 1
              ? this.capitalize(customer.customerCompanyName)
              : this.capitalize(customer.customerContactName),
          }));
        if (this.customerList.length > 0) {
          this.filteredSOSummaryListParams.customerId = this.customerList[0].customerId;
          this.onCustomerChange(this.customerList[0].customerId);
          this.searchSOSummaryList(true);
        }
      }
    });
  }

  navigateToSalesItems(salesOrder: any, type: any) {
    this.detailsLoading = true
    this.invoiceDetails = [];
    if (type == 0) {
      this.salesEachDetailsModal.open();
      this.getTaxingSchemeBycompanyId(salesOrder.salesorderCompany.companyId);
      this.salesItems = [];
      this.service.getAllSalesDetailsById({ salesorderId: salesOrder.salesOrderId }).subscribe(async (rData: any) => {
        if (rData.status == "Success") {
          this.invoiceDetails = rData.data;
          rData.data.salesItems.forEach((item: any, index: number) => {
            if (Array.isArray(item.attributeList)) {
              const outputArray: any[] = [];
              item.attributeList.forEach((attrItem: any) => {
                const parentAttribute = attrItem.itemattributeParentId;
                const existingAttribute = outputArray.find(attr => attr.attributeId === parentAttribute.attributeId);
                if (existingAttribute) {
                  existingAttribute.attributeValueItems.push(attrItem.itemattributeValueId);
                } else {
                  const newAttribute = {
                    ...parentAttribute,
                    attributeValueItems: [attrItem.itemattributeValueId]
                  };
                  outputArray.push(newAttribute);
                }
              });
              let temp = {
                "salesitemId": item.salesitemId,
                "salesitemAveragetcost": item.salesitemAveragetcost,
                "salesitem": item.salesitemitemmaster.itemMaster.itemasterNumber,
                "salesitembrand": item.salesitemitemmaster.iteminventoryBrandId.brandName,
                "salesitemtype": null,
                "attributevalueContent": item.salesitemitemmaster.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueContent,
                "salesitemitemmaster": item.salesitemitemmaster,
                "salesitemQuantity": item.salesitemQuantity,
                "salesitemUnitcost": item.salesitemUnitcost,
                "salesitemogUnitcost": item.salesitemUnitcost,
                "salesitemVAT": item.salesitemVAT,
                "amount": ((item.salesitemUnitcost * item.salesitemQuantity) + (item.salesitemVAT * item.salesitemQuantity)).toFixed(2),
                "attributeList": [outputArray]
              }
              this.salesItems.push(temp);
            }
          });
          this.detailsLoading = false;
        } else {
          this.detailsLoading = false;
        }
      });
    } else {
      this.salesReturnDetailsModal.open();
      this.getTaxingSchemeBycompanyId(1);
      this.salesItems = [];
      this.service.getSalesOrderApprovalDetailsById({ salesReturnId: salesOrder.salesReturnId }).subscribe(async (rData: any) => {
        this.invoiceDetails = rData.data;
        if (rData.status == "Success") {
          rData.data.salesReturnItems.forEach((item: any, index: number) => {
            if (Array.isArray(item.attributeList)) {
              const outputArray: any[] = [];
              item.attributeList.forEach((attrItem: any) => {
                const parentAttribute = attrItem.itemattributeParentId;
                const existingAttribute = outputArray.find(attr => attr.attributeId === parentAttribute.attributeId);
                if (existingAttribute) {
                  existingAttribute.attributeValueItems.push(attrItem.itemattributeValueId);
                } else {
                  const newAttribute = {
                    ...parentAttribute,
                    attributeValueItems: [attrItem.itemattributeValueId]
                  };
                  outputArray.push(newAttribute);
                }
              });
              let discountAmount = "0";
              let temp = {
                "salesitemId": item.salesReturnItemId,
                "salesitemAveragetcost": item.salesReturnItemAveragetcost,
                "salesitem": item.salesReturnItemsId.itemMaster.itemasterNumber,
                "salesitembrand": item.salesReturnItemsId.iteminventoryBrandId.brandName,
                "salesitemtype": null,
                "attributevalueContent": item.salesReturnItemsId.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueContent,
                "salesitemitemmaster": item.salesReturnItemsId,
                "salesitemQuantity": item.salesItemQuantity,
                "salesitemUnitcost": item.salesItemUnitcost,
                "salesitemogUnitcost": item.salesItemUnitcost,
                "salesitemVAT": item.salesReturnItemVAT,
                // "LSPcost": LSPprice,
                // 'RSPcost': RSPprice,
                "amount": ((item.salesItemUnitcost * item.salesItemQuantity) + item.salesReturnItemVAT).toFixed(2),
                "attributeList": [outputArray]
              }
              this.salesItems.push(temp);
            }
            // this.finalsalesItems = this.salesItems.value;
          });
          this.detailsLoading = false;
        } else {
          this.detailsLoading = false;
        }
      });
    }
  }

  async exportToExcel() {
    const isPaidDetailsChecked = this.isPaidDetailsChecked;
    const isLPOChecked = this.isLPOChecked;
    this.companyId = this.selectedCompanyId;
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Accounts Statement');
    worksheet.getRow(1).height = 60;
    worksheet.getRow(2).height = 60;
    let imagePath = '/assets/images/header_org.png';
    if (this.companyId === "2") {
      imagePath = '/assets/images/nm_header_org.png';
    }
    const imageResponse = await fetch(imagePath);
    const imageBlob = await imageResponse.blob();
    const buffer = await imageBlob.arrayBuffer();
    const imageId = workbook.addImage({ buffer, extension: 'png' });
    let endCell = 'H2';
    if (isPaidDetailsChecked && !isLPOChecked) {
      endCell = 'J2';
    } else if (!isPaidDetailsChecked && isLPOChecked) {
      endCell = 'I2';
    } else if (!isPaidDetailsChecked && !isLPOChecked) {
      endCell = 'H2';
    }
    worksheet.addImage(imageId, `A1:${endCell}`);
    const allColumns = [
      { header: 'DATE', key: 'formattedSalesorderApprovedDate', width: 15 },
      { header: 'INVOICE', key: 'salesorderInvoiceNumber', width: 15 },
      ...(isLPOChecked ? [{ header: 'LPO', key: 'salesorderLPONumber', width: 20 }] : []),
      { header: 'SALE MODE', key: 'salesorderTransactionTypeFormatted', width: 15 },
      { header: 'RETURN', key: 'salesReturnInvoiceNumber', width: 15 },
      { header: 'TOTAL', key: 'total', width: 15 },
      { header: 'VAT', key: 'salesorderVAT', width: 15 },
      { header: 'GRAND TOTAL', key: 'salesorderTotalNet', width: 15 },
      ...(isPaidDetailsChecked ? [{ header: 'PAID DATE', key: 'formattedPaymentDate', width: 25 }] : []),
      ...(isPaidDetailsChecked ? [{ header: 'PAID', key: 'settledAmount', width: 20 }] : []),
      { header: 'PENDING', key: 'pendingAmount', width: 15 }
    ];
    worksheet.columns = allColumns.map(col => ({ key: col.key, width: col.width }));
    const totalColumns = allColumns.length;
    const titleRowIndex = 3;
    const titleRow = worksheet.getRow(titleRowIndex);
    titleRow.getCell(1).value = 'STATEMENT OF ACCOUNT';
    titleRow.getCell(1).font = { bold: true, size: 14 };
    titleRow.getCell(1).alignment = { horizontal: 'center' };
    worksheet.mergeCells(titleRowIndex, 1, titleRowIndex, totalColumns);
    titleRow.commit();
    const customerName = this.filteredSOSummaryList?.[0]?.salesorderrcustomerDisplayName || '';
    const startDate = this.filteredSOSummaryListParams?.['salessummaryStartDate'] || '';
    const endDate = this.filteredSOSummaryListParams?.['salessummaryEndDate'] || '';
    const formattedStartDate = startDate
      ? new Date(startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      : '';
    const formattedEndDate = endDate
      ? new Date(endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      : '';
    const infoLabelRow = worksheet.getRow(titleRowIndex + 1);
    const infoValueRow = worksheet.getRow(titleRowIndex + 2);
    infoLabelRow.getCell(1).value = 'Prepared For:';
    infoValueRow.getCell(1).value = customerName;
    infoValueRow.getCell(1).font = { bold: true };
    const labelCol = totalColumns - 2;
    const valueCol = totalColumns;
    infoLabelRow.getCell(labelCol).value = 'Period Start:';
    infoLabelRow.getCell(labelCol).font = { bold: true };
    infoLabelRow.getCell(valueCol).value = formattedStartDate;
    infoLabelRow.getCell(valueCol).alignment = { horizontal: 'right' };
    infoValueRow.getCell(labelCol).value = 'Period End:';
    infoValueRow.getCell(labelCol).font = { bold: true };
    infoValueRow.getCell(valueCol).value = formattedEndDate;
    infoValueRow.getCell(valueCol).alignment = { horizontal: 'right' };
    infoLabelRow.commit();
    infoValueRow.commit();
    const headerRowIndex = 6;
    const headerRow = worksheet.getRow(headerRowIndex);
    allColumns.forEach((col, index) => {
      const cell = headerRow.getCell(index + 1);
      const headerText = col.header as string;
      cell.value = headerText;
      cell.font = { bold: true };
      if (['TOTAL', 'VAT', 'GRAND TOTAL', 'PAID', 'PENDING'].includes(headerText.toUpperCase())) {
        cell.alignment = { horizontal: 'right' };
      }
    });
    headerRow.commit();
    let totalSum = 0, vatSum = 0, grandTotalSum = 0, paidSum = 0, pendingSum = 0;
    let currentRowIndex = headerRowIndex + 1;
    this.filteredSOSummaryList.forEach(row => {
      const formattedSalesorderApprovedDate = row.salesorderApprovedeDate
        ? new Date(row.salesorderApprovedeDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        : '';
      const formattedPaymentDate = row.paymentDate
        ? new Date(row.paymentDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        : '';
      const salesMode = row.type
        ? row.salesorderrTransactionType === 0 ? 'CASH RETURN' : 'CREDIT RETURN'
        : row.salesorderrTransactionType === 0 ? 'CASH' : 'CREDIT';
      const total = Number((row.salesorderTotal || 0) - (row.salesorderDiscount || 0));
      const vat = Number(row.salesorderVAT || 0);
      const grandTotal = Number(row.salesorderTotalNet || 0);
      const paid = Number(row.settledAmount || 0);
      const pending = grandTotal - paid;
      totalSum += total;
      vatSum += vat;
      grandTotalSum += grandTotal;
      paidSum += paid;
      pendingSum += pending;
      const rowValues = [
        formattedSalesorderApprovedDate,
        row.salesorderInvoiceNumber,
        ...(isLPOChecked ? [row.salesorderLPONumber] : []),
        salesMode,
        row.salesReturnInvoiceNumber,
        total.toFixed(2),
        vat.toFixed(2),
        grandTotal.toFixed(2),
        ...(isPaidDetailsChecked ? [formattedPaymentDate, paid.toFixed(2)] : []),
        pending.toFixed(2)
      ];
      const newRow = worksheet.getRow(currentRowIndex++);
      newRow.values = rowValues;
      rowValues.forEach((_, i) => {
        const header = allColumns[i]?.header;
        if (['TOTAL', 'VAT', 'GRAND TOTAL', 'PAID', 'PENDING'].includes(header)) {
          newRow.getCell(i + 1).alignment = { horizontal: 'right' };
        }
      });
      if (row.type === 1 && isLPOChecked) {
        const lpoIndex = allColumns.findIndex(col => col.key === 'salesorderLPONumber');
        if (lpoIndex >= 0) {
          newRow.getCell(lpoIndex + 1).font = { color: { argb: 'FF0000' }, bold: true };
        }
      }
      newRow.commit();
    });
    const totalRow = worksheet.getRow(currentRowIndex++);
    totalRow.getCell(2).value = 'TOTAL';
    const lpoOffset = isLPOChecked ? 1 : 0;
    const mergeToCol = 4 + lpoOffset;
    worksheet.mergeCells(totalRow.number, 2, totalRow.number, mergeToCol);
    totalRow.getCell(2).alignment = { horizontal: 'right' };
    totalRow.getCell(2).font = { bold: true };
    let currentCol = mergeToCol + 1;
    totalRow.getCell(currentCol++).value = totalSum.toFixed(2);
    totalRow.getCell(currentCol++).value = vatSum.toFixed(2);
    totalRow.getCell(currentCol++).value = grandTotalSum.toFixed(2);
    if (isPaidDetailsChecked) {
      totalRow.getCell(currentCol++).value = '-';
      totalRow.getCell(currentCol++).value = paidSum.toFixed(2);
    }
    totalRow.getCell(currentCol++).value = pendingSum.toFixed(2);
    const totalColumnsStart = mergeToCol + 1;
    const totalColumnsEnd = currentCol - 1;
    for (let i = totalColumnsStart; i <= totalColumnsEnd; i++) {
      const cell = totalRow.getCell(i);
      cell.alignment = { horizontal: 'right' };
      cell.font = { bold: true };
    }
    totalRow.commit();
    const summaryStartRow = totalRow.number + 2;
    const summaryStartCol = totalColumns - 1;
    const openingBalance = this.openingBalance;
    const totalOutstanding = openingBalance + ((this.salesTotalVAT + this.salesTotalNet) - this.salesTotalpaid);
    const summaryRow1 = worksheet.getRow(summaryStartRow);
    summaryRow1.getCell(summaryStartCol).value = 'Total:';
    summaryRow1.getCell(summaryStartCol).font = { bold: true };
    summaryRow1.getCell(summaryStartCol + 1).value = ((this.salesTotalVAT + this.salesTotalNet) - this.salesTotalpaid).toFixed(2);
    summaryRow1.getCell(summaryStartCol + 1).alignment = { horizontal: 'right' };
    summaryRow1.commit();
    const summaryRow2 = worksheet.getRow(summaryStartRow + 1);
    summaryRow2.getCell(summaryStartCol).value = 'Opening Balance:';
    summaryRow2.getCell(summaryStartCol).font = { bold: true };
    summaryRow2.getCell(summaryStartCol + 1).value = openingBalance.toFixed(2);
    summaryRow2.getCell(summaryStartCol + 1).alignment = { horizontal: 'right' };
    summaryRow2.commit();
    const summaryRow3 = worksheet.getRow(summaryStartRow + 2);
    summaryRow3.getCell(summaryStartCol).value = 'Total Outstanding:';
    summaryRow3.getCell(summaryStartCol).font = { bold: true };
    summaryRow3.getCell(summaryStartCol + 1).value = totalOutstanding.toFixed(2);
    summaryRow3.getCell(summaryStartCol + 1).alignment = { horizontal: 'right' };
    summaryRow3.commit();
    const data = await workbook.xlsx.writeBuffer();
    const blob = new Blob([data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    saveAs(blob, 'customer_statement.xlsx');
  }

  async exporttToExcel() {
    const isPaidDetailsChecked = this.isPaidDetailsChecked;
    const isLPOChecked = this.isLPOChecked;
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Accounts Statement');
    const imageResponse = await fetch('/assets/images/header.png');
    const imageBlob = await imageResponse.blob();
    const buffer = await imageBlob.arrayBuffer();
    const imageId = workbook.addImage({ buffer, extension: 'png' });
    worksheet.getRow(1).height = 120;
    worksheet.addImage(imageId, { tl: { col: 0, row: 0 }, ext: { width: 1330, height: 140 } });
    for (let i = 1; i <= 10; i++) {
      const cell = worksheet.getRow(1).getCell(i);
      cell.value = '';
      cell.style = {};
    }
    const allColumns = [
      { header: 'DATE', key: 'formattedSalesorderApprovedDate', width: 15 },
      { header: 'INVOICE', key: 'salesorderInvoiceNumber', width: 15 },
      ...(isLPOChecked ? [{ header: 'LPO', key: 'salesorderLPONumber', width: 20 }] : []),
      { header: 'SALE MODE', key: 'salesorderTransactionTypeFormatted', width: 15 },
      { header: 'RETURN', key: 'salesReturnInvoiceNumber', width: 15 },
      { header: 'TOTAL', key: 'total', width: 15 },
      { header: 'VAT', key: 'salesorderVAT', width: 15 },
      { header: 'GRAND TOTAL', key: 'salesorderTotalNet', width: 15 },
      ...(isPaidDetailsChecked ? [{ header: 'PAID DATE', key: 'formattedPaymentDate', width: 25 }] : []),
      ...(isPaidDetailsChecked ? [{ header: 'PAID', key: 'settledAmount', width: 20 }] : []),
      { header: 'PENDING', key: 'pendingAmount', width: 15 }
    ];
    worksheet.columns = allColumns;
    const totalColumns = allColumns.length;
    const titleRowIndex = 3;
    const titleRow = worksheet.getRow(titleRowIndex);
    titleRow.getCell(1).value = 'STATEMENT OF ACCOUNT';
    titleRow.getCell(1).font = { bold: true, size: 14 };
    titleRow.getCell(1).alignment = { horizontal: 'center' };
    worksheet.mergeCells(titleRowIndex, 1, titleRowIndex, totalColumns);
    titleRow.commit();
    const customerName = this.filteredSOSummaryList?.[0]?.salesorderrcustomerDisplayName || '';
    const startDate = this.filteredSOSummaryListParams?.['salessummaryStartDate'] || '';
    const endDate = this.filteredSOSummaryListParams?.['salessummaryEndDate'] || '';
    const formattedStartDate = startDate
      ? new Date(startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      : '';
    const formattedEndDate = endDate
      ? new Date(endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      : '';
    const infoLabelRow = worksheet.getRow(titleRowIndex + 1);
    const infoValueRow = worksheet.getRow(titleRowIndex + 2);
    infoLabelRow.getCell(1).value = 'Prepared For:';
    infoValueRow.getCell(1).value = customerName;
    infoValueRow.getCell(1).font = { bold: true };
    const labelCol = totalColumns - 2;
    const valueCol = totalColumns;
    infoLabelRow.getCell(labelCol).value = 'Period Start:';
    infoLabelRow.getCell(labelCol).font = { bold: true };
    infoLabelRow.getCell(valueCol).value = formattedStartDate;
    infoLabelRow.getCell(valueCol).alignment = { horizontal: 'right' };
    infoValueRow.getCell(labelCol).value = 'Period End:';
    infoValueRow.getCell(labelCol).font = { bold: true };
    infoValueRow.getCell(valueCol).value = formattedEndDate;
    infoValueRow.getCell(valueCol).alignment = { horizontal: 'right' };
    infoLabelRow.commit();
    infoValueRow.commit();
    const headerRowIndex = 6;
    const headerRow = worksheet.getRow(headerRowIndex);
    worksheet.columns.forEach((col, idx) => {
      const cell = headerRow.getCell(idx + 1);
      const headerText = typeof col.header === 'string' ? col.header : (Array.isArray(col.header) ? col.header.join(' ') : '');
      cell.value = headerText;
      cell.font = { bold: true };
      if (['TOTAL', 'VAT', 'GRAND TOTAL', 'PAID', 'PENDING'].includes(headerText.toUpperCase())) {
        cell.alignment = { horizontal: 'right' };
      }
    });
    headerRow.commit();
    let totalSum = 0, vatSum = 0, grandTotalSum = 0, paidSum = 0, pendingSum = 0;
    let currentRowIndex = headerRowIndex + 1;
    this.filteredSOSummaryList.forEach(row => {
      const formattedSalesorderApprovedDate = row.salesorderApprovedeDate
        ? new Date(row.salesorderApprovedeDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        : '';
      const formattedPaymentDate = row.paymentDate
        ? new Date(row.paymentDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        : '';
      const salesMode = row.type
        ? row.salesorderrTransactionType === 0 ? 'CASH RETURN' : 'CREDIT RETURN'
        : row.salesorderrTransactionType === 0 ? 'CASH' : 'CREDIT';
      const total = Number((row.salesorderTotal || 0) - (row.salesorderDiscount || 0));
      const vat = Number(row.salesorderVAT || 0);
      const grandTotal = Number(row.salesorderTotalNet || 0);
      const paid = Number(row.settledAmount || 0);
      const pending = grandTotal - paid;
      totalSum += total;
      vatSum += vat;
      grandTotalSum += grandTotal;
      paidSum += paid;
      pendingSum += pending;
      const rowValues = [
        formattedSalesorderApprovedDate,
        row.salesorderInvoiceNumber,
        ...(isLPOChecked ? [row.salesorderLPONumber] : []),
        salesMode,
        row.salesReturnInvoiceNumber,
        total.toFixed(2),
        vat.toFixed(2),
        grandTotal.toFixed(2),
        ...(isPaidDetailsChecked ? [formattedPaymentDate, paid.toFixed(2)] : []),
        pending.toFixed(2)
      ];
      const newRow = worksheet.getRow(currentRowIndex++);
      newRow.values = rowValues;
      rowValues.forEach((_, i) => {
        const header = allColumns[i]?.header;
        if (['TOTAL', 'VAT', 'GRAND TOTAL', 'PAID', 'PENDING'].includes(header)) {
          newRow.getCell(i + 1).alignment = { horizontal: 'right' };
        }
      });
      if (row.type === 1 && isLPOChecked) {
        const lpoIndex = allColumns.findIndex(col => col.key === 'salesorderLPONumber');
        if (lpoIndex >= 0) {
          newRow.getCell(lpoIndex + 1).font = { color: { argb: 'FF0000' }, bold: true };
        }
      }
      newRow.commit();
    });
    const totalRow = worksheet.getRow(currentRowIndex++);
    totalRow.getCell(2).value = 'TOTAL';
    const lpoOffset = isLPOChecked ? 1 : 0;
    const mergeToCol = 4 + lpoOffset;
    worksheet.mergeCells(totalRow.number, 2, totalRow.number, mergeToCol);
    totalRow.getCell(2).alignment = { horizontal: 'right' };
    totalRow.getCell(2).font = { bold: true };
    let currentCol = mergeToCol + 1;
    totalRow.getCell(currentCol++).value = totalSum.toFixed(2);
    totalRow.getCell(currentCol++).value = vatSum.toFixed(2);
    totalRow.getCell(currentCol++).value = grandTotalSum.toFixed(2);
    if (isPaidDetailsChecked) {
      totalRow.getCell(currentCol++).value = '-';
      totalRow.getCell(currentCol++).value = paidSum.toFixed(2);
    }
    totalRow.getCell(currentCol++).value = pendingSum.toFixed(2);
    const totalColumnsStart = mergeToCol + 1;
    const totalColumnsEnd = currentCol - 1;
    for (let i = totalColumnsStart; i <= totalColumnsEnd; i++) {
      const cell = totalRow.getCell(i);
      cell.alignment = { horizontal: 'right' };
      cell.font = { bold: true };
    }
    totalRow.commit();
    const summaryStartRow = totalRow.number + 2;
    const summaryStartCol = totalColumns - 1;
    const openingBalance = this.openingBalance;
    const totalOutstanding = openingBalance + ((this.salesTotalVAT + this.salesTotalNet) - this.salesTotalpaid);
    const summaryRow1 = worksheet.getRow(summaryStartRow);
    summaryRow1.getCell(summaryStartCol).value = 'Total:';
    summaryRow1.getCell(summaryStartCol).font = { bold: true };
    summaryRow1.getCell(summaryStartCol + 1).value = ((this.salesTotalVAT + this.salesTotalNet) - this.salesTotalpaid).toFixed(2);
    summaryRow1.getCell(summaryStartCol + 1).alignment = { horizontal: 'right' };
    summaryRow1.commit();
    const summaryRow2 = worksheet.getRow(summaryStartRow + 1);
    summaryRow2.getCell(summaryStartCol).value = 'Opening Balance:';
    summaryRow2.getCell(summaryStartCol).font = { bold: true };
    summaryRow2.getCell(summaryStartCol + 1).value = openingBalance.toFixed(2);
    summaryRow2.getCell(summaryStartCol + 1).alignment = { horizontal: 'right' };
    summaryRow2.commit();
    const summaryRow3 = worksheet.getRow(summaryStartRow + 2);
    summaryRow3.getCell(summaryStartCol).value = 'Total Outstanding:';
    summaryRow3.getCell(summaryStartCol).font = { bold: true };
    summaryRow3.getCell(summaryStartCol + 1).value = totalOutstanding.toFixed(2);
    summaryRow3.getCell(summaryStartCol + 1).alignment = { horizontal: 'right' };
    summaryRow3.commit();
    const data = await workbook.xlsx.writeBuffer();
    const blob = new Blob([data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    saveAs(blob, 'customer_statement.xlsx');
  }

  getTaxingSchemeBycompanyId($event: any) {
    this.service.get_taxing_scheme_by_company({ "companyId": $event }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.vat = rData.data.taxingRate;
      }
    });
  }

  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filteredSOSummaryListParams['salessummaryStartDate'] = startDate;
      this.filteredSOSummaryListParams['salessummaryEndDate'] = endDate;
    } else if (startDate) {
      this.filteredSOSummaryListParams['salessummaryStartDate'] = startDate;
      this.filteredSOSummaryListParams['salessummaryEndDate'] = startDate;
    }
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        this.filteredSOSummaryListParams.companyId = rData.data[0].companyId;
        this.onCompanyChange(rData.data[0].companyId);
      }
    });
  }

  onCompanyChange(companyID: any) {
    this.filteredSOSummaryListParams.branchId = '';
    this.branchList = [];
    this.filteredSOSummaryListParams.companyId = companyID;
    this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
      if (rData.status == "Success" && rData.data?.length > 0) {
        this.branchList = [
          { branchId: 0, branchName: 'All Branches' },
          ...rData.data
        ];
        // this.branchList = rData.data
        if (this.userRoleLevel === 5) {
          this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
          this.filteredSOSummaryListParams.branchId = this.selectedBranchId;
        } else {
          this.selectedBranchId = this.branchList[0].branchId;
          this.filteredSOSummaryListParams.branchId = this.selectedBranchId;
        }
      } else {
        this.appService.createToast('No Branch is created for the selected company', 'warning');
        this.filteredSOSummaryListParams.branchId = '';
        this.branchList = [];
      }
    });
    this.getCustomerList(companyID);
  }

  getDatasForPurchase(companyId: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.salesTypes = rData.data.salesTypes;
        this.salesmanList = rData.data.userList;
        this.itemsLoad = false;
        this.companyList = rData.data.orgDetail.organisationCompanys;
        this.companySmtpHost = rData.data.orgDetail?.organisationCompanys[0].companySmtpHost;
        this.companySmtpPort = rData.data.orgDetail?.organisationCompanys[0].companySmtpPort;
      }
    });
  }

  getAllsalesummaryList() {
    if (this.filteredSOSummaryListParams.customerId && this.filteredSOSummaryListParams.customerId != null) {
      this.service.getCustomerStatement(
        this.filteredSOSummaryListParams
      ).subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.salesTotalamt = 0;
          this.salesTotalVAT = 0;
          this.salesTotalDiscount = 0;
          this.salesTotalNet = 0;
          this.salesTotalGp = 0;
          this.salesTotalpaid = 0;
          this.salesGpPercent = 0;
          this.allTranscLoad = this.filteredSOSummaryListParams['salesorderType'] == 2 ? true : false;
          this.openingBalance = rData.data.openingBalance ? rData.data.openingBalance : 0;
          this.filteredSOSummaryList = this.SOSummaryList =
            rData.data.salesOrders.map((salesOrder: any) => {
              this.salesTotalamt = this.salesTotalamt + parseFloat(salesOrder.salesorderTotal);
              this.salesTotalVAT = this.salesTotalVAT + parseFloat(salesOrder.salesorderVAT);
              this.salesTotalDiscount = this.salesTotalDiscount + (salesOrder.salesorderDiscount ? parseFloat(salesOrder.salesorderDiscount) : 0);
              this.salesTotalNet = this.salesTotalNet + parseFloat(salesOrder.salesorderTotal + salesOrder.salesorderVAT) - (salesOrder.salesorderDiscount ? parseFloat(salesOrder.salesorderDiscount) : 0);
              this.salesTotalGp = this.salesTotalGp + parseFloat(salesOrder.salesMarginAmount);
              this.salesTotalpaid = this.salesTotalpaid + (salesOrder.settledAmount ? parseFloat(salesOrder.settledAmount) : 0);
              this.salesGpPercent = (parseFloat(salesOrder.salesMarginAmount) / (parseFloat(salesOrder.salesorderTotal + salesOrder.salesorderVAT) - (salesOrder.salesorderDiscount ? parseFloat(salesOrder.salesorderDiscount) : 0)))
              return {
                ...salesOrder,
                salesOrderId: salesOrder.salesorderId,
                salesorderrcustomerDisplayName: salesOrder.salesorderCustomer.customerType == 1 ? this.capitalize(salesOrder.salesorderCustomer.customerCompanyName) : this.capitalize(salesOrder.salesorderCustomer.customerContactName),
                salesorderrTransactionType: salesOrder.salesorderType,
                salesorderInvoiceDate: salesOrder.salesorderApprovedeDate,
                salesorderNumber: salesOrder.salesorderNumber ? salesOrder.salesorderNumber : '-',
                salesorderInvoiceNumber: salesOrder.salesorderInvoiceNumber ? salesOrder.salesorderInvoiceNumber : '-',
                salesorderLPONumber: salesOrder.salesorderLPONumber ? this.toUpperCase(salesOrder.salesorderLPONumber) : '-',
                salesReturnInvoiceNumber: "",
                salesorderTotal: (salesOrder.salesorderTotal).toFixed(2),
                salesorderVAT: (salesOrder.salesorderVAT).toFixed(2),
                salesorderDiscount: salesOrder.salesorderDiscount ? salesOrder.salesorderDiscount : '0.00',
                salesorderNETAmount: salesOrder.salesorderDiscount ? (parseFloat(salesOrder.salesorderTotal) - parseFloat(salesOrder.salesorderDiscount)).toFixed(2) : (salesOrder.salesorderTotal).toFixed(2),
                salesorderTotalNet: (parseFloat(salesOrder.salesorderTotal) + parseFloat(salesOrder.salesorderVAT) - (salesOrder.salesorderDiscount ? parseFloat(salesOrder.salesorderDiscount) : 0)).toFixed(2),
                salesGpPercent: (parseFloat(salesOrder.salesMarginAmount) / (parseFloat(salesOrder.salesorderTotal) - (salesOrder.salesorderDiscount ? parseFloat(salesOrder.salesorderDiscount) : 0))) * 100,
                type: false,
                createdBy:salesOrder?.salescreatedBy?.userName
              };
            });
          this.salesTotalNet = this.salesTotalamt - this.salesTotalDiscount;
          rData.data.salesReturns.map((retsales: any) => {
            let settledAmount = "";
            let payDate = "";
            // if (retsales.salesReturnSalesOrder.salesorderType == 0) {
            //   settledAmount = (-1 * (parseFloat(retsales.salesReturnTotal) + parseFloat(retsales.salesReturnVAT))).toFixed(2);
            //   payDate = retsales.salesReturnApprovedDate;
            //   this.salesTotalpaid = this.salesTotalpaid - (parseFloat(retsales.salesReturnTotal) + parseFloat(retsales.salesReturnVAT));
            // } 
            // else 
            if (retsales.salesReturnSettlementStatus == 1) {
              settledAmount = (-1 * (parseFloat(retsales.salesReturnTotal) + parseFloat(retsales.salesReturnVAT))).toFixed(2);
              payDate = retsales.salesReturnApprovedDate;
              this.salesTotalpaid = this.salesTotalpaid - (parseFloat(retsales.salesReturnTotal) + parseFloat(retsales.salesReturnVAT));
            }
            let temp = {
              salesorderApprovedeDate: retsales.salesReturnApprovedDate,
              salesOrderId: retsales.salesReturnSalesOrder.salesOrderId,
              salesReturnInvoiceNumber: retsales.salesReturnSalesOrder.salesorderInvoiceNumber ? retsales.salesReturnSalesOrder.salesorderInvoiceNumber : '-',
              salesReturnId: retsales.salesReturnId,
              salesReturnNumber: retsales.salesReturnNumber ? retsales.salesReturnNumber : '-',
              salesorderNumber: retsales.salesReturnSalesOrder.salesorderNumber ? retsales.salesReturnSalesOrder.salesorderNumber : '-',
              salesorderInvoiceDate: retsales.salesReturnSalesOrder.salesorderInvoiceNumber ? retsales.salesReturnSalesOrder.salesorderInvoiceNumber : '-',
              salesorderInvoiceNumber: retsales.salesReturnInvoiceNumber ? retsales.salesReturnInvoiceNumber : '-',
              salesorderLPONumber: retsales.salesReturnSalesOrder.salesorderLPONumber ? this.toUpperCase(retsales.salesReturnSalesOrder.salesorderLPONumber) : '-',
              salesorderrcustomerDisplayName: retsales.salesReturnSalesOrder.salesorderCustomer.customerType == 1 ? this.capitalize(retsales.salesReturnSalesOrder.salesorderCustomer.customerCompanyName) : this.capitalize(retsales.salesReturnSalesOrder.salesorderCustomer.customerContactName),
              salesorderrTransactionType: retsales.salesReturnSalesOrder.salesorderType,
              salesorderTotal: (-retsales.salesReturnTotal).toFixed(2),
              salesorderVAT: (-retsales.salesReturnVAT).toFixed(2),
              salesorderDiscount: '0.00',
              salesorderNETAmount: (-retsales.salesReturnTotal).toFixed(2),
              salesorderTotalNet: -(parseFloat(retsales.salesReturnTotal) + parseFloat(retsales.salesReturnVAT)).toFixed(2),
              salesMarginAmount: -(parseFloat(retsales.salesMarginAmount)).toFixed(2),
              salesGpPercent: -(parseFloat(retsales.salesMarginAmount) / (parseFloat(retsales.salesReturnTotal))) * 100,
              type: true,
              settledAmount: settledAmount,
              paymentDate: payDate,
              createdBy:retsales?.salescreatedBy?.userName
            }
            this.salesTotalamt = this.salesTotalamt - parseFloat(retsales.salesReturnTotal);
            this.salesTotalVAT = this.salesTotalVAT - parseFloat(retsales.salesReturnVAT);
            this.salesTotalNet = this.salesTotalNet - parseFloat(retsales.salesReturnTotal);
            this.salesTotalGp = this.salesTotalGp + parseFloat(retsales.salesMarginAmount);
            this.SOSummaryList.push(temp);
          });
          rData.data.salesTotalPaid = this.salesTotalpaid;
          rData.data.salesTotal = (this.salesTotalVAT + this.salesTotalNet).toFixed(2);
          this.printData = rData.data;
          this.itemsLoad = false;
        }
      });
    } else {
      this.appService.createToast('Please select the customer', 'warning');
    }
  }

  onCustomerChange(event: any): void {
    this.service.getCustomerDetailsById({ customerId: event }).subscribe((rData) => {
      if (rData.status === 'Success') {
        this.customerName = rData.data.customerType === 1 ? this.capitalize(rData.data.customerCompanyName) : this.capitalize(rData.data.customerContactName),
          console.log("=========>" + this.customerName)
      } else {
        this.appService.createToast('Some error occurred, cant fetch details', 'danger');
      }
    });
  }

  searchSOSummaryList(search = false) {
    if (search && this.filteredSOSummaryListParams.customerId && this.filteredSOSummaryListParams.customerId != null) {
      this.itemsLoad = true;
      this.getAllsalesummaryList()
    } else if (search) {
      this.appService.createToast('Please select the customer', 'warning');
    }
  }

  printView(): void {
    this.isPrintLoading = true;
    const requestBody = {
      ...this.printData,
      companyId: this.filteredSOSummaryListParams.companyId,
      isPaidDetailsChecked: this.isPaidDetailsChecked,
      isLPOChecked: this.isLPOChecked,
    };
    this.service.customerStatementPrint(requestBody).subscribe((response: any) => {
      this.isPrintLoading = false;
      const blob = response.body || response;
      const fileName = `Customer Statement-${this.customerName}.pdf`;
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        this.isPrintLoading = false;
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

  reset_search(reset = false) {
    this.filteredSOSummaryListParams = {
      'companyId': '',
      'branchId': '',
      'salesorderType': 1,
      'customerId': '',
      'salessummaryStartDate': '',
      'salessummaryEndDate': '',
      'POSummaryType': 1,
      'salesManId': 0,
      'paidStatus': 1
    }
    this.DateFilter(this.defaultDate);
  }

  getAllEmailTemplateList(companyId: any) {
    this.service.getAllEmailTemplate({ "emailTempSourceType": 3, "companyId": companyId }).subscribe((rData: any) => {
      if (rData.data && rData.data.length > 0) {
        this.templateList = rData.data.filter((template: any) => template.emailTempSourceType === 3);
      }
    });
  }

  navigatetoEmail() {
    if (this.templateList.length != 0) {
      if (
        !this.companySmtpHost ||
        !this.companySmtpPort
      ) {
        this.appService.createToast("Please fill all the Company's SMTP details before proceeding to mail.", 'error');
      } else {
        if (!this.filteredSOSummaryListParams.customerId) {
          console.error("Error: customerId is undefined or null.");
        }
        try {
          const encryptedCustomerId = CryptoJS.AES.encrypt(String(this.filteredSOSummaryListParams.customerId), environment.secret_key).toString();
          this.router.navigate(['/access-module/accounts/email-cust'], {
            queryParams: {
              customerId: encryptedCustomerId,
              companyId: this.filteredSOSummaryListParams.companyId,
              branchId: '',
              salesorderType: this.filteredSOSummaryListParams?.['salesorderType'],
              POSummaryType: 1,
              salessummaryStartDate: this.filteredSOSummaryListParams?.['salessummaryStartDate'],
              salessummaryEndDate: this.filteredSOSummaryListParams?.['salessummaryEndDate'],
              salesManId: 0,
              paidStatus: this.filteredSOSummaryListParams?.['paidStatus'],
              salesTotalpaid: this.printData.salesTotal
            }
          });
        } catch (error) {
          console.error("Encryption error:", error);
          this.appService.createToast("Encryption failed.", 'error');
        }
      }
    } else {
      Swal.fire({
        icon: 'warning',
        title: 'No Email Templates',
        text: 'No email templates are available for quote emails. Please define at least one before proceeding.',
        confirmButtonText: 'OK',
        padding: '2em',
        customClass: { popup: 'sweet-alert-popup' },
      });
    }
  }
}