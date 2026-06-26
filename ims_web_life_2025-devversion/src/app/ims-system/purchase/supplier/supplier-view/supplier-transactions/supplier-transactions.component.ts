import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';

@Component({
  selector: 'app-supplier-transactions',
  templateUrl: './supplier-transactions.component.html',
  styleUrls: ['./supplier-transactions.component.css']
})
export class SupplierTransactionsComponent implements OnInit {

  search = '';
  @Input() supplier: any;
  transactiontab: string = 'payment';
  settlementList: any[] = [];
  supplierCostSheetList: any[] = [];
  supplierCostSheetReturnList: any[] = [];
  itemsLoad: boolean = true;
  isLoading: boolean = true;
  userRoleLevel: number = 1;

  paymentcols: any[] = [
    { field: 'companyName', title: 'Company Name' },
    { field: 'settleRangeDate', title: 'Settled Range' },
    { field: 'purchasesettlementDate', title: 'Settled Date' },
    { field: 'settlePaid', title: 'Paid Amount' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  cscols: any[] = [
    { field: 'costSheetNumber', title: 'CS No' },
    { field: 'invoiceNumber', title: 'INV No' },
    { field: 'costSheetDate', title: 'INV Date' },
    { field: 'purchaseorderNumber', title: 'PO No' },
    { field: 'purchaseorderAmount', title: 'Amt' },
    { field: 'purchaseorderVat', title: 'VAT' },
    { field: 'purchaseorderNetAmount', title: 'Net Amt' },
    { field: 'costsheetStatus', title: 'Status', template: 'purchaseorderStatus', headerClass: 'justify-start' },
  ];

  csrtncols: any[] = [
    { field: 'costsheetReturnNumber', title: 'Cost Sheet Return Number' },
    { field: 'costsheetNumber', title: 'Cost Sheet Number' },
    { field: 'purchaseorderNumber', title: 'PO Number' },
    { field: 'costsheetReturnDate', title: 'Return Date' },
    { field: 'costsheetReturnTotal', title: 'Return Total' },
    { field: 'costsheetReturnStatus', title: 'Status', template: 'costsheetReturnStatus', headerClass: 'justify-start' },
  ];

  hasPermission(featureId: number, action: string): boolean {
    if (this.userRoleLevel === 1) {
      return true;
    }
    const userPermissions = JSON.parse(localStorage.getItem('userPermissions') || '{}');
    if (!userPermissions[featureId]) return false;
    return userPermissions[featureId][action] === true;
  }

  ngOnInit(): void {
    const userRoleRaw = localStorage.getItem('userRole') || '';
    let userRole: any = {};
    try {
      userRole = JSON.parse(atob(atob(userRoleRaw)));
      this.userRoleLevel = userRole.roleLevelFlag;
    } catch (e) {
      this.userRoleLevel = 0;
    }
    this.transactiontab = 'payment';
    this.getAllSettlementListbySupplier();
    this.getAllCostSheetListbySupplier();
    const canEdit = this.hasPermission(31, 'featureEditFlag');
    const canEditRtn = this.hasPermission(32, 'featureEditFlag');
    if (canEdit) {
      this.cscols.push({
        field: 'action',
        title: 'Action',
        sort: false,
        headerClass: 'justify-center'
      });
    }
    if (canEditRtn) {
      this.csrtncols.push({
        field: 'action',
        title: 'Action',
        sort: false,
        headerClass: 'justify-center'
      });
    }
  }

  constructor(
    private service: PostAuthService,
    private router: Router,
    private postAuthservice: PostAuthService,
  ) {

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

  toCamelCase(value: string): string {
    return value
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  getAllSettlementListbySupplier() {
    this.service.supplier_settlement({ "supplierId": this.supplier.supplierId }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.settlementList = rData.data.map((posettlement: any) => {
          return {
            ...posettlement,
            companyName: posettlement.purchasesettlementCompany ? (this.capitalize(posettlement.purchasesettlementCompany.companyName)) : '-',
            settleRangeDate: (posettlement.purchasesettlementStartDate && posettlement.purchasesettlementEndDate) ? (`${this.formatDate(posettlement.purchasesettlementStartDate)} - ${this.formatDate(posettlement.purchasesettlementEndDate)}`) : '-',
            purchasesettlementDate: posettlement.purchasesettlementDate ? this.formatDate(posettlement.purchasesettlementDate) : '-',
            settlePaid: (posettlement.purchasesettlementPaidAmount).toFixed(2) ?? 0.00,
          };
        });
      }
      this.itemsLoad = false;
    });
  }

  print(value: any): void {
    console.log(value)
    this.postAuthservice.poSettlementPrint({ 'purchasesettlementId': value.purchasesettlementId }).subscribe((blob) => {
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        pdfWindow.onload = () => {
          pdfWindow.print();
        };
      }
    });
  };

  getAllCostSheetListbySupplier() {
    this.isLoading = true;
    this.service.supplier_costsheet({ "supplierId": this.supplier.supplierId }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        const costSheetDetails = rData.data.costsheetDetails || [];
        const costSheetReturnDetails = rData.data.costsheetReturnDetails || [];
        this.supplierCostSheetList = costSheetDetails.map((costsheet: any) => {
          return {
            ...costsheet,
            costsheetId: costsheet.costsheetId,
            purchaseorderAmount: (costsheet.costsheetTotal || 0).toFixed(2),
            purchaseorderVat: costsheet.costsheetVAT != null ? (costsheet.costsheetVAT).toFixed(2) : "0.00",
            purchaseorderNetAmount: (((costsheet.costsheetTotal || 0) + (costsheet.costsheetVAT || 0) - (costsheet.costsheetDiscount || 0))).toFixed(2),
            invoiceNumber: this.toUpperCase(costsheet.costsheetSupplierInvoiceNumber || ""),
            costSheetDate: this.formatDate(costsheet.costsheetSupplierInvoiceDate),
            purchaseorderNumber: costsheet.costsheetPurchaseOrder?.purchaseorderNumber || "-",
            costSheetNumber: this.toUpperCase(costsheet.costsheetNumber || ""),
            costsheetStatus: costsheet.costsheetStatus,
          };
        });
        this.supplierCostSheetReturnList = costSheetReturnDetails.map((costsheetreturn: any) => {
          return {
            ...costsheetreturn,
            costsheetReturnId: costsheetreturn.costsheetReturnId,
            costsheetReturnNumber: costsheetreturn.costsheetReturnNumber ? this.toUpperCase(costsheetreturn.costsheetReturnNumber) : "-",
            costsheetNumber: costsheetreturn.costsheetReturnCostSheet ? this.toUpperCase(costsheetreturn.costsheetReturnCostSheet.costsheetNumber) : "-",
            costsheetReturnDate: costsheetreturn.costsheetReturnDate ? this.formatDate(costsheetreturn.costsheetReturnDate) : "-",
            costsheetReturnTotal: (parseFloat(costsheetreturn.costsheetReturnTotal) + parseFloat(costsheetreturn.costsheetReturnVAT)).toFixed(2),
            costsheetReturnStatus: costsheetreturn.costsheetReturnStatus ? costsheetreturn.costsheetReturnStatus : "-",
            purchaseorderNumber: costsheetreturn.costsheetReturnCostSheet ? this.toUpperCase(costsheetreturn.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderNumber) : "-"
          };
        });
      }
      this.itemsLoad = false;
      this.isLoading = false;
    });
  }

  viewPOSettlement(Id: any) {
    const encryptedpurchasesettlementId = CryptoJS.AES.encrypt(String(Id.purchasesettlementId), environment.secret_key).toString();
    this.router.navigate(['/access-module/accounts/purchase-settlement-view'], { queryParams: { purchasesettlementId: encryptedpurchasesettlementId } });
  }

  navigateToCostSheet(value: any) {
    this.router.navigate(['/access-module/purchase/cost-sheet-list/cost-sheet-edit'], { queryParams: { param: btoa(btoa(value)) } });
  }

  navigateToCostSheetReturn(value: any) {
    this.router.navigate(['/access-module/purchase/cost-sheet-return-list/cost-sheet-return-view'], { queryParams: { param: btoa(btoa(value)) } });
  }
}
