import { Component, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-purchaseapproval',
  templateUrl: './purchaseapproval.component.html',
  styleUrls: ['./purchaseapproval.component.css'],
})

export class PurchaseapprovalComponent {

  @ViewChild('PreviousHistoryModal') PreviousHistoryModal !: ModalComponent;
  approvalId!: any;
  approvalForm!: FormGroup;
  purchasehistory: any = 1;
  purchaseTypes: any[] = [];
  purchaseHistoryList: any[] = [];
  salesHistoryList: any[] = [];
  attributeList: any[] = [];
  userList: any[] = [];
  search = '';
  presentStock = 0;
  newStock = 0;
  presentAvgcost = 0.0;
  newAvgcost = 0.0;
  presentRSP = 0.0;
  newRSP = '0.0';
  averagePrice = 0.00;
  tab: string = 'purchase';
  partnumber: string = '';
  itemName: string = '';
  brandname: string = '';
  typename: string = '';
  salesMargin: any = '0';
  salesMarginData: any = [];
  selectedItem: any;
  isLoading: boolean = true;
  purchaseSupplierCredit: string = '';
  pricestandardData: any;
  poHistory: boolean = false;
  totalRowsPO: number = 0;
  totalRowsSO: number = 0;

  filteredParams = {
    'page': 1,
    'size': 10,
  }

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
    { field: 'salesItemQuantity', title: 'Quantity', headerClass: 'rightHead', sort: false },
    { field: 'salesItemUnitprice', title: 'Unit Price', headerClass: 'rightHead', sort: false },
    { field: 'salesItemNetprice', title: 'Net Price', headerClass: 'rightHead', sort: false },
  ];

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    private router: Router,
    private route: ActivatedRoute,
    private appService: AppService,
    public itemasterService: ItemMasterService,
  ) {
  }

  ngOnInit(): void {
    this.getPurchaseTypes();
    this.getDatasForPurchase(-1);
    this.route.queryParams.subscribe(params => {
      this.approvalId = Number(atob(atob(params['param'])));
    });
    if (this.approvalId != 0) {
      this.getPurchaseApprovalDetailsById()
    }
    this.approvalForm = this.fb.group({
      approvalpoId: [''],
      companyName: [''],
      branchName: [''],
      supplierName: [''],
      isCustomer: [false],
      isSalesman: [false],
      isAdvancerequired: [false],
      customerName: [''],
      salesName: [''],
      approvalapproval_puchaseId: [Object],
      approvalpoStatus: ['0'],
      approvalpoApprovedBy: [Object],
      approvalpoCompany: [Object],
      purchaseorderId: [''],
      purchaseSupplierId: ['', [Validators.required]],
      purchaseorderSupplier: [Object],
      purchaseorderNumber: ['', [Validators.required]],
      purchaseSupplierContact: [''],
      purchaseSupplierCreditPeriod: [''],
      purchaseSupplierCreditAvailable: [''],
      purchaseSupplierEmail: [''],
      purchaseSupplierAddress: [''],
      purchaseorderSalesmanId: [''],
      purchaseCompanyId: ['', [Validators.required]],
      purchaseorderCompany: [Object],
      purchaseorderCurrency: [],
      purchaseBranchId: ['', [Validators.required]],
      purchaseorderBranch: [Object],
      purchaseorderNote: [''],
      purchaseorderStatus: [0],
      purchaseorderdeliveryDate: ['', [Validators.required]],
      purchaseorderdeliveryAddress: ['', [Validators.required]],
      purchaseorderReference: [''],
      purchaseorderDate: [''],
      purchaseorderTypeId: ['', [Validators.required]],
      purchaseorderType: [Object],
      purchaseorderTransactionType: [''],
      purchaseItems: this.fb.array([]),
      purchaseAttachments: [''],
      advancePercentage: [''],
      purchaseorderTotal: ['0.00'],
      purchaseorderDiscount: ['0.00'],
      purchaseorderVAT: ['0.00'],
      purchaseNetAmount: [0.00],
      purchaseAdvanceAmount: ['0.00'],
      purchaseorderTypeName: [''],
      approvalpoRejectReason: [''],
      purchaseorderRoundoff: ['0.00'],
      finalNetAmountView: ['0.00'],
      approvalpoCreatedBy: [''],
      approvalRequested: [''],
      approvalRequestedCreatedOn: ['']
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

  getStandardPriceParams(item: any): string {
    const purchaseorderStandard = item ? item : 0;
    let formatedtotal = this.formatPrice(Number(purchaseorderStandard), this.pricestandardData['priceStandardName'], false);
    return formatedtotal;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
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

  toCamelCase(value: string): string {
    return value
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  changeTab(tabName: any) {
    this.tab = tabName;
  }

  getDatasForPurchase(companyId: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.pricestandardData = rData.data.pricestandardData;
      }
    });
  }

  getSystemsettingsData($event: any) {
    this.service.sales_margin_list_by_companyId({ "companyId": $event }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        // this.salesMargin = rData.data.salesMargin !== null ? rData.data.salesMargin / 100 : 0;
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

  getLockedatributeList(companyId: any) {
    this.itemasterService.getLockedatributeList({ companyId: companyId }).subscribe((rdata: any) => {
      if (rdata.status == 'Success') {
        this.attributeList = rdata.data;
      }
    });
  }

  get purchaseItems(): FormArray {
    return this.approvalForm.get('purchaseItems') as FormArray;
  }

  getAllUserList() {
    this.service.get_user_list().subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.userList = rData.data;
        this.setSalesmanName();
      }
    });
  }

  getPurchaseApprovalDetailsById() {
    this.service.getAllPurchaseApprovalDetailsById({ approvalId: this.approvalId }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.getSystemsettingsData(rData.data.approvalpoCompany.companyId);
        this.getLockedatributeList(rData.data.approvalpoCompany.companyId);
        const purchaseNetAmount = parseFloat(
          (
            (rData.data.approvalapproval_puchaseId.purchaseorderTotal || 0) +
            (rData.data.approvalapproval_puchaseId.purchaseorderVAT || 0) -
            (rData.data.approvalapproval_puchaseId.purchaseorderDiscount || 0)
          ).toFixed(2)
        );
        const advancePercentage = parseFloat(
          rData.data.approvalapproval_puchaseId.purchaseorderType != null
            ? rData.data.approvalapproval_puchaseId.purchaseorderType.purchaseTypePercentage
            : 0
        );
        const purchaseAdvanceAmount = (purchaseNetAmount * (advancePercentage / 100));
        let finalAmount: number;
        if (rData.data.approvalapproval_puchaseId.purchaseorderRoundoff === null || rData.data.approvalapproval_puchaseId.purchaseorderRoundoff === '' || rData.data.approvalapproval_puchaseId.purchaseorderRoundoff === '0.00') {
          finalAmount = purchaseNetAmount;
        } else {
          finalAmount = purchaseNetAmount - rData.data.approvalapproval_puchaseId.purchaseorderRoundoff;
        }
        if (rData.data.approvalapproval_puchaseId.purchaseorderSupplier?.supplierIscreditallowed == true) {
          this.purchaseSupplierCredit = rData.data.approvalapproval_puchaseId.purchaseorderSupplier?.supplierCreditLReached == null ? rData.data.approvalapproval_puchaseId.purchaseorderSupplier?.supplierCreditLimit.toFixed(2) + " / " + rData.data.approvalapproval_puchaseId.purchaseorderSupplier?.supplierCreditLimit.toFixed(2) : (parseFloat(rData.data.approvalapproval_puchaseId.purchaseorderSupplier?.supplierCreditLimit) - parseFloat(rData.data.approvalapproval_puchaseId.purchaseorderSupplier?.supplierCreditLReached)).toFixed(2) + " / " + rData.data.approvalapproval_puchaseId.purchaseorderSupplier?.supplierCreditLimit.toFixed(2);
        } else {
          this.purchaseSupplierCredit = "Not Allowed";
        }
        this.approvalForm.patchValue({
          approvalpoId: rData.data.approvalpoId,
          approvalapproval_puchaseId: rData.data.approvalapproval_puchaseId,
          approvalpoStatus: rData.data.approvalpoStatus,
          approvalpoCreatedBy: rData.data.approvalpoCreatedBy,
          purchaseorderId: rData.data.approvalapproval_puchaseId.purchaseorderId,
          purchaseSupplierId: rData.data.approvalapproval_puchaseId.purchaseorderSupplier != null ? rData.data.approvalapproval_puchaseId.purchaseorderSupplier.supplierId : 1,
          purchaseorderSupplier: rData.data.approvalapproval_puchaseId.purchaseorderSupplier != null ? rData.data.approvalapproval_puchaseId.purchaseorderSupplier : "",
          supplierName: rData.data.approvalapproval_puchaseId.purchaseorderSupplier != null ? rData.data.approvalapproval_puchaseId.purchaseorderSupplier.supplierDisplayName : "",
          customerName: rData.data.approvalapproval_puchaseId.purchaseorderCustomer != null ? rData.data.approvalapproval_puchaseId.purchaseorderCustomer.customerCompanyName : "",
          purchaseorderNumber: rData.data.approvalapproval_puchaseId.purchaseorderNumber,
          purchaseSupplierContact: rData.data.approvalapproval_puchaseId.purchaseorderSupplier != null ? rData.data.approvalapproval_puchaseId.purchaseorderSupplier.supplierCountryCode + rData.data.approvalapproval_puchaseId.purchaseorderSupplier.supplierContactNumber : "",
          purchaseSupplierEmail: rData.data.approvalapproval_puchaseId.purchaseorderSupplier != null ? rData.data.approvalapproval_puchaseId.purchaseorderSupplier.supplierEmail : "",
          purchaseSupplierAddress: rData.data.approvalapproval_puchaseId.purchaseorderSupplier != null ? rData.data.approvalapproval_puchaseId.purchaseorderSupplier.supplierAddress[0].supplierAddressDetails : "",
          purchaseCompanyId: rData.data.approvalpoCompany.companyId,
          purchaseorderCompany: rData.data.approvalapproval_puchaseId.purchaseorderCompany,
          purchaseSupplierCreditPeriod: rData.data.approvalapproval_puchaseId.purchaseorderSupplier?.supplierPaymentTerms != null ? rData.data.approvalapproval_puchaseId.purchaseorderSupplier?.supplierPaymentTerms?.paymentTermsDueDays + " Days" : "-",
          purchaseSupplierCreditAvailable: this.purchaseSupplierCredit,
          purchaseorderSalesmanId: rData.data.approvalapproval_puchaseId.purchaseorderSalesmanId,
          isCustomer: rData.data.approvalapproval_puchaseId.purchaseorderType != null ? rData.data.approvalapproval_puchaseId.purchaseorderType.purchaseTypeIsCustomerFlag : "false",
          isSalesman: rData.data.approvalapproval_puchaseId.purchaseorderType != null ? rData.data.approvalapproval_puchaseId.purchaseorderType.purchaseTypeIsSalesFlag : "false",
          isAdvancerequired: rData.data.approvalapproval_puchaseId.purchaseorderType != null ? rData.data.approvalapproval_puchaseId.purchaseorderType.purchaseTypeIsAdvanceFlag : "false",
          advancePercentage: rData.data.approvalapproval_puchaseId.purchaseorderType != null ? rData.data.approvalapproval_puchaseId.purchaseorderType.purchaseTypePercentage : 0,
          approvalpoCompany: rData.data.approvalpoCompany,
          approvalpoRejectReason: rData.data.approvalpoRejectReason,
          companyName: rData.data.approvalpoCompany.companyName,
          branchName: rData.data.approvalapproval_puchaseId.purchaseorderBranch != null ? rData.data.approvalapproval_puchaseId.purchaseorderBranch.branchName : "",
          purchaseorderCurrency: rData.data.approvalapproval_puchaseId.purchaseorderCurrency,
          purchaseBranchId: rData.data.approvalapproval_puchaseId.purchaseorderBranch != null ? rData.data.approvalapproval_puchaseId.purchaseorderBranch.branchId : "",
          purchaseorderBranch: rData.data.approvalapproval_puchaseId.purchaseorderBranch != null ? rData.data.approvalapproval_puchaseId.purchaseorderBranch : "",
          purchaseorderNote: rData.data.approvalapproval_puchaseId.purchaseorderNote,
          purchaseorderdeliveryDate: this.formatDate(rData.data.approvalapproval_puchaseId.purchaseorderdeliveryDate),
          purchaseorderdeliveryAddress: rData.data.approvalapproval_puchaseId.purchaseorderdeliveryAddress,
          purchaseorderReference: rData.data.approvalapproval_puchaseId.purchaseorderReference,
          purchaseorderDate: this.formatDate(rData.data.approvalapproval_puchaseId.purchaseorderDate),
          purchaseorderTypeId: rData.data.approvalapproval_puchaseId.purchaseorderType != null ? rData.data.approvalapproval_puchaseId.purchaseorderType.purchaseTypeId : "",
          purchaseorderTypeName: rData.data.approvalapproval_puchaseId.purchaseorderType ? rData.data.approvalapproval_puchaseId.purchaseorderType.purchaseTypeName : "",
          purchaseorderType: rData.data.approvalapproval_puchaseId.purchaseorderType,
          purchaseorderTransactionType: rData.data.approvalapproval_puchaseId.purchaseorderTransactionType != null ? rData.data.approvalapproval_puchaseId.purchaseorderTransactionType == 0 ? "Credit" : "Cash" : "",
          purchaseorderTotal: rData.data.approvalapproval_puchaseId.purchaseorderTotal.toFixed(2),
          purchaseorderDiscount: (rData.data.approvalapproval_puchaseId.purchaseorderDiscount).toFixed(2),
          purchaseorderVAT: (rData.data.approvalapproval_puchaseId.purchaseorderVAT).toFixed(2),
          approvalRequestedCreatedOn: (rData.data.approvalpoCreatedOn),
          purchaseNetAmount: (
            (rData.data.approvalapproval_puchaseId.purchaseorderTotal || 0) +
            (rData.data.approvalapproval_puchaseId.purchaseorderVAT || 0) -
            (rData.data.approvalapproval_puchaseId.purchaseorderDiscount || 0)
          ).toFixed(2),
          purchaseAdvanceAmount: (purchaseAdvanceAmount).toFixed(2),
          purchaseorderRoundoff: rData.data.approvalapproval_puchaseId.purchaseorderRoundoff,
          finalNetAmountView: finalAmount.toFixed(2)
        });
        rData.data.approvalapproval_puchaseId.purchaseItems.forEach((item: { purchaseitemId: any; purchaseItems: any; purchaseorderitemId: any; purchaseitemQuantity: any; purchaseitemUnitcost: any; purchaseitemVAT: any; purchaseitemCreatedBy: any; purchaseitemCreatedOn: any; purchaseitemUpdatedBy: any; purchaseitemUpdatedOn: any; purchaseitemdeleteFlag: any; }) => {
          if (!item.purchaseitemdeleteFlag) {
            this.purchaseItems.push(this.fb.group({
              purchaseitemId: [item.purchaseitemId],
              purchaseorderitem: [item.purchaseorderitemId.itemasterNumber],
              purchaseitembrand: [item.purchaseorderitemId.itemasterBrandId.brandName],
              purchaseitemValueId: [item.purchaseorderitemId.itemAttribute[0].itemattributeValueId.attributevalueId],
              purchaseorderitemId: [item.purchaseorderitemId],
              purchaseitemQuantity: [item.purchaseitemQuantity, Validators.required],
              purchaseitemUnitcost: [(item.purchaseitemUnitcost.toFixed(2)), Validators.required],
              purchaseitemVAT: [item.purchaseitemVAT.toFixed(2)],
              subTotal: [(item.purchaseitemUnitcost * item.purchaseitemQuantity).toFixed(2)],
              amount: [((item.purchaseitemUnitcost * item.purchaseitemQuantity) + parseFloat(item.purchaseitemVAT)).toFixed(2)],
              purchaseitemCreatedBy: [item.purchaseitemCreatedBy],
              purchaseitemCreatedOn: [item.purchaseitemCreatedOn],
              purchaseitemUpdatedBy: [item.purchaseitemUpdatedBy],
              purchaseitemUpdatedOn: [item.purchaseitemUpdatedOn],
              purchaseitemdeleteFlag: [item.purchaseitemdeleteFlag],
              purchaseorderitemName: [item.purchaseorderitemId.itemasterName]
            }));
          }
        });
        this.getAllUserList();
      }
    });
  }

  setSalesmanName() {
    const salesmanId = this.approvalForm.get('purchaseorderSalesmanId')?.value;
    const requestedId = this.approvalForm.get('approvalpoCreatedBy')?.value;
    const matchedUser = this.userList.find((user: any) => user.userId === salesmanId);
    const approvalRequested = this.userList.find((user: any) => user.userId === requestedId);
    if (matchedUser || approvalRequested) {
      this.approvalForm.patchValue({
        salesName: matchedUser ? matchedUser.userName : "",
        approvalRequested: approvalRequested ? approvalRequested.userName : ""
      });
    }
  }

  UpdateApprovalData(status: any, rejectReason: any) {
    if (status == 2) {
      this.approvalForm.patchValue({ purchaseorderStatus: 3, approvalpoStatus: status, approvalpoRejectReason: rejectReason });
    } else {
      this.approvalForm.patchValue({ purchaseorderStatus: 2, approvalpoStatus: status });
    }
    this.service.purchase_order_approvalcreation(this.approvalForm.value).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        if (status == 2) {
          this.appService.createToast('Purchase Order Approval Rejected Successfully', 'success');
        } else {
          this.appService.createToast('Purchase Order Approval Approved Successfully', 'success');
        }
        this.router.navigate(['/access-module/settings/admin-approvals/admin-approvals-list/0']);
      }
    });
  }

  onDiscard() {
    this.router.navigate(['/access-module/settings/admin-approvals/admin-approvals-list/0']);
  }

  changeServer(data: any) {
    this.filteredParams.page = data.current_page;
    this.filteredParams.size = data.pagesize;
    this.togglePreviousHistoryModal(data, 0);
  }

  togglePreviousHistoryModal(item: any, index: number): void {
    this.selectedItem = item.value;
    this.tab = 'purchase';
    this.isLoading = true;
    this.purchaseHistoryList = [];
    this.salesHistoryList = [];
    this.service.getItem_transaction_details_by_masterId({
      "itemMasterId": item.value.purchaseorderitemId.itemasterId,
      "companyId": this.approvalForm.value.purchaseCompanyId,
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
            supplierName: item.costsheetPurchaseOrder.purchaseorderSupplier ? this.toCamelCase(item.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierDisplayName) : 'Unknown Supplier',
            costsheetNumber: this.capitalize(item.costsheetNumber),
            costsheetUpdatedOn: this.formatDate(item.costsheetUpdatedOn),
          };
        });
        this.totalRowsSO = rData.data.saleHistory.totalElements;
        this.salesHistoryList = saleHistory.content.map((item1: any) => {
          return {
            ...item1,
            customerName: item1.salesorderCustomer.customerContactName ?
              this.toCamelCase(item1.salesorderCustomer.customerContactName) : this.toCamelCase(item1.salesorderCustomer.customerCompanyName),
            salesorderInvoiceDate: this.formatDate(item1.salesorderInvoiceDate)
          };
        });
        this.isLoading = false;
        if (item.value.purchaseorderitemId.itemasterAverageprice) {
          const filteredRow = this.salesMarginData.find((row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
            row.marginType === 1 &&
            item.value.purchaseorderitemId.itemasterAverageprice >= row.marginLimitStart &&
            item.value.purchaseorderitemId.itemasterAverageprice <= row.marginLimitEnd
          );
          if (filteredRow) {
            this.salesMargin = filteredRow.marginSales;
          } else {
            this.salesMargin = '0';
          }
        }
        this.presentStock = rData.data.totalStock;
        this.newStock = this.presentStock + item.value.purchaseitemQuantity;
        this.presentAvgcost = item.value.purchaseorderitemId.itemasterAverageprice.toFixed(2);
        this.newAvgcost = parseFloat((((item.value.purchaseorderitemId.itemasterAverageprice * this.presentStock) +
          (item.value.purchaseitemUnitcost * item.value.purchaseitemQuantity)) / (this.presentStock + item.value.purchaseitemQuantity)).toFixed(2));
        this.presentRSP = ((item.value.purchaseorderitemId.itemasterAverageprice) * (parseFloat(this.salesMargin) / 100) + (item.value.purchaseorderitemId.itemasterAverageprice)).toFixed(2);
        this.newRSP = ((this.newAvgcost) * (parseFloat(this.salesMargin) / 100) + this.newAvgcost).toFixed(2);
        this.partnumber = item.value.purchaseorderitem;
        this.itemName = item.value.purchaseorderitemName;
        this.brandname = item.value.purchaseitembrand;
        this.typename = item.value.purchaseorderitemId.itemAttribute[0].itemattributeValueId.attributevalueCode;
        this.PreviousHistoryModal.open();
      } else {
        this.isLoading = false;
        this.appService.createToast('Cant fetch details', 'danger');
      }
    });
  }

  async ApprovalReject() {
    const { value: text } = await Swal.fire({
      input: "textarea",
      inputLabel: "Reject Reason",
      inputPlaceholder: "Type your reject reason here...",
      inputAttributes: {
        "aria-label": "Type your reject reason here"
      },
      showCancelButton: true,
      cancelButtonText: "DISCARD",
      confirmButtonText: "REJECT",
      preConfirm: (inputValue) => {
        if (!inputValue) {
          Swal.showValidationMessage("Reject reason is required");
          return false;
        }
        return inputValue;
      }
    });
    if (text) {
      this.UpdateApprovalData(2, text);
    }
  }
}