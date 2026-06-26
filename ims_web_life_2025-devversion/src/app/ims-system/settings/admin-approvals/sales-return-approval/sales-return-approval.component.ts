import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-sales-return-approval',
  templateUrl: './sales-return-approval.component.html',
  styleUrls: ['./sales-return-approval.component.css']
})

export class SalesReturnApprovalComponent implements OnInit {

  @ViewChild('PreviousHistoryModal') PreviousHistoryModal !: ModalComponent;
  salesReturnApprovalForm!: FormGroup;
  salesReturnId!: any;
  salesMargin: any = 0;
  salesMarginData: any = [];
  presentStock = 0;
  newStock = 0;
  presentAvgcost = 0.0;
  newAvgcost = 0.0;
  presentRSP = 0.0;
  newRSP = '0.0';
  vat: string = '0';
  averagePrice = 0.00;
  salesItems: any[] = [];
  tab: string = 'purchase';
  partnumber: string = '';
  partName: string = '';
  brandname: string = '';
  typename: string = '';
  selectedItem: any;
  purchaseHistoryList: any[] = [];
  salesHistoryList: any[] = [];
  search: string = '';
  customerUtilizedCredit: any;
  customerAvailableCredit: any;
  customerCreditLimit: any;
  poHistory: boolean = false;
  totalRowsPO: number = 0;
  totalRowsSO: number = 0;

  filteredParams = {
    'page': 1,
    'size': 10,
  }

  salescols = [
    { field: 'partNumber', title: 'Item Number' },
    { field: 'partName', title: 'Item Name' },
    { field: 'brandName', title: 'Brand' },
    { field: 'typeName', title: 'Type' },
    { field: 'quantity', title: 'Quantity', template: 'purchaseitemQuantity', headerClass: 'justify-start' },
    { field: 'subTotal', title: 'Total Cost', template: 'subTotal', headerClass: 'justify-start' },
    { field: 'TotalVat', title: 'Total VAT', template: 'TotalVat', headerClass: 'justify-start' },
    { field: 'NetAmount', title: 'Total Net Amount', template: 'NetAmount', headerClass: 'justify-start' },
    { field: 'salesItemReturnedQuantity', title: 'Returned Quantity', template: 'salesItemReturnedQuantity', headerClass: 'justify-start' },
    { field: 'salesReturnItemQuantity', title: 'Current Return Quantity', template: 'salesReturnItemQuantity', headerClass: 'justify-start' },
    { field: 'itemreturnAmount', title: 'Total Return Amount', template: 'itemreturnAmount', headerClass: 'justify-start' },
    { field: 'itemreturnVat', title: 'Total Return VAT', template: 'itemreturnVat', headerClass: 'justify-start' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  purchaseHistorycols: any[] = [
    { field: 'supplierName', title: 'Vendor Name' },
    { field: 'costsheetNumber', title: 'Cost-Sheet No' },
    { field: 'costsheetUpdatedOn', title: 'Stock Date' },
    { field: 'costsheetItemQuantity', title: 'Qty' },
    { field: 'costsheetItemLandedCost', title: 'Landed Cost' },
    { field: 'itemasterAverageprice', title: 'Average Cost' },
  ];

  salesHistorycols: any[] = [
    { field: 'salesorderInvoiceNumber', title: 'Invoice Number' },
    { field: 'salesorderInvoiceDate', title: 'Sale Date' },
    { field: 'customerName', title: 'Customer Name' },
    { field: 'salesItemQuantity', title: 'Quantity' },
    { field: 'salesItemUnitprice', title: 'Unit Price' },
    { field: 'salesItemNetprice', title: 'Net Price' },
  ];

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    public itemasterService: ItemMasterService,
    private route: ActivatedRoute,
    private appService: AppService,
    private router: Router,
  ) {
    this.salesReturnApprovalForm = this.fb.group({
      salesReturnId: [''],
      salesReturnNumber: [''],
      salesReturnSalesOrder: [Object],
      salesReturnBranch: [Object],
      salesReturnItems: [Object],
      salesReturnDate: [''],
      salesReturnStatus: [''],
      salesReturnApprovedBy: [Object],
      salesReturnNote: [''],
      salesReturnRejectReason: [''],
      salesReturnTotal: [''],
      salesReturnVAT: [''],
      salesReturnCreatedBy: [''],
      salesReturnCreatedOn: [''],
      salesReturnUpdatedBy: [''],
      salesReturnUpdatedOn: [''],
      salesReturndeleteFlag: [false],
      customerName: [''],
      contactNumber: [''],
      customerContactEmail: [''],
      customerAddress: [''],
      customerType: [''],
      customerTaxNumber: [''],
      salesorderType: [''],
      customerIscredit: [false],
      customerCreditLReached: [''],
      customerCreditLimit: [''],
      salesReturnNetTotal: [''],
      salesorderCompanyId: ['0'],
      salescreatedBy: [Object],
      salescreatedByuser: [''],
      salescreatedOn: ['']
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.salesReturnId = Number(atob(atob(params['param'])));
    });
    if (this.salesReturnId != 0) {
      this.getSalesOrderApprovalDetailsById()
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

  toCamelCase(value: string): string {
    return value
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }capitalize(input: string): string {
    return input.charAt(0).toUpperCase() + input.slice(1);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  changeServer(data: any) {
    this.filteredParams.page = data.current_page;
    this.filteredParams.size = data.pagesize;
    this.togglePurchasePreviousHistoryModal(data);
  }

  getDatasForPurchase(companyId: any, customer: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.getCustomerCreditDetails(customer, rData.data.pricestandardData)
      }
    });
  }

  getSalesOrderApprovalDetailsById() {
    this.service.getSalesOrderApprovalDetailsById({ salesReturnId: this.salesReturnId }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.getTaxingDetailsbycompanyId(rData.data.salesReturnSalesOrder.salesorderCompany.companyId);
        this.getDatasForPurchase(rData.data.salesReturnSalesOrder.salesorderCompany.companyId, rData.data.salesReturnSalesOrder.salesorderCustomer);
        this.salesReturnApprovalForm.patchValue({
          salesReturnId: rData.data.salesReturnId,
          salesReturnNumber: rData.data.salesReturnNumber,
          salesReturnSalesOrder: rData.data.salesReturnSalesOrder,
          salesReturnBranch: rData.data.salesReturnBranch,
          salesReturnItems: rData.data.salesReturnItems,
          salesReturnDate: rData.data.salesReturnDate,
          salesReturnStatus: rData.data.salesReturnStatus,
          salesReturnApprovedBy: rData.data.salesReturnApprovedBy,
          salesReturnNote: rData.data.salesReturnNote,
          salesReturnRejectReason: rData.data.salesReturnRejectReason,
          salesReturnTotal: rData.data.salesReturnTotal,
          salesReturnVAT: rData.data.salesReturnVAT,
          salesReturnCreatedBy: rData.data.salesReturnCreatedBy,
          salesReturnCreatedOn: rData.data.salesReturnCreatedOn,
          salesReturnUpdatedBy: rData.data.salesReturnUpdatedBy,
          salesReturnUpdatedOn: rData.data.salesReturnUpdatedOn,
          salesReturndeleteFlag: false,
          customerName: rData.data.salesReturnSalesOrder.salesorderCustomer.customerCompanyName ? rData.data.salesReturnSalesOrder.salesorderCustomer.customerCompanyName : rData.data.salesReturnSalesOrder.salesorderCustomer.customerContactName,
          contactNumber: rData.data.salesReturnSalesOrder.salesorderCustomer.customerCountryCode + " " + rData.data.salesReturnSalesOrder.salesorderCustomer.customerContactNumber,
          customerContactEmail: rData.data.salesReturnSalesOrder.salesorderCustomer.customerContactEmail,
          customerAddress: rData.data.salesReturnSalesOrder.salesorderCustomer.customerAddress ? rData.data.salesReturnSalesOrder.salesorderCustomer.customerAddress[0]?.custAddressDetails : "",
          customerType: rData.data.salesReturnSalesOrder.salesorderCustomer.customerType,
          customerTaxNumber: rData.data.salesReturnSalesOrder.salesorderCustomer.customerTaxNumber,
          salesorderType: rData.data.salesReturnSalesOrder.salesorderType,
          customerIscredit: rData.data.salesReturnSalesOrder.salesorderCustomer.customerIscredit,
          customerCreditLReached: rData.data.salesReturnSalesOrder.salesorderCustomer.customerCreditLReached,
          customerCreditLimit: rData.data.salesReturnSalesOrder.salesorderCustomer.customerCreditLimit,
          salesReturnNetTotal: (rData.data.salesReturnTotal + rData.data.salesReturnVAT).toFixed(2),
          salesorderCompanyId: rData.data.salesReturnSalesOrder.salesorderCompany.companyId,
          salescreatedBy: rData.data.salescreatedBy,
          salescreatedByuser: rData.data.salescreatedBy ? (rData.data.salescreatedBy.userName) : '-',
          salescreatedOn: rData.data.salesReturnCreatedOn,
        });
        rData.data.salesReturnItems.forEach((item: any, index: number) => {
          this.salesItems.push({
            salesReturnItemId: item.salesReturnItemId,
            salesReturnItems: item.salesReturnItems,
            salesReturnItemsId: item.salesReturnItemsId,
            salesItemReturnedQuantity: item.salesItemReturnedQuantity,
            salesReturnItemQuantity: item.salesReturnItemQuantity,
            salesReturnItemUnitcost: item.salesReturnItemUnitcost,
            salesReturnItemVAT: item.salesReturnItemVAT,
            salesReturnItemAveragetcost: item.salesReturnItemAveragetcost,
            salesReturnItemCreatedOn: item.salesReturnItemCreatedOn,
            salesReturnItemUpdatedBy: item.salesReturnItemUpdatedBy,
            salesReturnItemUpdatedOn: item.salesReturnItemUpdatedOn,
            salesReturnItemdeleteFlag: false,
            partNumber: item.salesReturnItemsId.itemMaster.itemasterNumber,
            partName: this.toUpperCase(item.salesReturnItemsId.itemMaster.itemasterName),
            brandName: this.toUpperCase(item.salesReturnItemsId.itemMaster.itemasterBrandId.brandName),
            typeName: this.toUpperCase(item.salesReturnItemsId.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueContent),
            quantity: item.salesItemQuantity,
            unitCost: item.salesItemUnitcost,
            subTotal: (item.salesItemQuantity * item.salesItemUnitcost).toFixed(2),
            TotalVat: (item.salesItemQuantity * item.salesnItemVAT).toFixed(2),
            NetAmount: ((item.salesItemUnitcost + item.salesnItemVAT) * item.salesItemQuantity).toFixed(2),
            itemreturnAmount: (item.salesReturnItemUnitcost).toFixed(2),
            itemreturnVat: (item.salesReturnItemVAT).toFixed(2),
          });
        });
        this.salesReturnApprovalForm.patchValue({
          salesReturnItems: this.salesItems,
        });
      }
    });
  }

  getTaxingDetailsbycompanyId($event: any) {
    this.service.get_taxing_scheme_by_company({ "companyId": $event }).subscribe((rData) => {
      if (rData.status == "Success") {
        // this.taxvat = rData.data.taxingRate
        this.vat = rData.data.taxingRate ? rData.data.taxingRate : 0.00;
        this.service.sales_margin_list_by_companyId({ "companyId": $event }).subscribe((rData: any) => {
          if (rData.status == "Success") {
            this.salesMarginData = rData.data;
          }
        });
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
      showCancelButton: true
    });
    if (text) {
      this.saveSalesOrderReturnApproval(2, text);
    }
  }

  saveSalesOrderReturnApproval(status: any, rejectReason: any) {
    const totalPurchasedQuantity = this.salesItems.reduce((acc, control) => {
      const amountValue = parseFloat(control.quantity);
      return acc + amountValue;
    }, 0);
    const totalReturnedQuantity = this.salesItems.reduce((acc, control) => {
      const amountValue = parseFloat(control.salesItemReturnedQuantity) + parseFloat(control.salesReturnItemQuantity);
      return acc + amountValue;
    }, 0);
    if (status == 2) {
      this.salesReturnApprovalForm.patchValue({ salesReturnStatus: 4, approvalcsStatus: status, approvalcsRejectReason: rejectReason })
    } else {
      if (totalPurchasedQuantity == totalReturnedQuantity)
        this.salesReturnApprovalForm.patchValue({ salesReturnStatus: 3, approvalcsStatus: status });
      else this.salesReturnApprovalForm.patchValue({ salesReturnStatus: 2, approvalcsStatus: status });
    }
    this.service.sales_return_approvalcreation(this.salesReturnApprovalForm.value).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        if (status == 2) {
          this.appService.createToast('Sales Order Approval Rejected Successfully', 'success');
        } else {
          this.appService.createToast('Sales Order Approval Approved Successfully', 'success');
        }
        this.router.navigate(['/access-module/settings/admin-approvals/admin-approvals-list/4']);
      }
    });
  }

  getSubTotal(item: any): number {
    const quantity = item.salesReturnItemQuantity;
    const unitCost = item.salesReturnItemUnitcost;
    const subTotal = quantity * unitCost;
    return parseFloat(subTotal.toFixed(2));
  }

  togglePurchasePreviousHistoryModal(item: any): void {
    this.tab = 'purchase';
    this.selectedItem = item;
    this.poHistory = true;
    this.service.getItem_transaction_details_by_masterId({
      "itemMasterId": item.salesReturnItemsId.itemMaster.itemasterId,
      "companyId": this.salesReturnApprovalForm.value.salesorderCompanyId,
      "page": this.filteredParams.page - 1,
      "size": this.filteredParams.size
    }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.poHistory = false;
        const purchaseHistory = rData.data.purchaseHistory;
        const saleHistory = rData.data.saleHistory;
        this.totalRowsPO = rData.data.purchaseHistory.totalElements;
        this.purchaseHistoryList = purchaseHistory.content.map((item: any) => {
          const validItems = (item.costsheetItems || []).filter((costItem: any) => costItem !== null);
          if (validItems.length > 0) {
            this.averagePrice = this.averagePrice + (validItems[0]?.costsheetItemsId.itemasterAverageprice || 0);
          }
          return {
            ...item,
            supplierName: item.costsheetPurchaseOrder.purchaseorderSupplier ?
              this.toCamelCase(item.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName) : 'Unknown Supplier',
            costsheetNumber: this.capitalize(item.costsheetNumber),
            costsheetUpdatedOn: this.formatDate(item.costsheetUpdatedOn),
            costsheetItemQuantity: validItems[0]?.costsheetItemQuantity || 0,
            costsheetItemLandedCost: validItems[0]?.costsheetItemLandedCost || 0,
            itemasterAverageprice: validItems[0]?.costsheetItemsId.itemasterAverageprice || 0,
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
        if (item.salesReturnItemsId.itemMaster.itemasterAverageprice) {
          const filteredRow = this.salesMarginData.find((row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
            row.marginType === 1 &&
            item.salesReturnItemsId.itemMaster.itemasterAverageprice >= row.marginLimitStart &&
            item.salesReturnItemsId.itemMaster.itemasterAverageprice <= row.marginLimitEnd
          );
          if (filteredRow) {
            this.salesMargin = filteredRow.marginSales;
          } else {
            this.salesMargin = '0';
          }
        }
        this.presentStock = rData.data.totalStock;
        this.newStock = this.presentStock + item.salesReturnItemQuantity;
        this.presentAvgcost = item.salesReturnItemsId.itemMaster.itemasterAverageprice.toFixed(2);
        this.newAvgcost = item.salesReturnItemsId.itemMaster.itemasterAverageprice.toFixed(2);
        this.presentRSP = ((item.salesReturnItemsId.itemMaster.itemasterAverageprice) * (parseFloat(this.salesMargin) / 100) + (item.salesReturnItemsId.itemMaster.itemasterAverageprice)).toFixed(2);
        this.newRSP = ((item.salesReturnItemsId.itemMaster.itemasterAverageprice) * (parseFloat(this.salesMargin) / 100) + (item.salesReturnItemsId.itemMaster.itemasterAverageprice)).toFixed(2);
        this.partnumber = item.partNumber;
        this.partName = item.partName;
        this.brandname = item.brandName;
        this.typename = item.salesReturnItemsId.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueCode;
        this.PreviousHistoryModal.open();
      } else {
        this.appService.createToast('Cant fetch details', 'danger');
      }
    });
  }

  changeTab(tabName: any) {
    this.tab = tabName;
    if (tabName == 'sales') {
      this.service.getItem_salesHistory({ "itemId": this.selectedItem.salesReturnItemsId.iteminventoryId }).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          if (rData.data.length > 0) {
            this.salesHistoryList = rData.data.map((item: any) => {
              const validItems = item.salesItems.filter((costItem: any) => costItem !== null);
              return {
                ...item,
                customerName: item.salesorderCustomer.customerContactName ? item.salesorderCustomer.customerContactName : item.salesorderCustomer.customerCompanyName,
                salesorderInvoiceDate: this.formatDate(item.salesorderInvoiceDate),
                salesItemQuantity: validItems[0]?.salesitemQuantity || 0,
                salesItemUnitprice: validItems[0]?.salesitemUnitcost || 0,
                salesItemNetprice: validItems[0]?.salesitemUnitcost * validItems[0]?.salesitemQuantity || 0,
              };
            });
          }
        }
      });
    }
  }

  onDiscard() {
    this.router.navigate(['/access-module/settings/admin-approvals/admin-approvals-list/4']);
  }

  getCustomerCreditDetails(selectedCustomer: any, pricestandardData: any) {
    this.customerUtilizedCredit = selectedCustomer.customerCreditLReached == null ?
      ((0).toFixed(2)) :
      (pricestandardData ?
        this.formatPrice(Number((selectedCustomer.customerCreditLReached).toFixed(2)), pricestandardData['priceStandardName'], false) :
        ((selectedCustomer.customerCreditLReached).toFixed(2)))
    const customerAvailableCredit = (parseFloat(selectedCustomer.customerCreditLimit) - parseFloat(selectedCustomer.customerCreditLReached)).toFixed(2)
    this.customerAvailableCredit = selectedCustomer.customerCreditLReached == null ?
      (this.formatPrice(Number((selectedCustomer.customerCreditLimit).toFixed(2)), pricestandardData['priceStandardName'], false)) :
      (pricestandardData ?
        this.formatPrice(Number(customerAvailableCredit), pricestandardData['priceStandardName'], false) :
        (customerAvailableCredit))
    this.customerCreditLimit =
      (pricestandardData ?
        this.formatPrice((selectedCustomer.customerCreditLimit).toFixed(2), pricestandardData['priceStandardName'], false) :
        (selectedCustomer.customerCreditLimit).toFixed(2))
  }
}