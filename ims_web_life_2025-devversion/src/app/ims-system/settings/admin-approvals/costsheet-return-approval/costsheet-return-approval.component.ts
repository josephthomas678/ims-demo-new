import { Component, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';
interface ClassInfo {
  icon: string;
  label: string;
  color: string;
}
@Component({
  selector: 'app-costsheet-return-approval',
  templateUrl: './costsheet-return-approval.component.html',
  styleUrls: ['./costsheet-return-approval.component.css']
})
export class CostsheetReturnApprovalComponent {

  @ViewChild('PreviousHistoryModal') PreviousHistoryModal !: ModalComponent;
  @ViewChild('PurchaseDetailsModal') PurchaseDetailsModal !: ModalComponent;
  userId: any
  approvalId!: any;
  costSheetForm!: FormGroup;
  purchaseTypes: any[] = [];
  costItems: any[] = [];
  expenseList: any[] = [];
  purchaseHistoryList: any[] = [];
  salesHistoryList: any[] = [];
  userList: any[] = [];
  lastPurchaseCost = 0.00;
  averagePrice = 0.00;
  partnumber: string = '';
  partName: string = '';
  brandname: string = '';
  typename: string = '';
  search: string = '';
  presentStock = 0;
  newStock = 0;
  presentAvgcost = 0.0;
  newAvgcost = 0.0;
  presentRSP = 0.0;
  newRSP = '0.0';
  tab: string = 'purchase';
  selectedItem: any;
  selectedPO: any;
  salesMargin: any = '0';
  salesMarginData: any = [];
  vat: string = '0';
  purchaseSupplierCredit: string = '';
  pricestandardData: any;
  is_btn_active = false;
  poHistory: boolean = false;
  totalRowsPO: number = 0;
  totalRowsSO: number = 0;
  costsheet_number: any

  filteredParams = {
    'page': 1,
    'size': 10,
  }

  columns = [
    { label: 'Item Number', },
    { label: 'Brand', },
    { label: 'Type', },
    { label: 'Quantity', },
    { label: 'Unit Cost', },
    { label: 'Sub Total', class: 'ltr:text-right rtl:text-left', },
    { label: 'VAT', class: 'ltr:text-right rtl:text-left', },
    { label: 'Amount', class: 'ltr:text-right rtl:text-left', },
  ];

  purchaseHistorycols: any[] = [
    { field: 'costsheetNumber', title: 'Cost-Sheet No' },
    { field: 'supplierName', title: 'Vendor Name' },
    { field: 'costsheetUpdatedOn', title: 'Stock Date' },
    { field: 'costsheetItems', title: 'Qty', headerClass: 'rightHead', sort: false },
    { field: 'itemMasterFob', title: 'FOB Cost', headerClass: 'rightHead', sort: false },
    { field: 'costsheetItemLandedCost', title: 'Landed Cost', headerClass: 'rightHead', sort: false },
  ];

  salesHistorycols: any[] = [
    { field: 'salesorderInvoiceNumber', title: 'Invoice Number' },
    { field: 'salesorderInvoiceDate', title: 'Sale Date' },
    { field: 'customerName', title: 'Customer Name' },
    { field: 'salesItemQuantity', title: 'Quantity' },
    { field: 'salesItemUnitprice', title: 'Unit Price' },
    { field: 'salesItemNetprice', title: 'Net Price' },
  ];

  costsheetcols = [
    { field: 'purchaseorderitem', title: 'Item Number' },
    { field: 'purchaseorderitemName', title: 'Item Name' },
    { field: 'purchaseitembrand', title: 'Brand' },
    { field: 'purchaseitemValue', title: 'Type' },
    { field: 'purchaseitemQuantity', title: 'Purchased Quantity' },
    { field: 'purchaseitemSubTotal', title: 'Total Cost' },
    { field: 'purchaseitemVAT', title: 'Total VAT' },
    { field: 'amount', title: 'Total Net Amount' },
    { field: 'csReturnTotalReturnedQuantity', title: 'Previous Returned Quantity' },
    { field: 'csReturnItemQuantity', title: 'Current Return Quantity' },
    { field: 'itemreturnAmount', title: 'Total Return Amount' },
    { field: 'costsheetItemReturnTotalVAT', title: 'Total Return VAT' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  expensecols = [
    { field: 'expenseTypeName', title: 'Expense Type' },
    { field: 'csexpenseCost', title: 'Amount' },
  ];

  constructor(
    public fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private service: PostAuthService,
    private appService: AppService) {
    this.userId = localStorage.getItem('userId')
    this.userId = atob(atob(atob(this.userId)))
    this.costSheetForm = this.fb.group({
      costsheetReturnId: [''],
      costsheetId: [''],
      costsheetNumber: [''],
      isCustomer: [false],
      isSalesman: [false],
      isAdvancerequired: [false],
      customerName: [''],
      salesName: [''],
      costsheetReturnCostSheet: [Object],
      costsheetReturnBranch: [Object],
      costsheetReturnApprovedBy: [],
      costsheetReturnSupplierInvoiceDate: [''],
      purchaseSupplierCreditPeriod: [''],
      purchaseSupplierCreditAvailable: [''],
      approvalcsStatus: [0],
      approvalcsCreatedOn: [''],
      purchaseorderId: [''],
      costSheetSalesmanId: [''],
      costsheetPurchaseOrder: [Object],
      costsheetSupplierInvoiceNumber: ['', [Validators.required]],
      costsheetSupplierInvoiceDate: ['', [Validators.required]],
      costsheetItems: [Object],
      costsheetReturnItems: [Object],
      costsheetNote: [''],
      costsheetTotal: ['0.00'],
      costsheetDiscount: ['0.00'],
      costsheetVAT: ['0.00'],
      costsheetNetAmount: ['0.00'],
      purchaseAdvanceAmount: ['0.00'],
      totalPurchaseCost: ['0.00'],
      advancePercentage: [''],
      supplierName: [''],
      supplierCountryCode: [''],
      supplierContactNumber: [''],
      supplierEmail: [''],
      purchaseorderNumber: [''],
      purchaseorderType: [''],
      purchaseorderReference: [''],
      costsheetStatus: [0],
      costsheetReturnStatus: [''],
      branchDetails: [Object],
      expenseTotal: [''],
      approvalcsRejectReason: [''],
      costsheetReturnTotal: [0],
      costsheetReturnVAT: [0],
      costsheetReturnNetAmount: [0],
      companyId: ['0'],
      costsheetReturnCreatedByDetails: [''],
      costsheetReturnCreatedBy: [''],
      approvalcsCreatedByOn: [''],
      costsheetInvoiceNumber: ['']
    });
  }

  ngOnInit(): void {
    this.getPurchaseTypes();
    this.getDatasForPurchase(-1);
    this.route.queryParams.subscribe(params => {
      this.approvalId = Number(atob(atob(params['param'])));
    });
    if (this.approvalId != 0) {
      this.getCostsheetApprovalDetailsById()
    }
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

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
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

  capitalize(userName: string): string {
    return userName.charAt(0).toUpperCase() + userName.slice(1);
  }

  toCamelCase(value: string): string {
    return value
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  getDatasForPurchase(companyId: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.pricestandardData = rData.data.pricestandardData;
      }
    });
  }

  getTaxingSchemeBycompanyId($event: any) {
    this.service.get_taxing_scheme_by_company({ "companyId": $event }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.vat = rData.data.taxingRate;
      }
    });
  }

  getSystemsettingsData($event: any) {
    this.service.sales_margin_list_by_companyId({ "companyId": $event }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.salesMarginData = rData.data;
      }
    });
  }

  getPurchaseTypes() {
    this.service.purchase_order_list().subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.purchaseTypes = rData.data
      }
    });
  }

  getAllUserList() {
    this.service.get_user_list().subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.userList = rData.data;
        this.setSalesmanName();
      }
    });
  }

  getCostsheetApprovalDetailsById() {
    this.service.getCostsheetReturnApprovalDetailsById({ csReturnId: this.approvalId }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.getTaxingSchemeBycompanyId(rData.data.costsheetReturnBranch.branchCompany.companyId);
        this.getSystemsettingsData(rData.data.costsheetReturnBranch.branchCompany.companyId);
        const totalExpenses = rData.data.costsheetReturnCostSheet.costsheetExpenses.reduce((total: number, expense: any) => {
          return total + expense.csexpenseCost;
        }, 0);
        if (rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier?.supplierIscreditallowed == true) {
          this.purchaseSupplierCredit = rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLReached == null ? rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit.toFixed(2) + " / " + rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit.toFixed(2) : (parseFloat(rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit) - parseFloat(rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLReached)).toFixed(2) + " / " + rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit.toFixed(2);
        } else {
          this.purchaseSupplierCredit = "Not Allowed";
        }
        this.costsheet_number = rData.data.costsheetReturnCostSheet ? rData.data.costsheetReturnCostSheet.costsheetNumber : ""
        this.costSheetForm.patchValue({
          // isCustomer: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderType.purchaseTypeIsCustomerFlag : "false",
          // isSalesman: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderType.purchaseTypeIsSalesFlag : "false",
          // isAdvancerequired: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderType.purchaseTypeIsAdvanceFlag : "false",
          costsheetReturnId: rData.data.costsheetReturnId,
          costsheetReturnStatus: rData.data.costsheetReturnStatus,
          costsheetReturnCostSheet: rData.data.costsheetReturnCostSheet,
          costsheetNumber: rData.data.costsheetNumber,
          costsheetReturnBranch: rData.data.costsheetReturnBranch,
          costsheetReturnSupplierInvoiceDate: rData.data.costsheetReturnSupplierInvoiceDate,
          costsheetReturnCreatedOn: rData.data.costsheetReturnCreatedOn,
          costsheetId: rData.data.costsheetReturnCostSheet.costsheetId,
          purchaseorderId: rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder != null ? rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderId : "",
          customerName: rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderCustomer.customerContactName != null ? this.toCamelCase(rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderCustomer.customerContactName) : "",
          costSheetSalesmanId: rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSalesmanId,
          costsheetPurchaseOrder: rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder,
          costsheetSupplierInvoiceNumber: rData.data.costsheetReturnCostSheet.costsheetSupplierInvoiceNumber,
          costsheetSupplierInvoiceDate: this.formatDate(rData.data.costsheetReturnCostSheet.costsheetSupplierInvoiceDate),
          costsheetNote: rData.data.costsheetReturnCostSheet.costsheetNote,
          costsheetTotal: (rData.data.costsheetReturnCostSheet.costsheetTotal).toFixed(2),
          costsheetDiscount: rData.data.costsheetReturnCostSheet.costsheetDiscount ? (rData.data.costsheetReturnCostSheet.costsheetDiscount).toFixed(2) : 0.00,
          costsheetVAT: rData.data.costsheetReturnCostSheet.costsheetVAT ? (rData.data.costsheetReturnCostSheet.costsheetVAT).toFixed(2) : 0.00,
          purchaseSupplierCreditPeriod: rData.data.costsheetReturnCostSheet.purchaseorderSupplier?.supplierPaymentTerms != null ? rData.data.costsheetReturnCostSheet.purchaseorderSupplier?.supplierPaymentTerms?.paymentTermsDueDays + " Days" : "-",
          purchaseSupplierCreditAvailable: this.purchaseSupplierCredit,
          expenseTotal: (totalExpenses).toFixed(2),
          costsheetNetAmount: ((rData.data.costsheetReturnCostSheet.costsheetTotal || 0) + (rData.data.costsheetReturnCostSheet.costsheetVAT || 0) + (totalExpenses || 0) - (rData.data.costsheetReturnCostSheet.costsheetDiscount || 0)).toFixed(2),
          totalPurchaseCost: (rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderTotal || 0) + (rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderVAT || 0) - (rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderDiscount || 0),
          supplierName: rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName : "",
          supplierCountryCode: rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier.supplierCountryCode : "+971",
          supplierContactNumber: rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier.supplierContactNumber : "",
          supplierEmail: rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier.supplierEmail : "",
          purchaseorderNumber: rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder != null ? this.capitalize(rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderNumber) : "",
          purchaseorderType: rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderType != null ? rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderType.purchaseTypeName : "",
          purchaseorderReference: rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderReference,
          branchDetails: rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderBranch,
          approvalcsRejectReason: rData.data.approvalcsRejectReason,
          costsheetReturnTotal: rData.data.costsheetReturnTotal,
          costsheetReturnVAT: rData.data.costsheetReturnVAT,
          costsheetReturnNetAmount: (parseFloat(rData.data.costsheetReturnTotal) + parseFloat(rData.data.costsheetReturnVAT)).toFixed(2),
          companyId: rData.data.costsheetReturnBranch.branchCompany.companyId,
          costsheetReturnCreatedBy: rData.data.costsheetReturnCreatedBy,
          approvalcsCreatedByOn: rData.data.costsheetReturnCreatedOn,
          costsheetInvoiceNumber: rData.data.costsheetReturnCostSheet.costsheetInvoiceNumber
        });
        rData.data.costsheetReturnItems.forEach((item: any, index: number) => {
          let ItemnewAvgcost = parseFloat((((item.costsheetItemsId.itemMaster.itemasterAverageprice * item.costsheetItemsId.iteminventoryStockQuantity) -
            (parseFloat(item.csReturnItemLandedCost) * item.csReturnItemQuantity)) / (item.costsheetItemsId.iteminventoryStockQuantity - item.csReturnItemQuantity)).toFixed(2));
          this.costItems.push({
            csReturnItemId: item.csReturnItemId,
            costsheetItemId: item.costsheetItemId,
            purchaseorderitemId: item.costsheetItemsId.iteminventoryId,
            purchaseorderitem: (item.costsheetItemsId.itemMaster.itemasterNumber).toUpperCase(),
            purchaseorderitemName: this.capitalize(item.costsheetItemsId.itemMaster.itemasterName),
            purchaseitembrand: this.capitalize(item.costsheetItemsId.itemMaster.itemasterBrandId.brandName),
            purchaseitemValueId: ([item.costsheetItemsId.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueId]),
            purchaseitemValue: this.capitalize(item.costsheetItemsId.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueContent),
            purchaseitemQuantity: item.csReturnPurchaseQuantity,
            csReturnPurchaseQuantity: item.csReturnPurchaseQuantity,
            csReturnPurchaseUnitcost: item.csReturnPurchaseUnitcost,
            csReturnPurchaseVAT: item.csReturnPurchaseVAT,
            purchaseitemSubTotal: (item.csReturnPurchaseQuantity * item.csReturnPurchaseUnitcost).toFixed(2),
            purchaseitemVAT: (item.csReturnPurchaseVAT).toFixed(2),
            costsheetItemQuantity: item.costsheetItemQuantity,
            purchaseitemUnitcost: item.csReturnItemUnitcost ? (item.csReturnItemUnitcost).toFixed(2) : null,
            costsheetItemUnitcost: item.csReturnItemUnitcost,
            csReturnItemQuantity: item.csReturnItemQuantity,
            csReturnTotalReturnedQuantity: item.csReturnTotalReturnedQuantity ? item.csReturnTotalReturnedQuantity : 0,
            costsheetItemLandedCost: item.csReturnItemLandedCost ? item.csReturnItemLandedCost.toFixed(2) : 0.00,
            currentAveragePrice: item.costsheetItemsId.itemMaster.itemasterAverageprice,
            newAverageCost: ItemnewAvgcost,
            costsheetItemAveragePrice: item.noofPurchases > 0 ? (item.csReturnItemLandedCost + (item.costsheetItemsId.itemMaster.itemasterAverageprice * item.costsheetItemsId.iteminventoryStockQuantity)) / (item.costsheetItemsId.iteminventoryStockQuantity + item.csReturnPurchaseQuantity).toFixed(2) : (item.csReturnItemLandedCost / item.csReturnPurchaseQuantity).toFixed(2),
            // purchaseitemVAT: (item.csReturnItemVAT).toFixed(2),
            amount: ((item.csReturnPurchaseUnitcost * item.csReturnPurchaseQuantity) + (item.csReturnPurchaseVAT)).toFixed(2),
            costsheetItemsId: item.costsheetItemsId,
            costsheetItemCreatedOn: item.costsheetItemCreatedOn,
            costsheetItemUpdatedOn: item.costsheetItemUpdatedOn,
            costsheetItemReturnQuantity: item.costsheetItemReturnQuantity,
            costsheetItemReturnedQuantity: item.costsheetItemReturnedQuantity,
            // purchaseitemSubTotal:item.
            itemreturnAmount: (item.csReturnItemUnitcost * item.csReturnItemQuantity).toFixed(2),
            costsheetItemReturnTotalVAT: (item.csReturnItemVAT * item.csReturnItemQuantity).toFixed(2),
            purchaseitemTotalcost: [item.costsheetItemUnitcost * item.costsheetItemQuantity],
            // puchaseItemDetails: rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder != null ? rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseItems[index] : [],
          });
          item.costsheetItemAveragePrice = item.noofPurchases > 0 ? (item.costsheetItemLandedCost + (item.costsheetItemsId.itemasterAverageprice * item.costsheetItemsId.iteminventoryStockQuantity)) / (item.costsheetItemsId.iteminventoryStockQuantity + item.costsheetItemQuantity).toFixed(2) : (item.costsheetItemLandedCost / item.costsheetItemQuantity).toFixed(2);
        });
        console.log(this.costItems);
        this.costSheetForm.patchValue({
          costsheetItems: this.costItems,
          costsheetReturnItems: this.costItems
        });
        this.expenseList = [];
        rData.data.costsheetReturnCostSheet.costsheetExpenses.forEach((expense: any) => {
          this.expenseList.push({
            expenseTypeName: expense.csexpenseType.expenseTypeName,
            csexpenseCost: expense.csexpenseCost,
            csexpenseType: expense.csexpenseType,
            action: 'Delete'
          });
        });
        this.getAllUserList();
      }
    });
  }

  setSalesmanName() {
    const salesmanId = this.costSheetForm.get('costSheetSalesmanId')?.value;
    const requestedId = this.costSheetForm.get('costsheetReturnCreatedBy')?.value;
    const matchedUser = this.userList.find((user: any) => user.userId === salesmanId);
    const approvalRequested = this.userList.find((user: any) => user.userId === requestedId);
    if (matchedUser || approvalRequested) {
      this.costSheetForm.patchValue({
        salesName: matchedUser ? matchedUser.userName : "",
        costsheetReturnCreatedByDetails: approvalRequested ? approvalRequested.userName : "-",
        costsheetReturnApprovedBy: this.userList.find((user: any) => user.userId == this.userId)
      });
    }
  }

  UpdateApprovalData(status: any, rejectReason: any) {
    this.is_btn_active = true;
    const totalPurchasedQuantity = this.costItems.reduce((acc, control) => {
      const amountValue = parseFloat(control.csReturnPurchaseQuantity);
      return acc + amountValue;
    }, 0);
    const totalReturnedQuantity = this.costItems.reduce((acc, control) => {
      const amountValue = parseFloat(control.csReturnTotalReturnedQuantity) + parseFloat(control.csReturnItemQuantity);
      return acc + amountValue;
    }, 0);
    if (status == 2) {
      this.costSheetForm.patchValue({ costsheetReturnStatus: 4, approvalcsStatus: status, approvalcsRejectReason: rejectReason })
    } else {
      if (totalPurchasedQuantity == totalReturnedQuantity)
        this.costSheetForm.patchValue({ costsheetReturnStatus: 3, approvalcsStatus: status });
      else this.costSheetForm.patchValue({ costsheetReturnStatus: 2, approvalcsStatus: status });
    }
    this.service.costsheet_return_approvalcreation(this.costSheetForm.value).subscribe((rData: any) => {
      if (rData.statusCode == 200 && rData.status === 'Success') {
        if (status == 2) {
          this.appService.createToast('Cost Sheet Return Approval Rejected Successfully', 'success');
        } else {
          this.appService.createToast('Cost Sheet Return Approval Approved Successfully', 'success');
        }
        this.router.navigate(['/access-module/settings/admin-approvals/admin-approvals-list/2']);
      } else if (rData.statusCode == 201) {
        this.appService.createToast('Stock quantity exceeds. Please check the Item Stock before approval', 'error');
        this.is_btn_active = false;
      } else if (rData.statusCode == 202) {
        this.appService.createToast('Cost Sheet return Details updated by another admin', 'warning');
        this.is_btn_active = false;
      }
    });
  }

  onDiscard() {
    this.router.navigate(['/access-module/settings/admin-approvals/admin-approvals-list/2']);
  }

  async ApprovalReject() {
    const { value: text } = await Swal.fire({
      input: "textarea",
      inputLabel: "Reject Reason",
      inputPlaceholder: "Type your reject reason here...",
      inputAttributes: {
        "aria-label": "Type your reject reason here"
      },
      showCancelButton: true
    });
    if (text) {
      this.UpdateApprovalData(2, text);
    }
  }

  getSubTotal(item: any): number {
    const quantity = item.csReturnPurchaseQuantity;
    const unitCost = item.csReturnPurchaseUnitcost;
    const subTotal = quantity * unitCost;
    return parseFloat(subTotal.toFixed(2));
  }

  changeServer(data: any) {
    this.filteredParams.page = data.current_page;
    this.filteredParams.size = data.pagesize;
    this.togglePurchasePreviousHistoryModal(data);
  }

  togglePurchasePreviousHistoryModal(item: any): void {
    this.tab = 'purchase';
    this.selectedItem = item;
    this.poHistory = true;
    this.service.getItem_transaction_details_by_masterId({
      "itemMasterId": item.costsheetItemsId.itemMaster.itemasterId,
      "companyId": this.costSheetForm.value.companyId,
      "page": this.filteredParams.page - 1,
      "size": this.filteredParams.size
    }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.poHistory = false;
        const purchaseHistory = rData.data.purchaseHistory;
        const saleHistory = rData.data.saleHistory;
        this.totalRowsPO = rData.data.purchaseHistory.totalElements;
        this.purchaseHistoryList = purchaseHistory.content.map((item: any) => {
          return {
            ...item,
            supplierName: item.costsheetPurchaseOrder.purchaseorderSupplier ?
              this.toCamelCase(item.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName) : 'Unknown Supplier',
            costsheetNumber: this.capitalize(item.costsheetNumber),
            costsheetUpdatedOn: this.formatDate(item.costsheetUpdatedOn),
          };
        });
        this.totalRowsSO = rData.data.saleHistory.totalElements;
        this.salesHistoryList = saleHistory.content.map((saleitem: any) => {
          const salesItemNetprice = (saleitem.salesItems[0].salesitemQuantity && saleitem.salesItems[0].salesitemUnitcost) ?
            (Number(saleitem.salesItems[0].salesitemUnitcost) * Number(saleitem.salesItems[0].salesitemQuantity)) : 0.00
          return {
            ...saleitem,
            customerName: saleitem.salesorderCustomer.customerContactName ?
              this.toCamelCase(saleitem.salesorderCustomer.customerContactName) : this.toCamelCase(saleitem.salesorderCustomer.customerCompanyName),
            salesorderInvoiceDate: this.formatDate(saleitem.salesorderInvoiceDate),
            salesItemQuantity: saleitem.salesItems[0].salesitemQuantity ? (saleitem.salesItems[0].salesitemQuantity).toFixed(2) : '0.00',
            salesItemUnitprice: saleitem.salesItems[0].salesitemUnitcost ? (saleitem.salesItems[0].salesitemUnitcost).toFixed(2) : '0.00',
            salesItemNetprice: (salesItemNetprice).toFixed(2)
          };
        });
        if (item.costsheetItemsId.itemMaster.itemasterAverageprice) {
          const filteredRow = this.salesMarginData.find((row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
            row.marginType === 1 &&
            item.costsheetItemsId.itemMaster.itemasterAverageprice >= row.marginLimitStart &&
            item.costsheetItemsId.itemMaster.itemasterAverageprice <= row.marginLimitEnd
          );
          if (filteredRow) {
            this.salesMargin = filteredRow.marginSales;
          } else {
            this.salesMargin = '0';
          }
        }
        this.presentStock = rData.data.totalStock;
        this.newStock = this.presentStock - item.csReturnItemQuantity;
        this.presentAvgcost = item.costsheetItemsId.itemMaster.itemasterAverageprice.toFixed(2);
        this.newAvgcost = parseFloat((((item.costsheetItemsId.itemMaster.itemasterAverageprice * this.presentStock) -
          (parseFloat(item.costsheetItemLandedCost) * item.purchaseitemQuantity)) / (this.presentStock - item.purchaseitemQuantity)).toFixed(2));
        this.presentRSP = ((item.costsheetItemsId.itemMaster.itemasterAverageprice) * (parseFloat(this.salesMargin) / 100) + (item.costsheetItemsId.itemMaster.itemasterAverageprice)).toFixed(2);
        this.newRSP = ((this.newAvgcost) * (parseFloat(this.salesMargin) / 100) + this.newAvgcost).toFixed(2);
        this.partnumber = item.purchaseorderitem;
        this.partName = item.itemasterName;
        this.brandname = item.purchaseitembrand;
        this.typename = item.costsheetItemsId.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueCode;
        this.PreviousHistoryModal.open();
      } else {
        this.appService.createToast('Cant fetch details', 'danger');
      }
    });
  }

  togglePurchaseDetailsModal(item: any) {
    this.selectedPO = item;
    // this.selectedPO.approvalapproval_costsheetId.costsheetItems.forEach((item: any, index: number) => {
    //   this.costItems.push({
    //     costsheetItemId: item.costsheetItemId,
    //     purchaseorderitemId: item.costsheetItemsId.iteminventoryId,
    //     purchaseorderitem: item.costsheetItemsId.itemasterNumber,
    //     purchaseitembrand: item.costsheetItemsId.itemasterBrandId.brandName,
    //     purchaseitemValueId: [item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueId],
    //     purchaseitemValue: item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueContent,
    //     purchaseitemQuantity: item.costsheetItemQuantity,
    //     costsheetItemQuantity: item.costsheetItemQuantity,
    //     purchaseitemUnitcost: (item.costsheetItemUnitcost).toFixed(2),
    //     costsheetItemUnitcost: item.costsheetItemUnitcost,
    //     costsheetItemLandedCost: item.costsheetItemLandedCost,
    //     currentAveragePrice: item.costsheetItemsId.itemasterAverageprice,
    //     costsheetItemAveragePrice: item.noofPurchases > 0 ? (item.costsheetItemLandedCost + (item.costsheetItemsId.itemasterAverageprice * item.costsheetItemsId.itemInventoryDetails[0].iteminventoryStockQuantity)) / (item.costsheetItemsId.itemInventoryDetails[0].iteminventoryStockQuantity + item.costsheetItemQuantity).toFixed(2) : (item.costsheetItemLandedCost / item.costsheetItemQuantity).toFixed(2),
    //     purchaseitemVAT: (item.costsheetItemVAT).toFixed(2),
    //     amount: ((item.costsheetItemUnitcost * item.costsheetItemQuantity) + parseFloat(item.costsheetItemVAT)).toFixed(2),
    //     costsheetItemsId: item.costsheetItemsId,
    //     costsheetItemCreatedOn: item.costsheetItemCreatedOn,
    //     costsheetItemUpdatedOn: item.costsheetItemUpdatedOn,
    //   });
    //   item.costsheetItemAveragePrice = item.noofPurchases > 0 ? (item.costsheetItemLandedCost + (item.costsheetItemsId.itemasterAverageprice * item.costsheetItemsId.itemInventoryDetails[0].iteminventoryStockQuantity)) / (item.costsheetItemsId.itemInventoryDetails[0].iteminventoryStockQuantity + item.costsheetItemQuantity).toFixed(2) : (item.costsheetItemLandedCost / item.costsheetItemQuantity).toFixed(2);
    // });
    this.PurchaseDetailsModal.open();
  }

  changeTab(tabName: any) {
    this.tab = tabName;
    if (tabName == 'sales') {
      this.service.getItem_salesHistory({ "itemId": this.selectedItem.costsheetItemsId.iteminventoryId }).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          if (rData.data.length > 0) {
            this.salesHistoryList = rData.data.map((item: any) => {
              const validItems = item.salesItems.filter((costItem: any) => costItem !== null);
              // this.averagePrice = this.averagePrice + validItems[0]?.costsheetItemsId.itemasterAverageprice || 0;
              return {
                ...item,
                customerName: item.salesorderCustomer.customerContactName ? item.salesorderCustomer.customerContactName : item.salesorderCustomer.customerCompanyName,
                salesorderInvoiceDate: this.formatDate(item.salesorderInvoiceDate),
                salesItemQuantity: validItems[0]?.salesitemQuantity || 0,
                salesItemUnitprice: validItems[0]?.salesitemUnitcost || 0,
                salesItemNetprice: validItems[0]?.salesitemUnitcost * validItems[0]?.salesitemQuantity || 0,
              };
            });
            // const sortedArray = this.salesHistoryList.sort((a, b) => new Date(b.salesorderUpdatedOn).getTime() - new Date(a.salesorderUpdatedOn).getTime());
            //   // this.lastPurchaseCost = sortedArray[0].costsheetItems.filter((costItem: any) => costItem !== null)[0].costsheetItemUnitcost.toFixed(2);
            //   // this.averagePrice = this.averagePrice/this.purchaseHistoryList.length
          }
        }
        // this.presentStock = item.costsheetItemsId.itemInventoryDetails[0].iteminventoryStockQuantity;
        // this.newStock = item.costsheetItemQuantity + item.costsheetItemsId.itemInventoryDetails[0].iteminventoryStockQuantity;
        // this.presentAvgcost = item.costsheetItemsId.itemasterAverageprice.toFixed(2);
        // this.newAvgcost = item.costsheetItemAveragePrice ? parseFloat(item.costsheetItemAveragePrice).toFixed(2) : item.costsheetItemAveragePrice;
        // this.presentRSP = ((item.costsheetItemsId.itemasterAverageprice) * (parseFloat(this.saleMargin) / 100) + (item.costsheetItemsId.itemasterAverageprice)).toFixed(2);
        // this.newRSP = ((item.costsheetItemAveragePrice) * (parseFloat(this.saleMargin) / 100) + parseFloat(item.costsheetItemAveragePrice)).toFixed(2);
        // this.partnumber = item.purchaseorderitem;
        // this.brandname = item.purchaseitembrand;
        // this.typename = item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueCode;
      });
    }
  }
    getClassInfo(cls: string | null | undefined): ClassInfo {

  if (!cls) {
    return { icon: '⚪', label: 'Unclassified', color: 'transparent' };
  }

  const value = cls.toUpperCase();

  if (value === 'DEAD') {
    return { icon: '🔴', label: 'Dead / Exit Stock', color: '#ef4444' };
  }

  const green  = ['AF','BF','CF'];
  const yellow = ['AN','BN','CN'];
  const orange = ['AS','BS','CS'];

  if (green.includes(value)) {
    return { icon: '🟢', label: 'Core Stock', color: '#22c55e' };
  }

  if (yellow.includes(value)) {
    return { icon: '🟡', label: 'Controlled Stock', color: '#eab308' };
  }

  if (orange.includes(value)) {
    return { icon: '🟠', label: 'At-Risk Stock', color: '#f97316' };
  }

  return { icon: '⚪', label: 'Unclassified', color: 'transparent' };
}
}