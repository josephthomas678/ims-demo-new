import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-sales-summary',
    templateUrl: './sales-summary.component.html',
    styleUrls: ['./sales-summary.component.css'],
})

export class SalesSummaryComponent {

    @ViewChild('salesReturnDetailsModal') salesReturnDetailsModal!: ModalComponent;
    @ViewChild('salesEachDetailsModal') salesEachDetailsModal!: ModalComponent;
    SOSummaryList: any[] = [];
    salesTypes: any[] = [];
    customerList: any = [];
    filteredSOSummaryList: any[] = [];
    companyList: any;
    branchList: any;
    defaultDate: any;
    invoiceDetails: any;
    vat: any;
    printData: any;
    taxDetails: any;
    search = '';
    SOSummaryCalendarform!: FormGroup;
    SOSummaryCalendar: FlatpickrOptions;
    salesTotalamt = 0;
    salesTotalVAT = 0;
    salesTotalDiscount = 0;
    salesTotalNet = 0;
    salesTotalGp = 0;
    salesGpPercent = 0;
    userRoleLevel: number = 1;
    selectedCompanyId: string = '0';
    selectedBranchId: string = '0';
    salesItems: any[] = [];
    salesmanList: any[] = [];
    detailsLoading: boolean = true;
    isSalesInvoiceChecked: boolean = true;
    isReturnInvoiceChecked: boolean = false;
    isAllExcelDownload: boolean = false;
    detailsLoad: boolean = true;
    itemsLoad: boolean = false;
    allTranscLoad: boolean = false;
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
        { POSummaryStatusID: 0, POSummaryStatus: 'Draft' },
        { POSummaryStatusID: 1, POSummaryStatus: 'Waiting For Admin Approval' },
        { POSummaryStatusID: 2, POSummaryStatus: 'Finalized' },
        { POSummaryStatusID: 3, POSummaryStatus: 'Rejected' },
        { POSummaryStatusID: 4, POSummaryStatus: 'Re-reviewing' },
        { POSummaryStatusID: 5, POSummaryStatus: 'Settled' },
        { POSummaryStatusID: 6, POSummaryStatus: 'Partially Settled' },
    ];

    filteredSOSummaryListParams = {
        companyId: '',
        customerId: null,
        branchId: '',
        salesorderType: 2,
        customerName: '',
        POSummaryType: 1,
        salessummaryStartDate: '',
        salessummaryEndDate: '',
        salesManId: '',
        salesorderRatedSales: 1,
        salesType: 1,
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
        private service: PostAuthService,
        private appService: AppService,
        private router: Router,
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
        this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`;
        this.SOSummaryCalendarform = this.fb.group({
            date3: [this.defaultDate],
        });
        this.userIsExport = Number(localStorage.getItem('userIsExport')) ||0;
        this.SOSummaryCalendar = {
            defaultDate: this.defaultDate,
            dateFormat: 'Y-m-d',
            mode: 'range',
            position: 'auto left',
        };
        this.DateFilter(this.defaultDate, true);
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.filteredSOSummaryListParams.companyId = this.selectedCompanyId;
            this.filteredSOSummaryListParams.branchId = this.selectedBranchId;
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
            this.filteredSOSummaryListParams.companyId = this.selectedCompanyId.toString();
            this.filteredSOSummaryListParams.branchId = '0';
            this.onCompanyChange(this.selectedCompanyId);
        }
    }

    hasPermission(featureId: number, action: string): boolean {
        if (this.userRoleLevel === 1) {
            return true;
        }
        const userPermissions = JSON.parse(localStorage.getItem('userPermissions') || '{}');
        if (!userPermissions[featureId]) return false;
        return userPermissions[featureId][action] === true;
    }

    ngOnInit() {
        const userRoleRaw = localStorage.getItem('userRole') || '';
        let userRole: any = {};
        try {
            userRole = JSON.parse(atob(atob(userRoleRaw)));
            this.userRoleLevel = userRole.roleLevelFlag;
        } catch (e) {
            this.userRoleLevel = 0;
        }
        this.getDatasForPurchase();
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

    navigateToSalesItems(salesOrder: any, type: any) {
        this.detailsLoading = true;
        this.invoiceDetails = [];
        if (type == 0) {
            this.salesEachDetailsModal.open();
            this.getTaxingSchemeBycompanyId(salesOrder.salesorderCompany.companyId);
            this.salesItems = [];
            this.service.getAllSalesDetailsById({ salesorderId: salesOrder.salesOrderId }).subscribe(async (rData: any) => {
                if (rData.status == 'Success') {
                    this.invoiceDetails = rData.data;
                    rData.data.salesItems.forEach((item: any, index: number) => {
                        if (Array.isArray(item.attributeList)) {
                            const outputArray: any[] = [];
                            item.attributeList.forEach((attrItem: any) => {
                                const parentAttribute = attrItem.itemattributeParentId;
                                const existingAttribute = outputArray.find((attr) => attr.attributeId === parentAttribute.attributeId);
                                if (existingAttribute) {
                                    existingAttribute.attributeValueItems.push(attrItem.itemattributeValueId);
                                } else {
                                    const newAttribute = {
                                        ...parentAttribute,
                                        attributeValueItems: [attrItem.itemattributeValueId],
                                    };
                                    outputArray.push(newAttribute);
                                }
                            });
                            let temp = {
                                salesitemId: item.salesitemId,
                                salesitemAveragetcost: item.salesitemAveragetcost,
                                salesitem: item.salesitemitemmaster.itemMaster.itemasterNumber,
                                salesitembrand: item.salesitemitemmaster.iteminventoryBrandId.brandName,
                                salesitemtype: null,
                                attributevalueContent: item.salesitemitemmaster.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueContent,
                                salesitemitemmaster: item.salesitemitemmaster,
                                salesitemQuantity: item.salesitemQuantity,
                                salesitemUnitcost: item.salesitemUnitcost,
                                salesitemogUnitcost: item.salesitemUnitcost,
                                salesitemVAT: item.salesitemVAT,
                                amount: (item.salesitemUnitcost * item.salesitemQuantity + item.salesitemVAT * item.salesitemQuantity).toFixed(2),
                                attributeList: [outputArray],
                                salesItemName: this.toUpperCase(item.salesitemitemmaster.itemMaster.itemasterName),
                            };
                            this.salesItems.push(temp);
                        }
                    });
                    this.detailsLoading = false;
                } else {
                    this.detailsLoading = false;
                }
            });
        } else {
            this.getTaxingSchemeBycompanyId(1);
            this.salesItems = [];
            this.service.getSalesOrderApprovalDetailsById({ salesReturnId: salesOrder.salesReturnId }).subscribe(async (rData: any) => {
                this.invoiceDetails = rData.data;
                if (rData.status == 'Success') {
                    rData.data.salesReturnItems.forEach((item: any, index: number) => {
                        if (Array.isArray(item.attributeList)) {
                            const outputArray: any[] = [];
                            item.attributeList.forEach((attrItem: any) => {
                                const parentAttribute = attrItem.itemattributeParentId;
                                const existingAttribute = outputArray.find((attr) => attr.attributeId === parentAttribute.attributeId);
                                if (existingAttribute) {
                                    existingAttribute.attributeValueItems.push(attrItem.itemattributeValueId);
                                } else {
                                    const newAttribute = {
                                        ...parentAttribute,
                                        attributeValueItems: [attrItem.itemattributeValueId],
                                    };
                                    outputArray.push(newAttribute);
                                }
                            });
                            let discountAmount = '0';
                            let temp = {
                                salesitemId: item.salesReturnItemId,
                                salesitemAveragetcost: item.salesReturnItemAveragetcost,
                                salesitem: item.salesReturnItemsId.itemMaster.itemasterNumber,
                                salesitembrand: item.salesReturnItemsId.iteminventoryBrandId.brandName,
                                salesitemtype: null,
                                attributevalueContent: item.salesReturnItemsId.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueContent,
                                salesitemitemmaster: item.salesReturnItemsId,
                                salesitemQuantity: item.salesItemQuantity,
                                salesitemUnitcost: item.salesItemUnitcost,
                                salesitemogUnitcost: item.salesItemUnitcost,
                                salesitemVAT: item.salesReturnItemVAT,
                                // "LSPcost": LSPprice,
                                // 'RSPcost': RSPprice,
                                amount: (item.salesItemUnitcost * item.salesItemReturnedQuantity + item.salesReturnItemVAT).toFixed(2),
                                attributeList: [outputArray],
                                salesItemName: this.toUpperCase(item.salesReturnItemsId.itemMaster.itemasterName),
                                salesItemReturnedQuantity: item.salesItemReturnedQuantity.toFixed(2),
                                salesReturnItemQuantity: item.salesReturnItemQuantity.toFixed(2),
                            };
                            this.salesItems.push(temp);
                        }
                        // this.finalsalesItems = this.salesItems.value;
                    });
                    this.salesReturnDetailsModal.open();
                    this.detailsLoading = false;
                } else {
                    this.detailsLoading = false;
                }
            });
        }
    }

    handleFilterSalesSummary(eventParams: any) {
        this.isSalesInvoiceChecked = eventParams.isSalesInvoiceChecked;
        this.isReturnInvoiceChecked = eventParams.isReturnInvoiceChecked;
        this.exportToTally();
    }

    exportToTally() {
        const workbook = new ExcelJS.Workbook();
        const formatDate = (dateString: string) => {
            if (!dateString) return 'start';
            const date = new Date(dateString);
            return date
                .toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: '2-digit',
                })
                .toUpperCase();
        };
        const startDate = formatDate(this.filteredSOSummaryListParams.salessummaryStartDate);
        const endDate = formatDate(this.filteredSOSummaryListParams.salessummaryEndDate);
        const sheetName = `purchase_${startDate}_${endDate}`;
        const worksheet = workbook.addWorksheet(sheetName);
        worksheet.columns = [
            { header: 'CUSTOMER CODE', key: 'salesorderCustomerCode', width: 20 },
            { header: 'CUSTOMER NAME', key: 'salesorderCustomerName', width: 35 },
            { header: 'TRN', key: 'salesorderCustomerTRN', width: 25 },
            { header: 'COUNTRY', key: 'salesorderCustomerCountry', width: 20 },
            { header: 'CITY', key: 'salesorderCustomercity', width: 30 },
            { header: 'DATE', key: 'salesorderDate', width: 15 },
            { header: 'BRANCH', key: 'salesorderBranch', width: 15 },
            { header: 'INVOICE NO', key: 'salesorderInvoiceNo', width: 15 },
            { header: 'INVOICE DATE', key: 'salesorderInvoiceDate', width: 15 },
            { header: 'SALESMAN', key: 'salesorderSalesman', width: 20 },
            { header: 'DESCRIPTION', key: 'salesorderDescription', width: 20 },
            { header: 'TOTAL AMOUNT', key: 'salesorderTotal', width: 15 },
            { header: 'DISCOUNT', key: 'salesorderDiscount', width: 15 },
            { header: 'TAXABLE AMOUNT', key: 'taxableAmount', width: 15 },
            { header: 'VAT', key: 'salesorderVAT', width: 15 },
            { header: 'VAT RATE', key: 'salesorderVatRate', width: 15 },
            { header: 'CASH', key: 'cash', width: 15 },
            { header: 'CARD', key: 'card', width: 15 },
            { header: 'TAP', key: 'tap', width: 15 },
            { header: 'CREDIT', key: 'credit', width: 15 },
            { header: 'NET COLLECTED', key: 'netCollected', width: 15 },
            { header: 'VAT COLLECTED', key: 'vatCollected', width: 15 },
        ];
        const headerRow = worksheet.getRow(1);
        headerRow.eachCell((cell) => {
            cell.font = { bold: true, color: { argb: 'FFFFFF' } };
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: '4EA72E' },
            };
        });
        if (this.isSalesInvoiceChecked && this.isReturnInvoiceChecked === true) {
            const filteredData = this.filteredSOSummaryList.filter((row) => row.type === false);
            filteredData.forEach((row, index) => {
                const primaryAddress = row.salesorderCustomer?.customerAddress?.find(
                    (address: { custAddressPrimary: string }) => address.custAddressPrimary === '1'
                );
                const formattedsalesorderDate = row.salesorderCreatedOn
                    ? new Date(row.salesorderCreatedOn).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '';
                const formattedsalesorderInvoiceDate = row.salesorderInvoiceDate
                    ? new Date(row.salesorderInvoiceDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '';
                const formattedsalesorderApprovedDate = row.salesorderApprovedeDate
                    ? new Date(row.salesorderApprovedeDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '';
                const formattedsalesorderPaymentDate = row.salesPaymentsDetails?.[0]?.paymentCreatedOn
                    ? new Date(row.salesPaymentsDetails[0].paymentCreatedOn).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '';
                let salesMode = row.salesorderrTransactionType ? 'Final CREDIT' : 'Final Invoice CASH';
                const netsettlementCollected =
                    row.paymentsDetails?.reduce((sum: any, item: { salesettlementItemPaidAmount: any }) => sum + (item.salesettlementItemPaidAmount || 0), 0) ||
                    0;
                const netnormalCollected =
                    row.salesPaymentsDetails?.reduce((sum: any, item: { paymentAmount: any }) => sum + (item.paymentAmount || 0), 0) || 0;
                let netCollected = netnormalCollected + netsettlementCollected;
                let cashValue = '';
                let cardValue = '';
                let tapValue = '';
                let totalPayments = 0;
                let vatCollected = '';
                row.salesPaymentsDetails?.forEach((payment: { paymentType: { paymentMethodId: number }; paymentAmount: number }) => {
                    totalPayments += payment.paymentAmount || 0;
                    if (payment.paymentType?.paymentMethodId === 1) {
                        cashValue = ((cashValue ? parseFloat(cashValue) : 0) + payment.paymentAmount).toFixed(2);
                    } else if (payment.paymentType?.paymentMethodId === 2) {
                        cardValue = ((cardValue ? parseFloat(cardValue) : 0) + payment.paymentAmount).toFixed(2);
                    } else {
                        tapValue = ((tapValue ? parseFloat(tapValue) : 0) + payment.paymentAmount).toFixed(2);
                    }
                });
                cashValue = cashValue.toString();
                cardValue = cardValue.toString();
                tapValue = tapValue.toString();
                const salesorderVAT = Number(row.salesorderVAT) || 0;
                const salesorderTaxableAmount = Number(row.salesorderTotal) - Number(row.salesorderDiscount);
                let creditValue: number | string = '';
                if (row.salesorderrTransactionType === 0) {
                    if (netCollected === 0) {
                        creditValue = (salesorderTaxableAmount + salesorderVAT).toFixed(2);
                        netCollected = creditValue;
                    } else if (formattedsalesorderApprovedDate === formattedsalesorderPaymentDate) {
                        cashValue = '';
                        cardValue = '';
                        tapValue = '';
                        creditValue = '';
                        row.salesPaymentsDetails?.forEach((payment: { paymentType: { paymentMethodId: number }; paymentAmount: number }) => {
                            if (payment.paymentType?.paymentMethodId === 1) {
                                cashValue = ((parseFloat(cashValue) || 0) + payment.paymentAmount).toFixed(2);
                            } else if (payment.paymentType?.paymentMethodId === 2) {
                                cardValue = ((parseFloat(cardValue) || 0) + payment.paymentAmount).toFixed(2);
                            } else {
                                tapValue = ((parseFloat(tapValue) || 0) + payment.paymentAmount).toFixed(2);
                            }
                        });
                    } else {
                        cashValue = '';
                        cardValue = '';
                        tapValue = '';
                        creditValue = netCollected.toFixed(2);
                    }
                } else if (row.salesorderrTransactionType === 1) {
                    cashValue = cashValue || row.cash?.toString() || '';
                    creditValue = cashValue ? '' : (salesorderTaxableAmount + salesorderVAT).toFixed(2);
                    netCollected = cashValue ? parseFloat(cashValue) : parseFloat(creditValue);
                }
                if (row.salesorderrTransactionType === 0) {
                    vatCollected = totalPayments > 0 ? ((totalPayments / 1.05) * (this.taxDetails.taxingRate / 100)).toFixed(2) : salesorderVAT.toFixed(2);
                } else if (row.salesorderrTransactionType === 1) {
                    vatCollected = netCollected ? ((netCollected / 1.05) * (this.taxDetails.taxingRate / 100)).toFixed(2) : '';
                }
                const netfinalCollected = salesorderTaxableAmount + salesorderVAT || '';
                const branchCode = row.salesorderInvoiceNumber
                    ? row.salesorderInvoiceNumber.split("/")[0]
                    : '';
                const invoiceNumber = row.salesorderInvoiceNumber
                    ? row.salesorderInvoiceNumber.split("/")[1] || ''
                    : '';
                const newRow = worksheet.addRow({
                    salesorderCustomerCode: row.salesorderCustomer?.customerId || '',
                    salesorderCustomerName:
                        row.salesorderCustomer?.customerType === 1
                            ? row.salesorderCustomer?.customerCompanyName
                            : row.salesorderCustomer?.customerContactName || '',
                    salesorderCustomerTRN: row.salesorderCustomer?.customerTaxNumber || '0',
                    salesorderCustomerCountry: primaryAddress ? primaryAddress.custAddressCity?.cityState?.stateCountry?.countryName || '' : '',
                    salesorderCustomercity: primaryAddress ? primaryAddress.custAddressCity?.cityName || '' : '..',
                    salesorderDate: formattedsalesorderDate || '',
                    salesorderBranch: branchCode,
                    salesorderInvoiceNo: invoiceNumber,
                    salesorderInvoiceDate: formattedsalesorderInvoiceDate || '',
                    salesorderSalesman: row.salescreatedBy?.userName || '',
                    salesorderDescription: salesMode || '',
                    salesorderTotal: row.salesorderTotal ? parseFloat(row.salesorderTotal) : 0,
                    salesorderDiscount: row.salesorderDiscount ? parseFloat(row.salesorderDiscount) : 0,
                    taxableAmount: salesorderTaxableAmount || '0',
                    salesorderVAT: row.salesorderVAT ? parseFloat(row.salesorderVAT) : 0,
                    salesorderVatRate: this.taxDetails.taxingRate || '',
                    cash: cashValue,
                    card: cardValue,
                    tap: tapValue,
                    credit: creditValue,
                    netCollected: netfinalCollected || '',
                    vatCollected: vatCollected || '',
                });
                newRow.eachCell((cell, colNumber) => {
                    if (index % 2 === 0) {
                        cell.fill = {
                            type: 'pattern',
                            pattern: 'solid',
                            fgColor: { argb: 'DAF2D0' },
                        };
                    }
                    if (colNumber >= 12 && colNumber <= 22) {
                        cell.alignment = { horizontal: 'right' };
                    }
                });
            });
            const filteredReturnData = this.filteredSOSummaryList.filter((row) => row.type === true);
            filteredReturnData.forEach((row, index) => {
                const primaryAddress = row.salesorderCustomer?.customerAddress?.find(
                    (address: { custAddressPrimary: string }) => address.custAddressPrimary === '1'
                );
                const formattedsalesorderDate = row.salesorderCreatedOn
                    ? new Date(row.salesorderCreatedOn).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '';
                const formattedsalesorderInvoiceDate = row.salesorderInvoiceDate
                    ? new Date(row.salesorderInvoiceDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '';
                const formattedsalesorderApprovedDate = row.salesorderApprovedeDate
                    ? new Date(row.salesorderApprovedeDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '';
                const formattedsalesorderPaymentDate = row.salesPaymentsDetails?.[0]?.paymentCreatedOn
                    ? new Date(row.salesPaymentsDetails[0].paymentCreatedOn).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '';
                let salesMode = row.salesorderrTransactionType ? 'Final CREDIT' : 'Final Invoice CASH';
                const netsettlementCollected =
                    row.paymentsDetails?.reduce((sum: any, item: { salesettlementItemPaidAmount: any }) => sum + (item.salesettlementItemPaidAmount || 0), 0) ||
                    0;
                const netnormalCollected =
                    row.salesPaymentsDetails?.reduce((sum: any, item: { paymentAmount: any }) => sum + (item.paymentAmount || 0), 0) || 0;
                let netCollected = netnormalCollected + netsettlementCollected;
                let cashValue = '';
                let cardValue = '';
                let tapValue = '';
                let totalPayments = 0;
                let vatCollected = '';
                row.salesPaymentsDetails?.forEach((payment: { paymentType: { paymentMethodId: number }; paymentAmount: number }) => {
                    totalPayments += payment.paymentAmount || 0;
                    if (payment.paymentType?.paymentMethodId === 1) {
                        cashValue = ((cashValue ? parseFloat(cashValue) : 0) + payment.paymentAmount).toFixed(2);
                    } else if (payment.paymentType?.paymentMethodId === 2) {
                        cardValue = ((cardValue ? parseFloat(cardValue) : 0) + payment.paymentAmount).toFixed(2);
                    } else {
                        tapValue = ((tapValue ? parseFloat(tapValue) : 0) + payment.paymentAmount).toFixed(2);
                    }
                });
                cashValue = cashValue.toString();
                cardValue = cardValue.toString();
                tapValue = tapValue.toString();
                const salesorderVAT = Number(row.salesorderVAT) || 0;
                const salesorderTaxableAmount = Number(row.salesorderTotal) - Number(row.salesorderDiscount);
                let creditValue: number | string = '';
                if (row.salesorderrTransactionType === 0) {
                    if (netCollected === 0) {
                        creditValue = (salesorderTaxableAmount + salesorderVAT).toFixed(2);
                        netCollected = creditValue;
                    } else if (formattedsalesorderApprovedDate === formattedsalesorderPaymentDate) {
                        cashValue = '';
                        cardValue = '';
                        tapValue = '';
                        creditValue = '';
                        row.salesPaymentsDetails?.forEach((payment: { paymentType: { paymentMethodId: number }; paymentAmount: number }) => {
                            if (payment.paymentType?.paymentMethodId === 1) {
                                cashValue = ((parseFloat(cashValue) || 0) + payment.paymentAmount).toFixed(2);
                            } else if (payment.paymentType?.paymentMethodId === 2) {
                                cardValue = ((parseFloat(cardValue) || 0) + payment.paymentAmount).toFixed(2);
                            } else {
                                tapValue = ((parseFloat(tapValue) || 0) + payment.paymentAmount).toFixed(2);
                            }
                        });
                    } else {
                        cashValue = '';
                        cardValue = '';
                        tapValue = '';
                        creditValue = netCollected.toFixed(2);
                    }
                } else if (row.salesorderrTransactionType === 1) {
                    cashValue = cashValue || row.cash?.toString() || '';
                    creditValue = cashValue ? '' : (salesorderTaxableAmount + salesorderVAT).toFixed(2);
                    netCollected = cashValue ? parseFloat(cashValue) : parseFloat(creditValue);
                }
                if (row.salesorderrTransactionType === 0) {
                    vatCollected = totalPayments > 0 ? ((totalPayments / 1.05) * (this.taxDetails.taxingRate / 100)).toFixed(2) : salesorderVAT.toFixed(2);
                } else if (row.salesorderrTransactionType === 1) {
                    vatCollected = netCollected ? ((netCollected / 1.05) * (this.taxDetails.taxingRate / 100)).toFixed(2) : '';
                }
                const netfinalCollected = salesorderTaxableAmount + salesorderVAT || '';
                const branchCode = row.salesReturnInvoiceNumber
                    ? row.salesReturnInvoiceNumber.split("/")[0]
                    : '';
                const returnInvoiceNumber = row.salesReturnInvoiceNumber
                    ? row.salesReturnInvoiceNumber.split("/")[1] || ''
                    : '';
                const newRow = worksheet.addRow({
                    salesorderCustomerCode: row.salesorderCustomer?.customerId || '',
                    salesorderCustomerName:
                        row.salesorderCustomer?.customerType === 1
                            ? row.salesorderCustomer?.customerCompanyName
                            : row.salesorderCustomer?.customerContactName || '',
                    salesorderCustomerTRN: row.salesorderCustomer?.customerTaxNumber || '0',
                    salesorderCustomerCountry: primaryAddress ? primaryAddress.custAddressCity?.cityState?.stateCountry?.countryName || '' : '',
                    salesorderCustomercity: primaryAddress ? primaryAddress.custAddressCity?.cityName || '' : '..',
                    salesorderDate: formattedsalesorderDate || '',
                    salesorderBranch: branchCode,
                    salesorderInvoiceNo: returnInvoiceNumber || '',
                    salesorderInvoiceDate: formattedsalesorderInvoiceDate || '',
                    salesorderSalesman: row.salesCreatedBy || '',
                    salesorderDescription: salesMode || '',
                    salesorderTotal: row.salesorderTotal ? -parseFloat(row.salesorderTotal) : 0,
                    salesorderDiscount: 0,
                    taxableAmount: salesorderTaxableAmount || '0',
                    salesorderVAT: row.salesorderVAT ? -parseFloat(row.salesorderVAT) : 0,
                    salesorderVatRate: this.taxDetails.taxingRate || '',
                    cash: cashValue,
                    card: cardValue,
                    tap: tapValue,
                    credit: creditValue,
                    netCollected: netfinalCollected || '',
                    vatCollected: -vatCollected || '',
                });
                newRow.eachCell((cell, colNumber) => {
                    if (index % 2 === 0) {
                        cell.fill = {
                            type: 'pattern',
                            pattern: 'solid',
                            fgColor: { argb: 'DAF2D0' },
                        };
                    }
                    if (colNumber >= 12 && colNumber <= 22) {
                        cell.alignment = { horizontal: 'right' };
                    }
                });
            });
        } else if (this.isSalesInvoiceChecked === true && this.isReturnInvoiceChecked === false) {
            const filteredData = this.filteredSOSummaryList.filter((row) => row.type === false);
            filteredData.forEach((row, index) => {
                const primaryAddress = row.salesorderCustomer?.customerAddress?.find(
                    (address: { custAddressPrimary: string }) => address.custAddressPrimary === '1'
                );
                const formattedsalesorderDate = row.salesorderCreatedOn
                    ? new Date(row.salesorderCreatedOn).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '';
                const formattedsalesorderInvoiceDate = row.salesorderInvoiceDate
                    ? new Date(row.salesorderInvoiceDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '';
                const formattedsalesorderApprovedDate = row.salesorderApprovedeDate
                    ? new Date(row.salesorderApprovedeDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '';
                const formattedsalesorderPaymentDate = row.salesPaymentsDetails?.[0]?.paymentCreatedOn
                    ? new Date(row.salesPaymentsDetails[0].paymentCreatedOn).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '';
                let salesMode = row.salesorderrTransactionType ? 'Final CREDIT' : 'Final Invoice CASH';
                const netsettlementCollected =
                    row.paymentsDetails?.reduce((sum: any, item: { salesettlementItemPaidAmount: any }) => sum + (item.salesettlementItemPaidAmount || 0), 0) ||
                    0;
                const netnormalCollected =
                    row.salesPaymentsDetails?.reduce((sum: any, item: { paymentAmount: any }) => sum + (item.paymentAmount || 0), 0) || 0;
                let netCollected = netnormalCollected + netsettlementCollected;
                let cashValue = '';
                let cardValue = '';
                let tapValue = '';
                let totalPayments = 0;
                let vatCollected = '';
                row.salesPaymentsDetails?.forEach((payment: { paymentType: { paymentMethodId: number }; paymentAmount: number }) => {
                    totalPayments += payment.paymentAmount || 0;
                    if (payment.paymentType?.paymentMethodId === 1) {
                        cashValue = ((cashValue ? parseFloat(cashValue) : 0) + payment.paymentAmount).toFixed(2);
                    } else if (payment.paymentType?.paymentMethodId === 2) {
                        cardValue = ((cardValue ? parseFloat(cardValue) : 0) + payment.paymentAmount).toFixed(2);
                    } else {
                        tapValue = ((tapValue ? parseFloat(tapValue) : 0) + payment.paymentAmount).toFixed(2);
                    }
                });
                cashValue = cashValue.toString();
                cardValue = cardValue.toString();
                tapValue = tapValue.toString();
                const salesorderVAT = Number(row.salesorderVAT) || 0;
                const salesorderTaxableAmount = Number(row.salesorderTotal) - Number(row.salesorderDiscount);
                let creditValue: number | string = '';
                if (row.salesorderrTransactionType === 0) {
                    if (netCollected === 0) {
                        creditValue = (salesorderTaxableAmount + salesorderVAT).toFixed(2);
                        netCollected = creditValue;
                    } else if (formattedsalesorderApprovedDate === formattedsalesorderPaymentDate) {
                        cashValue = '';
                        cardValue = '';
                        tapValue = '';
                        creditValue = '';
                        row.salesPaymentsDetails?.forEach((payment: { paymentType: { paymentMethodId: number }; paymentAmount: number }) => {
                            if (payment.paymentType?.paymentMethodId === 1) {
                                cashValue = ((parseFloat(cashValue) || 0) + payment.paymentAmount).toFixed(2);
                            } else if (payment.paymentType?.paymentMethodId === 2) {
                                cardValue = ((parseFloat(cardValue) || 0) + payment.paymentAmount).toFixed(2);
                            } else {
                                tapValue = ((parseFloat(tapValue) || 0) + payment.paymentAmount).toFixed(2);
                            }
                        });
                    } else {
                        cashValue = '';
                        cardValue = '';
                        tapValue = '';
                        creditValue = netCollected.toFixed(2);
                    }
                } else if (row.salesorderrTransactionType === 1) {
                    cashValue = cashValue || row.cash?.toString() || '';
                    creditValue = cashValue ? '' : (salesorderTaxableAmount + salesorderVAT).toFixed(2);
                    netCollected = cashValue ? parseFloat(cashValue) : parseFloat(creditValue);
                }
                if (row.salesorderrTransactionType === 0) {
                    vatCollected = totalPayments > 0 ? ((totalPayments / 1.05) * (this.taxDetails.taxingRate / 100)).toFixed(2) : salesorderVAT.toFixed(2);
                } else if (row.salesorderrTransactionType === 1) {
                    vatCollected = netCollected ? ((netCollected / 1.05) * (this.taxDetails.taxingRate / 100)).toFixed(2) : '';
                }
                const netfinalCollected = salesorderTaxableAmount + salesorderVAT || '';
                const branchCode = row.salesorderInvoiceNumber
                    ? row.salesorderInvoiceNumber.split("/")[0]
                    : '';
                const invoiceNumber = row.salesorderInvoiceNumber
                    ? row.salesorderInvoiceNumber.split("/")[1] || ''
                    : '';
                const newRow = worksheet.addRow({
                    salesorderCustomerCode: row.salesorderCustomer?.customerId || '',
                    salesorderCustomerName:
                        row.salesorderCustomer?.customerType === 1
                            ? row.salesorderCustomer?.customerCompanyName
                            : row.salesorderCustomer?.customerContactName || '',
                    salesorderCustomerTRN: row.salesorderCustomer?.customerTaxNumber || '0',
                    salesorderCustomerCountry: primaryAddress ? primaryAddress.custAddressCity?.cityState?.stateCountry?.countryName || '' : '',
                    salesorderCustomercity: primaryAddress ? primaryAddress.custAddressCity?.cityName || '' : '..',
                    salesorderDate: formattedsalesorderDate || '',
                    salesorderBranch: branchCode,
                    salesorderInvoiceNo: invoiceNumber || '',
                    salesorderInvoiceDate: formattedsalesorderInvoiceDate || '',
                    salesorderSalesman: row.salescreatedBy?.userName || '',
                    salesorderDescription: salesMode || '',
                    salesorderTotal: row.salesorderTotal ? parseFloat(row.salesorderTotal) : 0,
                    salesorderDiscount: row.salesorderDiscount ? parseFloat(row.salesorderDiscount) : 0,
                    taxableAmount: salesorderTaxableAmount || '0',
                    salesorderVAT: row.salesorderVAT ? parseFloat(row.salesorderVAT) : 0,
                    salesorderVatRate: this.taxDetails.taxingRate || '',
                    cash: cashValue,
                    card: cardValue,
                    tap: tapValue,
                    credit: creditValue,
                    netCollected: netfinalCollected || '',
                    vatCollected: vatCollected || '',
                });
                newRow.eachCell((cell, colNumber) => {
                    if (index % 2 === 0) {
                        cell.fill = {
                            type: 'pattern',
                            pattern: 'solid',
                            fgColor: { argb: 'DAF2D0' },
                        };
                    }
                    if (colNumber >= 12 && colNumber <= 22) {
                        cell.alignment = { horizontal: 'right' };
                    }
                });
            });
        } else if (this.isSalesInvoiceChecked === false && this.isReturnInvoiceChecked === true) {
            const filteredReturnData = this.filteredSOSummaryList.filter((row) => row.type === true);
            filteredReturnData.forEach((row, index) => {
                const primaryAddress = row.salesorderCustomer?.customerAddress?.find(
                    (address: { custAddressPrimary: string }) => address.custAddressPrimary === '1'
                );
                const formattedsalesorderDate = row.salesorderCreatedOn
                    ? new Date(row.salesorderCreatedOn).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '';
                const formattedsalesorderInvoiceDate = row.salesorderInvoiceDate
                    ? new Date(row.salesorderInvoiceDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '';
                const formattedsalesorderApprovedDate = row.salesorderApprovedeDate
                    ? new Date(row.salesorderApprovedeDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '';
                const formattedsalesorderPaymentDate = row.salesPaymentsDetails?.[0]?.paymentCreatedOn
                    ? new Date(row.salesPaymentsDetails[0].paymentCreatedOn).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '';
                let salesMode = row.salesorderrTransactionType ? 'Final CREDIT' : 'Final Invoice CASH';
                const netsettlementCollected =
                    row.paymentsDetails?.reduce((sum: any, item: { salesettlementItemPaidAmount: any }) => sum + (item.salesettlementItemPaidAmount || 0), 0) ||
                    0;
                const netnormalCollected =
                    row.salesPaymentsDetails?.reduce((sum: any, item: { paymentAmount: any }) => sum + (item.paymentAmount || 0), 0) || 0;
                let netCollected = netnormalCollected + netsettlementCollected;
                let cashValue = '';
                let cardValue = '';
                let tapValue = '';
                let totalPayments = 0;
                let vatCollected = '';
                row.salesPaymentsDetails?.forEach((payment: { paymentType: { paymentMethodId: number }; paymentAmount: number }) => {
                    totalPayments += payment.paymentAmount || 0;
                    if (payment.paymentType?.paymentMethodId === 1) {
                        cashValue = ((cashValue ? parseFloat(cashValue) : 0) + payment.paymentAmount).toFixed(2);
                    } else if (payment.paymentType?.paymentMethodId === 2) {
                        cardValue = ((cardValue ? parseFloat(cardValue) : 0) + payment.paymentAmount).toFixed(2);
                    } else {
                        tapValue = ((tapValue ? parseFloat(tapValue) : 0) + payment.paymentAmount).toFixed(2);
                    }
                });
                cashValue = cashValue.toString();
                cardValue = cardValue.toString();
                tapValue = tapValue.toString();
                const salesorderVAT = Number(row.salesorderVAT) || 0;
                const salesorderTaxableAmount = Number(row.salesorderTotal) - Number(row.salesorderDiscount);
                let creditValue: number | string = '';
                if (row.salesorderrTransactionType === 0) {
                    if (netCollected === 0) {
                        creditValue = (salesorderTaxableAmount + salesorderVAT).toFixed(2);
                        netCollected = creditValue;
                    } else if (formattedsalesorderApprovedDate === formattedsalesorderPaymentDate) {
                        cashValue = '';
                        cardValue = '';
                        tapValue = '';
                        creditValue = '';
                        row.salesPaymentsDetails?.forEach((payment: { paymentType: { paymentMethodId: number }; paymentAmount: number }) => {
                            if (payment.paymentType?.paymentMethodId === 1) {
                                cashValue = ((parseFloat(cashValue) || 0) + payment.paymentAmount).toFixed(2);
                            } else if (payment.paymentType?.paymentMethodId === 2) {
                                cardValue = ((parseFloat(cardValue) || 0) + payment.paymentAmount).toFixed(2);
                            } else {
                                tapValue = ((parseFloat(tapValue) || 0) + payment.paymentAmount).toFixed(2);
                            }
                        });
                    } else {
                        cashValue = '';
                        cardValue = '';
                        tapValue = '';
                        creditValue = netCollected.toFixed(2);
                    }
                } else if (row.salesorderrTransactionType === 1) {
                    cashValue = cashValue || row.cash?.toString() || '';
                    creditValue = cashValue ? '' : (salesorderTaxableAmount + salesorderVAT).toFixed(2);
                    netCollected = cashValue ? parseFloat(cashValue) : parseFloat(creditValue);
                }
                if (row.salesorderrTransactionType === 0) {
                    vatCollected = totalPayments > 0 ? ((totalPayments / 1.05) * (this.taxDetails.taxingRate / 100)).toFixed(2) : salesorderVAT.toFixed(2);
                } else if (row.salesorderrTransactionType === 1) {
                    vatCollected = netCollected ? ((netCollected / 1.05) * (this.taxDetails.taxingRate / 100)).toFixed(2) : '';
                }
                const netfinalCollected = salesorderTaxableAmount + salesorderVAT || '';
                const branchCode = row.salesReturnInvoiceNumber
                    ? row.salesReturnInvoiceNumber.split("/")[0]
                    : '';
                const returnInvoiceNumber = row.salesReturnInvoiceNumber
                    ? row.salesReturnInvoiceNumber.split("/")[1] || ''
                    : '';
                const newRow = worksheet.addRow({
                    salesorderCustomerCode: row.salesorderCustomer?.customerId || '',
                    salesorderCustomerName:
                        row.salesorderCustomer?.customerType === 1
                            ? row.salesorderCustomer?.customerCompanyName
                            : row.salesorderCustomer?.customerContactName || '',
                    salesorderCustomerTRN: row.salesorderCustomer?.customerTaxNumber || '0',
                    salesorderCustomerCountry: primaryAddress ? primaryAddress.custAddressCity?.cityState?.stateCountry?.countryName || '' : '',
                    salesorderCustomercity: primaryAddress ? primaryAddress.custAddressCity?.cityName || '' : '..',
                    salesorderDate: formattedsalesorderDate || '',
                    salesorderBranch: branchCode,
                    salesorderInvoiceNo: returnInvoiceNumber || '',
                    salesorderInvoiceDate: formattedsalesorderInvoiceDate || '',
                    salesorderSalesman: row.salesCreatedBy || '',
                    salesorderDescription: salesMode || '',
                    salesorderTotal: row.salesorderTotal ? -parseFloat(row.salesorderTotal) : 0,
                    salesorderDiscount: 0,
                    taxableAmount: salesorderTaxableAmount || '0',
                    salesorderVAT: row.salesorderVAT ? -parseFloat(row.salesorderVAT) : 0,
                    salesorderVatRate: this.taxDetails.taxingRate || '',
                    cash: cashValue,
                    card: cardValue,
                    tap: tapValue,
                    credit: creditValue,
                    netCollected: netfinalCollected || '',
                    vatCollected: -vatCollected || '',
                });
                newRow.eachCell((cell, colNumber) => {
                    if (index % 2 === 0) {
                        cell.fill = {
                            type: 'pattern',
                            pattern: 'solid',
                            fgColor: { argb: 'DAF2D0' },
                        };
                    }
                    if (colNumber >= 12 && colNumber <= 22) {
                        cell.alignment = { horizontal: 'right' };
                    }
                });
            });
        }
        workbook.xlsx.writeBuffer().then((data) => {
            const blob = new Blob([data], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            });
            saveAs(blob, 'sales_summary_tally_export.xlsx');
        });
    }

    exportToExcel() {
        this.isAllExcelDownload = true;
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Sales Summary');
        worksheet.columns = [
            { header: 'Inv No#', key: 'salesorderInvoiceNumber', width: 20 },
            // { header: 'Sales No#', key: 'salesorderNumber', width: 20 },
            { header: 'Sale Mode', key: 'salesorderTransactionTypeFormatted', width: 25 },
            { header: 'Created By', key: 'salesorderCreatedBy', width: 20 },
            { header: 'Inv Date', key: 'formattedsalesorderInvoiceDate', width: 20 },
            { header: 'Customer', key: 'salesorderrcustomerDisplayName', width: 30 },
            { header: 'Total Amt', key: 'salesorderTotal', width: 15 },
            { header: 'Total Disc', key: 'salesorderDiscount', width: 15 },
            { header: 'Net.Amt', key: 'salesorderNETAmount', width: 15 },
            { header: 'VAT', key: 'salesorderVAT', width: 15 },
            { header: 'NET+VAT', key: 'salesorderTotalNet', width: 15 },
            { header: 'GP Amt', key: 'salesMarginAmount', width: 15 },
            { header: 'GP %', key: 'salesGpPercent', width: 15 },
        ];
        const headerRow = worksheet.getRow(1);
        headerRow.eachCell((cell, colIndex) => {
            cell.font = { bold: true };
            if ([6, 7, 8, 9, 10, 11, 12].includes(colIndex)) {
                cell.alignment = { horizontal: 'right' };
            }
        });
        let totalRowIndex = 2;
        this.filteredSOSummaryList.forEach((row) => {
            const formattedsalesorderInvoiceDate = row.salesorderInvoiceDate
                ? new Date(row.salesorderInvoiceDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                : '';
            let salesMode = row.salesorderrTransactionType ? 'Credit' : 'Cash';
            if (row.type) {
                salesMode = row.salesorderrTransactionType ? 'Credit Return' : 'Cash Return';
            }
            const newRow = worksheet.addRow({
                salesorderInvoiceNumber: row.type ? row.salesReturnInvoiceNumber || '' : row.salesorderInvoiceNumber || '',
                salesorderTransactionTypeFormatted: salesMode,
                salesorderCreatedBy: row.salesCreatedBy || '',
                formattedsalesorderInvoiceDate: formattedsalesorderInvoiceDate,
                salesorderrcustomerDisplayName: row.salesorderrcustomerDisplayName || '',
                salesorderTotal: row.salesorderTotal ? parseFloat(row.salesorderTotal) : 0,
                salesorderDiscount: row.salesorderDiscount ? parseFloat(row.salesorderDiscount) : 0,
                salesorderNETAmount: row.salesorderNETAmount ? parseFloat(row.salesorderNETAmount) : 0,
                salesorderVAT: row.salesorderVAT ? parseFloat(row.salesorderVAT) : 0,
                salesorderTotalNet: row.salesorderTotalNet ? parseFloat(row.salesorderTotalNet) : 0,
                salesMarginAmount: row.salesMarginAmount ? parseFloat(row.salesMarginAmount) : 0,
            });
            [6, 7, 8, 9, 10, 11].forEach((colIndex) => {
                newRow.getCell(colIndex).alignment = { horizontal: 'right' };
                newRow.getCell(colIndex).numFmt = '#,##0.00';
            });
            const gpPercentCell = newRow.getCell(12);
            gpPercentCell.value = row.salesGpPercent ? parseFloat(row.salesGpPercent) / 100 : 0;
            gpPercentCell.numFmt = '0.00%';
            gpPercentCell.alignment = { horizontal: 'right' };
            if (row.type) {
                newRow.getCell(2).font = { color: { argb: 'FF0000' }, bold: true };
            }
            totalRowIndex++;
        });
        worksheet.mergeCells(totalRowIndex, 1, totalRowIndex, 5);
        const totalCell = worksheet.getCell(totalRowIndex, 1);
        totalCell.value = 'TOTAL';
        totalCell.alignment = { horizontal: 'center', vertical: 'middle' };
        totalCell.font = { bold: true };
        const totalAmtColumnLetter = worksheet.getColumn(6).letter;
        const totalAmtCellRef = `${totalAmtColumnLetter}${totalRowIndex}`;
        worksheet.getCell(totalAmtCellRef).value = {
            formula: `SUM(${totalAmtColumnLetter}2:${totalAmtColumnLetter}${totalRowIndex - 1})`,
        };
        worksheet.getCell(totalAmtCellRef).numFmt = '#,##0.00';
        worksheet.getCell(totalAmtCellRef).font = { bold: true };
        worksheet.getCell(totalAmtCellRef).alignment = { horizontal: 'right' };
        for (let col = 7; col <= 11; col++) {
            const columnLetter = worksheet.getColumn(col).letter;
            const totalCellRef = `${columnLetter}${totalRowIndex}`;
            worksheet.getCell(totalCellRef).value = {
                formula: `SUM(${columnLetter}2:${columnLetter}${totalRowIndex - 1})`,
            };
            worksheet.getCell(totalCellRef).numFmt = '#,##0.00';
            worksheet.getCell(totalCellRef).font = { bold: true };
            worksheet.getCell(totalCellRef).alignment = { horizontal: 'right' };
        }
        const gpAmtColumn = worksheet.getColumn(11).letter; // Column K = GP Amt
        const netAmtColumn = worksheet.getColumn(8).letter; // Column H = Net.Amt
        const gpPercentColumn = worksheet.getColumn(12).letter; // Column L = GP %
        const gpPercentCellRef = `${gpPercentColumn}${totalRowIndex}`;
        worksheet.getCell(gpPercentCellRef).value = {
            formula: `IF(SUM(${netAmtColumn}2:${netAmtColumn}${totalRowIndex - 1})>0, SUM(${gpAmtColumn}2:${gpAmtColumn}${totalRowIndex - 1
                }) / SUM(${netAmtColumn}2:${netAmtColumn}${totalRowIndex - 1}), 0)`,
        };
        worksheet.getCell(gpPercentCellRef).numFmt = '0.00%';
        worksheet.getCell(gpPercentCellRef).font = { bold: true };
        worksheet.getCell(gpPercentCellRef).alignment = { horizontal: 'right' };
        workbook.xlsx.writeBuffer().then((data) => {
            this.isAllExcelDownload = false;
            const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            saveAs(blob, 'sales_summary.xlsx');
        });
    }

    getTaxingSchemeBycompanyId($event: any) {
        this.service.get_taxing_scheme_by_company({ companyId: $event }).subscribe((rData: any) => {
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
                if (this.userRoleLevel == 5) {
                    this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
                    this.filteredSOSummaryListParams.companyId = this.selectedCompanyId;
                    this.filteredSOSummaryListParams.branchId = this.selectedBranchId;
                    this.onCompanyChange(this.selectedCompanyId);
                } else {
                    this.selectedCompanyId = this.companyList[0].companyId;
                    this.filteredSOSummaryListParams.companyId = this.companyList[0].companyId;
                    this.onCompanyChange(this.selectedCompanyId);
                }
                this.getTaxingSchemeBycompanyId(this.selectedCompanyId);
            }
        });
    }

    onCompanyChange(companyID: any) {
        this.filteredSOSummaryListParams.branchId = '';
        this.branchList = [];
        this.selectedCompanyId = companyID;
        this.service.getBranchListByCompany({ companyId: companyID }).subscribe((rData) => {
            if (rData.status === 'Success' && rData.data?.length > 0) {
                // this.branchList = rData.data;
                this.branchList = [
                    { branchId: 0, branchName: 'All Branches' },
                    ...rData.data
                ];
                if (this.userRoleLevel === 5) {
                    this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
                    this.filteredSOSummaryListParams.branchId = this.selectedBranchId;
                } else {
                    this.selectedBranchId = this.branchList[0].branchId;
                    this.filteredSOSummaryListParams.branchId = this.selectedBranchId;
                }
                this.getCustomer(companyID);
                this.getAllsalesummaryList();
            } else {
                this.appService.createToast('No Branch is created for the selected company', 'warning');
                this.filteredSOSummaryListParams.branchId = '';
                this.branchList = [];
                this.getAllsalesummaryList();
            }
        });
    }

    getDatasForPurchase() {
        this.service.getDatasForPurchase({ company_id: -1 }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.salesTypes = rData.data.salesTypes;
                this.salesmanList = rData.data.userList;
            }
        });
    }

    getAllsalesummaryList() {
        this.service.getAllSalesSummary(this.filteredSOSummaryListParams).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.salesTotalamt = 0;
                this.salesTotalVAT = 0;
                this.salesTotalDiscount = 0;
                this.salesTotalNet = 0;
                this.salesTotalGp = 0;
                this.salesGpPercent = 0;
                this.allTranscLoad = this.filteredSOSummaryListParams['salesorderType'] == 2 ? true : false;
                this.taxDetails = rData.data.taxDetails;
                if (rData.data.salesOrders) {
                    this.filteredSOSummaryList = this.SOSummaryList = rData.data.salesOrders.map((salesOrder: any) => {
                        this.salesTotalamt = this.salesTotalamt + parseFloat(salesOrder.salesorderTotal);
                        this.salesTotalVAT = this.salesTotalVAT + parseFloat(salesOrder.salesorderVAT);
                        this.salesTotalDiscount = this.salesTotalDiscount + (salesOrder.salesorderDiscount ? parseFloat(salesOrder.salesorderDiscount) : 0);
                        this.salesTotalNet =
                            this.salesTotalNet +
                            parseFloat(salesOrder.salesorderTotal + salesOrder.salesorderVAT) -
                            (salesOrder.salesorderDiscount ? parseFloat(salesOrder.salesorderDiscount) : 0);
                        this.salesTotalGp = this.salesTotalGp + parseFloat(salesOrder.salesMarginAmount);
                        this.salesGpPercent =
                            parseFloat(salesOrder.salesMarginAmount) /
                            (parseFloat(salesOrder.salesorderTotal + salesOrder.salesorderVAT) -
                                (salesOrder.salesorderDiscount ? parseFloat(salesOrder.salesorderDiscount) : 0));
                        return {
                            ...salesOrder,
                            salesOrderId: salesOrder.salesorderId,
                            salesorderrcustomerDisplayName:
                                salesOrder.salesorderCustomer.customerType == 1
                                    ? this.capitalize(salesOrder.salesorderCustomer.customerCompanyName)
                                    : this.capitalize(salesOrder.salesorderCustomer.customerContactName),
                            salesorderrTransactionType: salesOrder.salesorderType,
                            salesorderInvoiceDate: salesOrder.salesorderApprovedeDate,
                            refInvoiceDate: '-',
                            salesorderNumber: salesOrder.salesorderNumber ? salesOrder.salesorderNumber : '-',
                            salesorderInvoiceNumber: salesOrder.salesorderInvoiceNumber ? salesOrder.salesorderInvoiceNumber : '-',
                            paymentsDetails: salesOrder.paymentsDetails != null ? salesOrder.paymentsDetails : [],
                            salesPaymentsDetails: salesOrder.salesPaymentsDetails != null ? salesOrder.salesPaymentsDetails : [],
                            salesorderTotal: salesOrder.salesorderTotal.toFixed(2),
                            salesorderVAT: salesOrder.salesorderDiscount
                                ? (((parseFloat(salesOrder.salesorderTotal) - parseFloat(salesOrder.salesorderDiscount)) * parseFloat(this.vat)) / 100).toFixed(
                                    2
                                )
                                : salesOrder.salesorderVAT.toFixed(2),
                            salesorderDiscount: salesOrder.salesorderDiscount ? salesOrder.salesorderDiscount : '0.00',
                            salesorderNETAmount: salesOrder.salesorderDiscount
                                ? (parseFloat(salesOrder.salesorderTotal) - parseFloat(salesOrder.salesorderDiscount)).toFixed(2)
                                : salesOrder.salesorderTotal.toFixed(2),
                            salesorderTotalNet: salesOrder.salesorderDiscount
                                ? (
                                    parseFloat(salesOrder.salesorderTotal) -
                                    parseFloat(salesOrder.salesorderDiscount) +
                                    ((parseFloat(salesOrder.salesorderTotal) - parseFloat(salesOrder.salesorderDiscount)) * parseFloat(this.vat)) / 100
                                ).toFixed(2)
                                : (parseFloat(salesOrder.salesorderTotal) + parseFloat(salesOrder.salesorderVAT)).toFixed(2),
                            salesGpPercent:
                                (parseFloat(salesOrder.salesMarginAmount) /
                                    (parseFloat(salesOrder.salesorderTotal) -
                                        (salesOrder.salesorderDiscount ? parseFloat(salesOrder.salesorderDiscount) : 0))) *
                                100,
                            type: false,
                            salesCreatedBy: salesOrder.salescreatedBy.userName,
                        };
                    });
                } else {
                    this.filteredSOSummaryList = this.SOSummaryList = [];
                }
                this.salesTotalNet = this.salesTotalamt + this.salesTotalDiscount;
                if (rData.data.salesReturns) {
                    rData.data.salesReturns.map((retsales: any) => {
                        let temp = {
                            salesOrderId: retsales.salesReturnSalesOrder.salesOrderId,
                            salesReturnId: retsales.salesReturnId,
                            salesorderCustomer: retsales.salesReturnSalesOrder.salesorderCustomer,
                            salescreatedBy: retsales.salesReturnSalesOrder.salescreatedBy,
                            salesReturnNumber: retsales.salesReturnNumber ? retsales.salesReturnNumber : '-',
                            salesorderNumber: retsales.salesReturnSalesOrder.salesorderNumber ? retsales.salesReturnSalesOrder.salesorderNumber : '-',
                            salesReturnInvoiceNumber: retsales.salesReturnInvoiceNumber ? retsales.salesReturnInvoiceNumber : '-',
                            paymentsDetails: retsales.salesReturnSalesOrder.paymentsDetails != null ? retsales.salesReturnSalesOrder.paymentsDetails : [],
                            salespaymentsDetails:
                                retsales.salesReturnSalesOrder.salesPaymentsDetails != null ? retsales.salesReturnSalesOrder.salesPaymentsDetails : [],
                            salesorderrcustomerDisplayName:
                                retsales.salesReturnSalesOrder.salesorderCustomer.customerType == 1
                                    ? this.capitalize(retsales.salesReturnSalesOrder.salesorderCustomer.customerCompanyName)
                                    : this.capitalize(retsales.salesReturnSalesOrder.salesorderCustomer.customerContactName),
                            salesorderrTransactionType: retsales.salesReturnSalesOrder.salesorderType,
                            salesorderInvoiceDate: retsales.salesReturnApprovedDate,
                            refInvoiceDate: this.formatDate(retsales.salesReturnSalesOrder.salesorderApprovedeDate),
                            salesorderTotal: (-retsales.salesReturnTotal).toFixed(2),
                            salesorderVAT: (-retsales.salesReturnVAT).toFixed(2),
                            salesorderDiscount: retsales.salesReturnSalesOrder.salesorderDiscount ? retsales.salesReturnSalesOrder.salesorderDiscount : '0.00',
                            salesorderNETAmount: (-retsales.salesReturnTotal).toFixed(2),
                            salesorderTotalNet: -(parseFloat(retsales.salesReturnTotal) + parseFloat(retsales.salesReturnVAT)).toFixed(2),
                            salesMarginAmount: -parseFloat(retsales.salesMarginAmount).toFixed(2),
                            salesGpPercent: -(parseFloat(retsales.salesMarginAmount) / parseFloat(retsales.salesReturnTotal)) * 100,
                            salesCreatedOn: retsales.salesReturnCreatedOn,
                            salesReturnTotal: retsales.salesReturnTotal,
                            salesReturnVAT: retsales.salesReturnVAT,
                            salesApprovedDate: retsales.salesReturnApprovedDate,
                            type: true,
                            salesCreatedBy: retsales.salescreatedBy.userName,
                        };
                        this.salesTotalamt = this.salesTotalamt - parseFloat(retsales.salesReturnTotal);
                        this.salesTotalVAT = this.salesTotalVAT - parseFloat(retsales.salesReturnVAT);
                        this.salesTotalNet = this.salesTotalNet - parseFloat(retsales.salesReturnTotal);
                        this.salesTotalGp = this.salesTotalGp - parseFloat(retsales.salesMarginAmount);
                        this.SOSummaryList.push(temp);
                        //this.filteredSOSummaryList.push(temp);
                    });
                }
                this.itemsLoad = false;
                this.printData = rData.data;
            } else if (rData.status == 'NOT_FOUND' && rData.errMessage == "Taxing scheme  not found with companyid " + this.filteredSOSummaryListParams.companyId) {
                this.salesTotalamt = 0;
                this.salesTotalVAT = 0;
                this.salesTotalDiscount = 0;
                this.salesTotalNet = 0;
                this.salesTotalGp = 0;
                this.salesGpPercent = 0;
                this.SOSummaryList = [];
                this.itemsLoad = false;
                Swal.fire({
                    icon: 'warning',
                    title: 'Please define taxing scheme for the selected company',
                    text: "This action will redirect the settings page. Do you want to proceed?",
                    showCancelButton: true,
                    confirmButtonText: 'OK',
                    cancelButtonText: 'CANCEL',
                    reverseButtons: true,
                    padding: '2em',
                    allowOutsideClick: false,
                    customClass: {
                        popup: 'sweet-alert-popup',
                    },
                }).then((result) => {
                    if (result.value) {
                        this.router.navigate(['/access-module/settings/general-settings'], {
                        });
                    }
                });
                // this.appService.createToast('Please define taxing scheme for the selected company', 'warning');
            } else if (rData.statusCode == 500) {
                this.salesTotalamt = 0;
                this.salesTotalVAT = 0;
                this.salesTotalDiscount = 0;
                this.salesTotalNet = 0;
                this.salesTotalGp = 0;
                this.salesGpPercent = 0;
                this.SOSummaryList = [];
                this.itemsLoad = false;
            } else {
                this.itemsLoad = false;
            }
        });
    }

    searchSOSummaryList(search = false) {
        this.itemsLoad = true;
        const selectedCustomer = this.customerList.find(
            (c: any) => c.customerId === this.filteredSOSummaryListParams.customerId
        );
        this.filteredSOSummaryListParams.customerName = selectedCustomer ? selectedCustomer.customerName : '';
        if (search) {
            this.getAllsalesummaryList();
        }
    }

    reset_search(reset = false) {
        this.filteredSOSummaryListParams = {
            companyId: '',
            customerId: null,
            branchId: '',
            salesorderType: 2,
            customerName: '',
            salessummaryStartDate: '',
            salessummaryEndDate: '',
            POSummaryType: 1,
            salesManId: '',
            salesorderRatedSales: 1,
            salesType: 1,
        };
        this.DateFilter(this.defaultDate);
    }

    printView(salesOrder: any): void {
        salesOrder.isPrint = true;
        const printSettings = {
            companyId: this.filteredSOSummaryListParams.companyId,
            orderId: salesOrder.type === false ? salesOrder.salesorderId : salesOrder.salesReturnId,
            printType: 0,
            orderTypeId: salesOrder.type === false ? 0 : 1,
        };
        this.service.saleSummaryPrint(printSettings).subscribe((response: any) => {
            salesOrder.isPrint = false;
            const blob = response.body || response;
            const contentDisposition = response.headers?.get('Content-Disposition') || '';
            let fileName = salesOrder.salesorderInvoiceNumber
                ? `S-Summary-${salesOrder.salesorderInvoiceNumber.toUpperCase()}.pdf`
                : `S-Summary-${salesOrder.salesorderInvoiceNumber.toUpperCase()}.pdf`;
            const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
            if (fileNameMatch && fileNameMatch[1]) {
                fileName = fileNameMatch[1];
            }
            const url = window.URL.createObjectURL(blob);
            const pdfWindow = window.open(url, '_blank');
            if (pdfWindow) {
                salesOrder.isPrint = false;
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

    downloadView(salesOrder: any): void {
        salesOrder.isDownload = true;
        const printSettings = {
            companyId: this.filteredSOSummaryListParams.companyId,
            orderId: salesOrder.type === false ? salesOrder.salesorderId : salesOrder.salesReturnId,
            printType: 1,
            orderTypeId: salesOrder.type === false ? 0 : 1,
        };
        this.service.saleSummaryPrint(printSettings).subscribe((blob) => {
            salesOrder.isDownload = false;
            const fileName = `S-Summary-${salesOrder.salesorderInvoiceNumber}.pdf`;
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            a.click();
            window.URL.revokeObjectURL(url);
        });
    }

    getCustomer(company_id: any) {
        this.service
            .getCustomerListByCompanyId({ companyId: company_id })
            .subscribe((rData) => {
                if (rData.status == "Success") {
                    this.customerList = rData.data
                        .filter((customer: any) => customer.customerStatusFlag === false)
                        .map((customer: any) => {
                            const customerName =
                                customer.customerType === 1
                                    ? this.toUpperCase(customer.customerCompanyName)
                                    : this.toUpperCase(customer.customerContactName);
                            return {
                                ...customer,
                                customerId: customer.customerId,
                                customerName: `${customerName}`,
                            };
                        });
                }
            });
    }
}