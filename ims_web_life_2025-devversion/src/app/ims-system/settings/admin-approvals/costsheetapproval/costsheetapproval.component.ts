import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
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
  selector: 'app-costsheetapproval',
  templateUrl: './costsheetapproval.component.html',
  styleUrls: ['./costsheetapproval.component.css']
})

export class CostsheetapprovalComponent {

  @ViewChild('PreviousHistoryModal') PreviousHistoryModal !: ModalComponent;
  @ViewChild('PurchaseDetailsModal') PurchaseDetailsModal !: ModalComponent;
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
  vendorCreditBalance: any;
  vendorCreditLimit: any;
  vendorCreditReached: any;
  is_btn_active: boolean = false;
  poHistory: boolean = false;
  totalRowsPO: number = 0;
  totalRowsSO: number = 0;
  isLoading: boolean = true;
  filteredParams = {
    'page': 1,
    'size': 10,
  }

  columns = [
    { label: 'Item Number' },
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
    { field: 'unitPrice', title: 'Unit Price', headerClass: 'rightHead', sort: false },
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
    { field: 'purchaseorderitem', title: 'Part Number' },
    { field: 'purchaseitembrand', title: 'Brand' },
    { field: 'purchaseitemValue', title: 'Type' },
    { field: 'purchaseitemQuantity', title: 'Quantity', template: 'purchaseitemQuantity', headerClass: 'justify-start' },
    { field: 'purchaseitemUnitcost', title: 'Unit Price', template: 'purchaseitemUnitcost', headerClass: 'justify-start' },
    { field: 'purchaseitemSubTotal', title: 'Sub Total', template: 'purchaseitemSubTotal', headerClass: 'justify-start' },
    { field: 'purchaseitemVAT', title: 'VAT', template: 'purchaseitemVAT', headerClass: 'justify-start' },
    { field: 'amount', title: 'Total', template: 'amount', headerClass: 'justify-start' },
    { field: 'landingCost', title: 'Landing Cost', template: 'landingCost', headerClass: 'justify-start' },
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
    private appService: AppService
  ) {
  }

  ngOnInit(): void {
    this.getPurchaseTypes();
    this.getAllUserList();
    this.getDatasForPurchase(-1);
    this.route.queryParams.subscribe(params => {
      this.approvalId = Number(atob(atob(params['param'])));
    });
    if (this.approvalId != 0) {
      this.getCostsheetApprovalDetailsById()
    }
    this.costSheetForm = this.fb.group({
      approvalcsId: [''],
      costsheetId: [''],
      isCustomer: [false],
      isSalesman: [false],
      isAdvancerequired: [false],
      customerName: [''],
      companyName: [''],
      salesName: [''],
      approvalapproval_costsheetId: [Object],
      approvalcsStatus: [0],
      approvalcsCreatedOn: [''],
      purchaseorderId: [''],
      costSheetSalesmanId: [''],
      costsheetPurchaseOrder: [Object],
      costsheetSupplierInvoiceNumber: ['', [Validators.required]],
      costsheetSupplierInvoiceDate: ['', [Validators.required]],
      costsheetNumber: [''],
      costsheetTransactionType: [''],
      costsheetSupplierCreditPeriod: [''],
      costsheetSupplierCreditAvailable: [''],
      costsheetItems: [Object],
      costsheetNote: [''],
      costsheetTotal: ['0.00'],
      costsheetDiscount: ['0.00'],
      costsheetVAT: ['0.00'],
      costsheetNetAmount: ['0.00'],
      purchaseAdvanceAmount: ['0.00'],
      totalPurchaseCost: ['0.00'],
      advancePercentage: [''],
      supplierName: [''],
      companyname: [''],
      branchName: [''],
      supplierCountryCode: [''],
      supplierContactNumber: [''],
      supplierEmail: [''],
      purchaseorderNumber: [''],
      purchaseorderType: [''],
      purchaseorderReference: [''],
      costsheetStatus: [0],
      branchDetails: [Object],
      expenseTotal: [''],
      approvalcsRejectReason: [''],
      companyId: [''],
      purchaseorderRoundoff: ['0.00'],
      finalNetAmountView: ['0.00'],
      approvalcsCreatedByDetails: [''],
      approvalcsCreatedBy: [''],
      approvalcsCreatedByOn: ['']
    });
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

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  capitalize(userName: string): string {
    return userName.charAt(0).toUpperCase() + userName.slice(1);
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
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

  getStandardPriceParams(item: any): string {
    const purchaseorderStandard = item ? item : 0;
    let formatedtotal = this.formatPrice(Number(purchaseorderStandard), this.pricestandardData['priceStandardName'], false);
    return formatedtotal;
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
    this.service.getAllCostsheetApprovalDetailsById({ approvalId: this.approvalId }).subscribe((rData: any) => {
      this.getTaxingSchemeBycompanyId(rData.data.approvalcsCompany.companyId);
      this.getSystemsettingsData(rData.data.approvalcsCompany.companyId);
      const purchaseNetAmount = parseFloat(
        (
          (rData.data.approvalapproval_costsheetId.costsheetTotal || 0) +
          (rData.data.approvalapproval_costsheetId.costsheetVAT || 0) -
          (rData.data.approvalapproval_costsheetId.costsheetDiscount || 0)
        ).toFixed(2)
      );
      const advancePercentage = parseFloat(
        rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder != null
          ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderType.purchaseTypePercentage
          : 0
      );
      const purchaseAdvanceAmount = (purchaseNetAmount * (advancePercentage / 100));
      if (rData.status == "Success") {
        const totalExpenses = rData.data.approvalapproval_costsheetId.costsheetExpenses.reduce((total: number, expense: any) => {
          return total + expense.csexpenseCost;
        }, 0);
        let finalAmount: number;
        if (rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderRoundoff === null || rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderRoundoff === '' || rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderRoundoff === '0.00') {
          finalAmount = purchaseNetAmount + totalExpenses;
        } else {
          finalAmount = purchaseNetAmount + rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderRoundoff + totalExpenses;
        }
        if (rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier?.supplierIscreditallowed == true) {
          this.purchaseSupplierCredit = rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLReached == null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit.toFixed(2) + " / " + rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit.toFixed(2) : (parseFloat(rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit) - parseFloat(rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLReached)).toFixed(2) + " / " + rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit.toFixed(2);
        } else {
          this.purchaseSupplierCredit = "Not Allowed";
        }
        this.vendorCreditReached = rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLReached == null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLReached : 0;
        this.vendorCreditLimit = rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit == null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit : 0;
        // this.vendorCreditBalance = vendorCreditLimit - vendorCreditLReached;
        this.costSheetForm.patchValue({
          isCustomer: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderType.purchaseTypeIsCustomerFlag : "false",
          isSalesman: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderType.purchaseTypeIsSalesFlag : "false",
          isAdvancerequired: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderType.purchaseTypeIsAdvanceFlag : "false",
          advancePercentage: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderType.purchaseTypePercentage : 0,
          approvalcsId: rData.data.approvalcsId,
          approvalcsStatus: rData.data.approvalcsStatus,
          approvalapproval_costsheetId: rData.data.approvalapproval_costsheetId,
          approvalcsCreatedOn: rData.data.approvalcsCreatedOn,
          approvalcsCreatedBy: rData.data.approvalcsCreatedBy,
          costsheetId: rData.data.approvalapproval_costsheetId.costsheetId,
          purchaseorderId: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderId : "",
          branchName: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderBranch.branchName : "",
          companyName: rData.data.approvalcsCompany != null ? rData.data.approvalcsCompany.companyName : "-",
          customerName: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderCustomer != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderCustomer.customerCompanyName : "",
          costSheetSalesmanId: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSalesmanId,
          costsheetPurchaseOrder: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder,
          costsheetSupplierInvoiceNumber: rData.data.approvalapproval_costsheetId.costsheetSupplierInvoiceNumber,
          costsheetSupplierInvoiceDate: rData.data.approvalapproval_costsheetId.costsheetSupplierInvoiceDate,
          costsheetNumber: rData.data.approvalapproval_costsheetId.costsheetNumber,
          costsheetSupplierCreditPeriod: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierPaymentTerms != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierPaymentTerms.paymentTermsDueDays + " Days" : "-",
          costsheetTransactionType: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder?.purchaseorderTransactionType,
          costsheetSupplierCreditAvailable: this.purchaseSupplierCredit,
          costsheetNote: rData.data.approvalapproval_costsheetId.costsheetNote,
          costsheetTotal: (rData.data.approvalapproval_costsheetId.costsheetTotal).toFixed(2),
          costsheetDiscount: rData.data.approvalapproval_costsheetId.costsheetDiscount ? (rData.data.approvalapproval_costsheetId.costsheetDiscount).toFixed(2) : 0.00,
          costsheetVAT: (rData.data.approvalapproval_costsheetId.costsheetVAT).toFixed(2),
          expenseTotal: (totalExpenses).toFixed(2),
          costsheetNetAmount: ((rData.data.approvalapproval_costsheetId.costsheetTotal || 0) + (rData.data.approvalapproval_costsheetId.costsheetVAT || 0) + (totalExpenses || 0) - (rData.data.approvalapproval_costsheetId.costsheetDiscount || 0)).toFixed(2),
          totalPurchaseCost: (rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderTotal || 0) + (rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderVAT || 0) - (rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderDiscount || 0),
          supplierName: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName : "",
          supplierCountryCode: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier.supplierCountryCode : "+971",
          supplierContactNumber: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier.supplierContactNumber : "",
          supplierEmail: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier.supplierEmail : "",
          purchaseorderNumber: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder != null ? this.capitalize(rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderNumber) : "",
          purchaseorderType: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderType != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderType.purchaseTypeName : "",
          purchaseorderReference: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderReference,
          branchDetails: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderBranch,
          approvalcsRejectReason: rData.data.approvalcsRejectReason,
          purchaseAdvanceAmount: (purchaseAdvanceAmount).toFixed(2),
          companyId: rData.data.approvalcsCompany.companyId,
          purchaseorderRoundoff: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderRoundoff,
          finalNetAmountView: finalAmount.toFixed(2),
          approvalcsCreatedByOn: rData.data.approvalcsCreatedOn
        });
        rData.data.approvalapproval_costsheetId.costsheetItems.forEach((item: any, index: number) => {
          this.costItems.push({
            costsheetItemId: item.costsheetItemId,
            purchaseorderitemId: item.costsheetItemsId.iteminventoryId,
            purchaseorderitem: this.toUpperCase(item.costsheetItemsId.itemasterNumber),
            purchaseitembrand: item.costsheetItemsId.itemasterBrandId.brandName,
            purchaseitemValueId: [item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueId],
            purchaseitemValue: item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueContent,
            purchaseitemQuantity: item.costsheetItemQuantity,
            costsheetItemQuantity: item.costsheetItemQuantity,
            costsheetItemUnit: item.costsheetItemsId.itemasterUnitId.unitCode,
            purchaseitemUnitcost: (item.costsheetItemUnitcost).toFixed(2),
            costsheetItemUnitcost: item.costsheetItemUnitcost,
            costsheetItemLandedCost: item.costsheetItemLandedCost,
            currentAveragePrice: item.costsheetItemsId.itemasterAverageprice != null ? (item.costsheetItemsId?.itemasterAverageprice).toFixed(2) : (0).toFixed(2),
            costsheetItemIsle: item.costsheetItemIsle ? this.toUpperCase(item.costsheetItemIsle) : '',
            costsheetItemRack: item.costsheetItemRack ? item.costsheetItemRack : '',
            costsheetItemAveragePrice: item.costsheetItemsId.itemasterAverageprice != null && item.noofPurchases > 0 ? ((item.costsheetItemLandedCost * item.costsheetItemQuantity) + (item.costsheetItemsId.itemasterAverageprice * item.costsheetItemsId.itemInventoryDetails[0]?.iteminventoryStockQuantity)) / (item.costsheetItemsId.itemInventoryDetails[0]?.iteminventoryStockQuantity + item.costsheetItemQuantity).toFixed(2) : (item.costsheetItemLandedCost).toFixed(2),
            purchaseitemVAT: (item.costsheetItemVAT).toFixed(2),
            amount: ((item.costsheetItemUnitcost * item.costsheetItemQuantity) + parseFloat(item.costsheetItemVAT)).toFixed(2),
            costsheetItemsId: item.costsheetItemsId,
            costsheetItemCreatedOn: item.costsheetItemCreatedOn,
            costsheetItemUpdatedOn: item.costsheetItemUpdatedOn,
            noofPurchases:item.noofPurchases,
            // puchaseItemDetails: rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder != null ? rData.data.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseItems[index] : [],
            // previousStock: item.costsheetItemsId.itemInventoryDetails.reduce((sum: any, item: any) => {
            //   return sum + (item.iteminventoryStockQuantity || 0);
            // }, 0),
            previousStock:item.costsheetItemsId?.itemStockQuantity
          });
          item.costsheetItemAveragePrice = item.noofPurchases > 0 ? ((item.costsheetItemLandedCost * item.costsheetItemQuantity) + (item.costsheetItemsId.itemasterAverageprice * item.costsheetItemsId.itemInventoryDetails[0]?.iteminventoryStockQuantity)) / (item.costsheetItemsId.itemInventoryDetails[0]?.iteminventoryStockQuantity + item.costsheetItemQuantity).toFixed(2) : (item.costsheetItemLandedCost).toFixed(2);
        });
        this.setSalesmanName();
        this.costSheetForm.patchValue({
          costsheetItems: this.costItems
        });
        this.expenseList = [];
        rData.data.approvalapproval_costsheetId.costsheetExpenses.forEach((expense: any) => {
          this.expenseList.push({
            expenseTypeName: expense.csexpenseType.expenseTypeName,
            csexpenseCost: expense.csexpenseCost,
            csexpenseType: expense.csexpenseType,
            action: 'Delete'
          });
        });
      }
    });
  }

  setSalesmanName() {
    const salesmanId = this.costSheetForm.get('costSheetSalesmanId')?.value;
    const requestedId = this.costSheetForm.get('approvalcsCreatedBy')?.value;
    const matchedUser = this.userList.find((user: any) => user.userId === salesmanId);
    const approvalRequested = this.userList.find((user: any) => user.userId === requestedId);
    if (matchedUser || approvalRequested) {
      this.costSheetForm.patchValue({
        salesName: matchedUser ? matchedUser.userName : "",
        approvalcsCreatedByDetails: approvalRequested ? approvalRequested.userName : ""
      });
    }
  }

  UpdateApprovalData(status: any, rejectReason: any) {
    this.is_btn_active = true
    if (status == 2) {
      this.costSheetForm.patchValue({ costshetStatus: 3, approvalcsStatus: status, approvalcsRejectReason: rejectReason })
    } else {
      this.costSheetForm.patchValue({ costshetStatus: 2, approvalcsStatus: status });
    }
    this.service.costsheet_approvalcreation(this.costSheetForm.value).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.is_btn_active = false
        if (status == 2) {
          this.appService.createToast('Cost Sheet Approval Rejected Successfully', 'success');
        } else {
          this.appService.createToast('Cost Sheet Approval Approved Successfully', 'success');
        }
        this.router.navigate(['/access-module/settings/admin-approvals/admin-approvals-list/1']);
      } else if (rData.status === 'Approved') {
        this.is_btn_active = false
        this.appService.createToast('Cost Sheet Approval Details updated by another admin.', 'warning');
        //this.router.navigate(['/access-module/settings/admin-approvals/admin-approvals-list/1']);
      }
    });
  }

  onDiscard() {
    this.router.navigate(['/access-module/settings/admin-approvals/admin-approvals-list/1']);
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
    const quantity = item.costsheetItemQuantity;
    const unitCost = item.costsheetItemUnitcost;
    const subTotal = quantity * unitCost;
    return parseFloat(subTotal.toFixed(2));
  }

  getSubTotalFormatted(item: any): number {
    return Number(this.getSubTotal(item).toFixed(2));
  }

  changeServer(data: any) {
    this.filteredParams.page = data.current_page;
    this.filteredParams.size = data.pagesize;
    this.togglePurchasePreviousHistoryModal(this.selectedItem);
  }

  togglePurchasePreviousHistoryModal(item: any): void {
    this.selectedItem = item;
    this.tab = 'purchase';
    this.purchaseHistoryList = [];
    this.salesHistoryList = [];
    console.log("----------item-------",item)
    this.PreviousHistoryModal.open();
    this.isLoading = true;
    this.service.getItem_transaction_details_by_masterId({
      "itemMasterId": item.costsheetItemsId.itemasterId,
      "companyId": this.costSheetForm.value.companyId,
      "page": this.filteredParams.page - 1,
      "size": this.filteredParams.size
    }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.poHistory = false;
        this.isLoading = false;
        const purchaseHistory = rData.data.purchaseHistory;
        const saleHistory = rData.data.saleHistory;
        this.totalRowsPO = rData.data.purchaseHistory.totalElements;
        this.purchaseHistoryList = purchaseHistory.content.map((item: any) => {
          return {
            ...item,
            supplierName: item.costsheetPurchaseOrder.purchaseorderSupplier ? this.toCamelCase(item.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName) : 'Unknown Supplier',
            costsheetNumber: this.capitalize(item.costsheetNumber),
            costsheetUpdatedOn: this.formatDate(item.costsheetApprovedDate),
            unitPrice:item?.costsheetItems[0]?.costsheetItemUnitcost
          };
        });
        this.totalRowsSO = rData.data.saleHistory.totalElements;
        this.salesHistoryList = saleHistory.content.map((item1: any) => {
          const salesItemNetprice = (item1.salesItems[0].salesitemQuantity && item1.salesItems[0].salesitemUnitcost) ?
            (Number(item1.salesItems[0].salesitemUnitcost) * Number(item1.salesItems[0].salesitemQuantity)) : 0.00
          return {
            ...item1,
            customerName: item1.salesorderCustomer.customerContactName ? this.toCamelCase(item1.salesorderCustomer.customerContactName) :
              this.toCamelCase(item1.salesorderCustomer.customerCompanyName),
            salesorderInvoiceDate: this.formatDate(item1.salesorderInvoiceDate),
            salesItemQuantity: item1.salesItems[0].salesitemQuantity ? (item1.salesItems[0].salesitemQuantity).toFixed(2) : '0.00',
            salesItemUnitprice: item1.salesItems[0].salesitemUnitcost ? (item1.salesItems[0].salesitemUnitcost).toFixed(2) : '0.00',
            salesItemNetprice: salesItemNetprice ? (salesItemNetprice).toFixed(2) : '0.00'
          };
        });
        if (item.costsheetItemsId.itemasterAverageprice) {
          const filteredRow = this.salesMarginData.find((row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
            row.marginType === 1 &&
            item.costsheetItemsId.itemasterAverageprice >= row.marginLimitStart &&
            item.costsheetItemsId.itemasterAverageprice <= row.marginLimitEnd
          );
          if (filteredRow) {
            this.salesMargin = filteredRow.marginSales;
          } else {
            this.salesMargin = '0';
          }
        }
        this.presentStock = rData.data.totalStock;
        this.newStock = this.presentStock + this.selectedItem.purchaseitemQuantity;
        this.presentAvgcost = this.selectedItem.costsheetItemsId.itemasterAverageprice ? this.selectedItem.costsheetItemsId.itemasterAverageprice.toFixed(2) : 0;
        this.newAvgcost = parseFloat((((item.costsheetItemsId.itemasterAverageprice * this.presentStock) +
          (item.costsheetItemLandedCost * item.purchaseitemQuantity)) / (this.presentStock + item.purchaseitemQuantity)).toFixed(2));
        this.presentRSP = ((item.costsheetItemsId.itemasterAverageprice) * (parseFloat(this.salesMargin) / 100) + (item.costsheetItemsId.itemasterAverageprice)).toFixed(2);
        this.newRSP = ((this.newAvgcost) * (parseFloat(this.salesMargin) / 100) + this.newAvgcost).toFixed(2);
        this.partnumber = item.costsheetItemsId.itemasterNumber;
        this.partName = item.costsheetItemsId.itemasterName;
        this.brandname = item.costsheetItemsId.itemasterBrandId.brandName;
        this.typename = item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueCode;
        
      } else {
        this.appService.createToast('Cant fetch details', 'danger');
      }
    });
  }

  togglePurchaseDetailsModal(item: any) {
    this.selectedPO = item;
    this.PurchaseDetailsModal.open();
  }

  changeTab(tabName: any) {
    this.tab = tabName;
    // if (tabName == 'sales') {
    //   this.service.getItem_salesHistory({ "itemId": this.selectedItem.costsheetItemsId.itemInventoryDetails[0].iteminventoryId }).subscribe((rData: any) => {
    //     if (rData.status === 'Success') {
    //       if (rData.data.length > 0) {
    //         this.salesHistoryList = rData.data.map((item: any) => {
    //           const validItems = item.salesItems.filter((costItem: any) => costItem !== null);
    //           // this.averagePrice = this.averagePrice + validItems[0]?.costsheetItemsId.itemasterAverageprice || 0;
    //           return {
    //             ...item,
    //             customerName: item.salesorderCustomer.customerContactName ? item.salesorderCustomer.customerContactName : item.salesorderCustomer.customerCompanyName,
    //             salesorderInvoiceDate: this.formatDate(item.salesorderInvoiceDate),
    //             salesItemQuantity: validItems[0]?.salesitemQuantity || 0,
    //             salesItemUnitprice: validItems[0]?.salesitemUnitcost || 0,
    //             salesItemNetprice: (validItems[0]?.salesitemUnitcost * validItems[0]?.salesitemQuantity).toFixed(2) || 0,
    //           };
    //         });
    //         // const sortedArray = this.salesHistoryList.sort((a, b) => new Date(b.salesorderUpdatedOn).getTime() - new Date(a.salesorderUpdatedOn).getTime());
    //         //   // this.lastPurchaseCost = sortedArray[0].costsheetItems.filter((costItem: any) => costItem !== null)[0].costsheetItemUnitcost.toFixed(2);
    //         //   // this.averagePrice = this.averagePrice/this.purchaseHistoryList.length
    //       }
    //     }
    //     // this.presentStock = item.costsheetItemsId.itemInventoryDetails[0].iteminventoryStockQuantity;
    //     // this.newStock = item.costsheetItemQuantity + item.costsheetItemsId.itemInventoryDetails[0].iteminventoryStockQuantity;
    //     // this.presentAvgcost = item.costsheetItemsId.itemasterAverageprice.toFixed(2);
    //     // console.log("----00----0---------", item)
    //     // this.newAvgcost = item.costsheetItemAveragePrice ? parseFloat(item.costsheetItemAveragePrice).toFixed(2) : item.costsheetItemAveragePrice;
    //     // this.presentRSP = ((item.costsheetItemsId.itemasterAverageprice) * (parseFloat(this.saleMargin) / 100) + (item.costsheetItemsId.itemasterAverageprice)).toFixed(2);
    //     // this.newRSP = ((item.costsheetItemAveragePrice) * (parseFloat(this.saleMargin) / 100) + parseFloat(item.costsheetItemAveragePrice)).toFixed(2);
    //     // this.partnumber = item.purchaseorderitem;
    //     // this.brandname = item.purchaseitembrand;
    //     // this.typename = item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueCode;
    //   });
    // }
  }

  get totalWithVAT(): number {
    const total = Number(this.costSheetForm.get('costsheetTotal')?.value) || 0;
    const vat = Number(this.costSheetForm.get('costsheetVAT')?.value) || 0;
    return total + vat;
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
}