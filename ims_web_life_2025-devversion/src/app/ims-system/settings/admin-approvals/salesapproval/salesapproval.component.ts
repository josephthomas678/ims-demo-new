import { Component, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { map } from 'rxjs';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

interface ClassInfo {
  icon: string;
  label: string;
  color: string;
}
@Component({
  selector: 'app-salesapproval',
  templateUrl: './salesapproval.component.html',
  styleUrls: ['./salesapproval.component.css']
})

export class SalesapprovalComponent {

  @ViewChild('PreviousHistoryModal') PreviousHistoryModal !: ModalComponent;
  approvalId!: any;
  approvalForm!: FormGroup;
  emailForm!: FormGroup;
  purchaseTypes: any[] = [];
  purchaseHistoryList: any[] = [];
  salesHistoryList: any[] = [];
  attributeList: any[] = [];
  search = '';
  presentStock = 0;
  newStock = 0;
  presentAvgcost = 0.0;
  newAvgcost = 0.0;
  presentRSP = 0.0;
  newRSP = '0.0';
  vat: string = '0';
  averagePrice = 0.00;
  LSPMargin: string = '0';
  tab: string = 'purchase';
  partnumber: string = '';
  partName: string = '';
  brandname: string = '';
  typename: string = '';
  brandList: any[] = [];
  multiContact: any;
  selectedItem: any;
  pricestandardData: any;
  customerUtilizedCredit: any;
  customerCreditLimit: any;
  customerAvailableCredit: any;
  salesMargin: any = '0';
  salesLSPMargin: any = 0;
  salesMarginData: any = [];
  addressList: any[] = [];
  companyList: any[] = [];
  totalGPAmount: any;
  soNumber: any;
  poHistory: boolean = false;
  totalRowsPO: number = 0;
  totalRowsSO: number = 0;
  customerIsInvoiceNeeded: boolean = false;
  userId: any;
  salesMan: any;
  roleName: any;
  userContact: any;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  userRoleLevel: number = 1;
  companyName: any;
  salesorderId: any;
  salesorderInvoiceNumber: any;
  emailFrommail: any;
  emailPassword: any;
  updatedEmailBody: any;

  emailBody = `
    Hello
    Greetings from Germanparts.ae
    PFA {{{sales_inv_number}}}
    Best Regards,
    {{{user_name}}} / {{{user_custom_designation}}}
    {{{user_custom_company_mail_id}}}
    {{{user_company}}}
    P : {{{user_phone}}}`;

  filteredParams = {
    'page': 1,
    'size': 10,
  }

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
    private router: Router,
    private route: ActivatedRoute,
    private appService: AppService,
    public itemasterService: ItemMasterService
  ) {
    this.approvalForm = this.fb.group({
      approvalsalesId: [''],
      approvalsales_salesId: [Object],
      approvalsalesStatus: [0],
      salesorderId: [''],
      salesorderInvoiceNumber: [''],
      salesorderCustomerId: ['', [Validators.required]],
      salesorderCustomer: this.fb.group({
        customerType: [null],
        customerTaxNumber: [''],
        customerCreditLimit: [null],
        customerCreditLReached: [null],
      }),
      customerName: [""],
      customerContactNumber: [""],
      customerContactEmail: [""],
      customerAddress: [""],
      salesorderInvoiceDate: ['', [Validators.required]],
      salesorderCompanyId: ['', [Validators.required]],
      salesorderCompany: [Object],
      companyName: [""],
      approvalsalesRejectReason: [''],
      salesorderBranchId: ['', [Validators.required]],
      branchName: [''],
      salesorderBranch: [Object],
      salesItems: this.fb.array([]),
      salesorderType: [{ value: '', disabled: true }],
      salesorderNote: [''],
      salesorderStatus: ['0'],
      salesorderTotal: ['0.00'],
      salesorderDiscount: ['0.00'],
      salesorderAmount: ['0.00'],
      salesorderVAT: ['0.00'],
      salesNetAmount: ['0.00'],
      approvalsalesCreatedByDetails: [''],
      approvalsalesCreatedOn: ['']
    });
    this.emailForm = this.fb.group({
      companyId: ['', [Validators.required]],
      emailTemplate: [[]],
      emailCustomerContacts: ['', [Validators.required]],
      emailFromName: ['', [Validators.required]],
      emailFrommail: ['', [Validators.required]],
      emailPassword: [''],
      emailCC: [''],
      emailBCC: ['', Validators.email],
      emailSubject: ['', [Validators.required]],
      emailBody: ['', [Validators.required]],
      pdfData: [Object],
      itemId: [''],
      isItemNumberAllowed: [false],
      isRemoveSpecialCharaAllowed: [false],
      isItemTypeAllowed: [false],
      isBrandAllowed: [false],
    });
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.emailForm.patchValue({
        companyId: this.selectedCompanyId
      });
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem('userCompanies') || '')));
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.emailForm.patchValue({
        companyId: this.selectedCompanyId.toString()
      });
    }
  }

  ngOnInit(): void {
    this.userId = atob(atob(atob(localStorage.getItem('userId') || '{}')));
    this.route.queryParams.subscribe(params => {
      this.approvalId = Number(atob(atob(params['param'])));
    });
    this.getUserDetails();
    if (this.approvalId != 0) {
      this.getDatasForPurchase(-1, null);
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

  capitalize(input: string): string {
    return input.charAt(0).toUpperCase() + input.slice(1);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  get salesItems(): FormArray {
    return this.approvalForm.get('salesItems') as FormArray;
  }

  getUserDetails() {
    this.service.get_user_details_by_id({ userId: this.userId }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.salesMan = rData.data.userName;
        this.roleName = rData.data.userRole.roleName;
        this.userContact = rData.data.userPhoneCode + rData.data.userPhone;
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

  getSalesApprovalDetailsById() {
    this.service.getAllSalesApprovalDetailsById({ approvalId: this.approvalId }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.getDatasForPurchase(rData.data.approvalsalesCompany.companyId, rData.data.approvalsales_salesId.salesorderCustomer);
        this.getTaxingSchemeBycompanyId(rData.data.approvalsalesCompany.companyId);
        this.soNumber = rData.data.approvalsales_salesId != null ? rData.data.approvalsales_salesId.salesorderNumber : "-";
        this.addressList = rData.data.approvalsales_salesId.salesorderCustomer.customerAddress[0];
        this.multiContact = rData.data.approvalsales_salesId.salesorderCustomerMultiContact
          ? rData.data.approvalsales_salesId.salesorderCustomerMultiContact
          : "";
        this.customerIsInvoiceNeeded = rData.data.approvalsales_salesId.salesorderCustomer.customerIsInvoiceNeeded;
        this.selectedCompanyId = rData.data.approvalsalesCompany.companyId;
        this.companyName = rData.data.approvalsalesCompany.companyName;
        this.salesorderId = rData.data.approvalsales_salesId.salesorderId;
        this.approvalForm.patchValue({
          approvalsalesId: rData.data.approvalsalesId,
          approvalsales_salesId: rData.data.approvalsales_salesId,
          approvalsalesStatus: rData.data.approvalsalesStatus,
          approvalsalesCreatedByDetails: rData.data.approvalsalesCreatedByDetails ? rData.data.approvalsalesCreatedByDetails : '-',
          approvalsalesCreatedOn: rData.data.approvalsalesCreatedOn,
          salesorderId: rData.data.approvalsales_salesId.salesorderId,
          salesorderCustomerId: rData.data.approvalsales_salesId.salesorderCustomer.customerId,
          salesorderCustomer: rData.data.approvalsales_salesId.salesorderCustomer,
          customerName: rData.data.approvalsales_salesId.salesorderCustomer.customerContactName ? rData.data.approvalsales_salesId.salesorderCustomer.customerContactName : rData.data.approvalsales_salesId.salesorderCustomer.customerCompanyName,
          salesorderInvoiceNumber: rData.data.approvalsales_salesId.salesorderInvoiceNumber,
          customerContactNumber: rData.data.approvalsales_salesId.salesorderCustomer.customerContactNumber,
          customerContactEmail: rData.data.approvalsales_salesId.salesorderCustomer.customerContactEmail,
          customerAddress: this.addressList,
          salesorderCompanyId: rData.data.approvalsalesCompany.companyId,
          salesorderCompany: rData.data.approvalsales_salesId.approvalsalesCompany,
          approvalsalesRejectReason: rData.data.approvalsalesRejectReason,
          companyName: rData.data.approvalsalesCompany.companyName,
          branchName: rData.data.approvalsales_salesId.salesorderBranch.branchName,
          salesorderBranchId: rData.data.approvalsales_salesId.salesorderBranch.branchId,
          salesorderBranch: rData.data.approvalsales_salesId.salesorderBranch,
          salesorderType: rData.data.approvalsales_salesId.salesorderType,
          salesorderNote: rData.data.approvalsales_salesId.salesorderNote,
          salesorderStatus: rData.data.approvalsales_salesId.salesorderStatus,
          salesorderTotal: (rData.data.approvalsales_salesId.salesorderTotal).toFixed(2),
          salesorderDiscount: (rData.data.approvalsales_salesId.salesorderDiscount).toFixed(2),
          salesorderAmount: rData.data.approvalsales_salesId.salesorderAmount,
          salesorderVAT: (rData.data.approvalsales_salesId.salesorderVAT).toFixed(2),
          salesNetAmount: (
            (rData.data.approvalsales_salesId.salesorderTotal || 0) +
            (rData.data.approvalsales_salesId.salesorderVAT || 0) -
            (rData.data.approvalsales_salesId.salesorderDiscount || 0)
          ).toFixed(2),
        });
        this.approvalForm.get('salesorderCustomer')?.setValue({
          customerType: rData.data.approvalsales_salesId.salesorderType,
          customerTaxNumber: rData.data.approvalsales_salesId.salesorderCustomer.customerTaxNumber,
          customerCreditLimit: rData.data.approvalsales_salesId.salesorderCustomer.customerCreditLimit,
          customerCreditLReached: rData.data.approvalsales_salesId.salesorderCustomer.customerCreditLReached,
          // Add other controls if necessary
        });
        this.totalGPAmount = 0;
        rData.data.approvalsales_salesId.salesItems.forEach((item: any, index: number) => {
          let LSPAvgcost = "0.00";
          let gpAmount = "0.00";
          let LSPprice = "0.00";
          if (item.salesitemAveragetcost) {
            item.itemasterAverageprice = parseFloat(item.salesitemAveragetcost);
            const filteredRow = this.salesMarginData.find((row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
              row.marginType === 1 &&
              item.salesitemAveragetcost >= row.marginLimitStart &&
              item.salesitemAveragetcost <= row.marginLimitEnd
            );
            const LSPfilteredRow = this.salesMarginData.find((row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
              row.marginType === 0 &&
              item.salesitemAveragetcost >= row.marginLimitStart &&
              item.salesitemAveragetcost <= row.marginLimitEnd
            );
            if (filteredRow) {
              this.salesMargin = filteredRow.marginSales;
            } else {
              this.salesMargin = 0;
            }
            if (LSPfilteredRow) {
              this.salesLSPMargin = LSPfilteredRow.marginSales;
            } else {
              this.salesLSPMargin = 0;
            }
            LSPAvgcost = (item.salesitemAveragetcost).toFixed(2);
            LSPprice = (parseFloat(LSPAvgcost) + (parseFloat(LSPAvgcost) * (parseFloat(this.salesLSPMargin) / 100))).toFixed(2);
            item.itemasterAverageprice = Number(parseFloat(item.itemasterAverageprice) + parseFloat(item.itemasterAverageprice) * parseFloat(this.salesLSPMargin) / 100).toFixed(2);
            let RSPprice = (parseFloat(LSPprice) + (parseFloat(LSPprice) * (parseFloat(this.salesMargin) / 100))).toFixed(2);
            let discountAmount = "0";
            if (rData.data.userDiscount > 0) {
              discountAmount = ((parseFloat(RSPprice) - parseFloat(LSPAvgcost)) * (rData.data.userDiscount) / 100).toFixed(2);
              LSPprice = (parseFloat(RSPprice) - parseFloat(discountAmount)).toFixed(2);
            }
            if (Number(rData.data.approvalsales_salesId.salesorderCustomer.customerDiscount) > 0) {
              LSPprice = (parseFloat(LSPprice) + (parseFloat(LSPprice) * (rData.data.approvalsales_salesId.salesorderCustomer.customerDiscount / 100))).toFixed(2);
            }
          }
          if (parseFloat(item.salesitemAveragetcost) > parseFloat(item.salesitemUnitcost)) {
            gpAmount = (-1 * ((parseFloat(item.salesitemAveragetcost) - parseFloat(item.salesitemUnitcost)) * parseFloat(item.salesitemQuantity))).toFixed(2)
          } else {
            gpAmount = ((parseFloat(item.salesitemUnitcost) - parseFloat(item.salesitemAveragetcost)) * parseFloat(item.salesitemQuantity)).toFixed(2);
          }
          this.totalGPAmount = parseFloat(this.totalGPAmount) + parseFloat(gpAmount);
          this.salesItems.push(this.fb.group({
            salesitemId: [item.salesitemId],
            salesitem: [item.salesitemitemmaster.itemMaster.itemasterNumber],
            salesitemName: [item.salesitemitemmaster.itemMaster.itemasterName],
            salesitembrand: [item.salesitemitemmaster.iteminventoryBrandId.brandId],
            salesitembrandName: [item.salesitemitemmaster.iteminventoryBrandId.brandName],
            salesitemtype: null,
            salesitemValueId: [item.salesitemitemmaster.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueId],
            salesitemitemmaster: [item.salesitemitemmaster],
            salesitemQuantity: [item.salesitemQuantity.toFixed(2), Validators.required],
            salesitemUnitcost: [item.salesitemUnitcost.toFixed(2), Validators.required],
            salesitemogUnitcost: [item.salesitemogUnitcost],
            salesitemAvgCost: [item.salesitemAveragetcost ? item.salesitemAveragetcost : "0.00"],
            LSPprice: [LSPprice ? LSPprice : "0.00"],
            salesitemVAT: [item.salesitemVAT.toFixed(2)],
            subTotal: [(item.salesitemUnitcost * item.salesitemQuantity).toFixed(2)],
            amount: [((item.salesitemUnitcost * item.salesitemQuantity) + item.salesitemVAT).toFixed(2)],
            gpAmount: gpAmount,
            salesitemCreatedBy: [item.salesitemCreatedBy],
            salesitemCreatedOn: [item.salesitemCreatedOn],
            salesitemUpdatedBy: [item.salesitemUpdatedBy],
            salesitemUpdatedOn: [item.salesitemUpdatedOn],
            salesitemdeleteFlag: [item.salesitemdeleteFlag],
            // isHighlightFlag: [parseFloat(item.salesitemAveragetcost) > parseFloat(item.salesitemUnitcost) ? true : false]
            isHighlightFlag: [parseFloat(gpAmount) < 0 ? 1 : parseFloat(LSPprice) > parseFloat(item.salesitemUnitcost) ? 2 : 3],
            itemClass:[item.salesitemitemmaster?.itemMaster?.itemasterStockClass]
          }));
        });
      }
    });
  }

  getItemDetails(itemasterId: any) {
    return this.itemasterService.getItemDetails({ itemasterId }).pipe(
      map((rData: any) => {
        if (rData.status == 'Success') {
          return rData.data;
        } else {
          return null;
        }
      })
    );
  }

  processSalesItem(itemMaster: any, index: number, type: boolean) {
    if (type) {
      const salesItems = this.approvalForm.get('salesItems') as FormArray;
      salesItems.at(index).patchValue({
        salesitemitemmaster: { iteminventoryId: "", itemMaster },
        salesitembrand: '',
      });
    }
    this.itemasterService.getItemBrandListByPartNumnber({ partNumber: itemMaster.itemasterNumber, companyId: this.approvalForm.value.salesorderCompanyId }).subscribe((rdata: any) => {
      if (rdata.status == 'Success') {
        this.brandList = rdata.data;
      }
    });
  }

  onDiscard() {
    this.router.navigate(['/access-module/settings/admin-approvals/admin-approvals-list/3']);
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

  UpdateApprovalData(status: any, rejectReason: any) {
    if (status == 2) {
      this.approvalForm.patchValue({ salesorderStatus: 3, approvalsalesStatus: status, approvalsalesRejectReason: rejectReason });
    } else {
      this.approvalForm.patchValue({ salesorderStatus: 2, approvalsalesStatus: status });
    }
    this.service.sales_order_approvalcreation(this.approvalForm.value).subscribe((rData: any) => {
      if (rData.statusCode == 200 && rData.status === 'Success') {
        this.salesorderInvoiceNumber = rData.data.approvalsales_salesId.salesorderInvoiceNumber;
        if (status == 2) {
          this.appService.createToast('Sales Order Approval Rejected Successfully', 'success');
        } else {
          if (this.customerIsInvoiceNeeded && this.multiContact?.customerContactEmail) {
            if (this.selectedCompanyId === "1") {
              this.emailFrommail = "sales@astraautoparts.com";
              this.emailPassword = "jjhywqfhvxpdqfdh";
              this.updatedEmailBody = this.emailBody
                .replace(/{{{sales_inv_number}}}/g, rData.data.salesorderInvoiceNumber)
                .replace(/{{{user_name}}} \/ {{{user_custom_designation}}}/g, `${this.salesMan} / ${this.roleName}`)
                .replace(/{{{user_custom_company_mail_id}}}/g, `sales@astraautoparts.com`)
                .replace(/{{{user_company}}}/g, this.companyName)
                .replace(/{{{user_phone}}}/g, this.userContact);
            } else if (this.selectedCompanyId === "2") {
              this.emailFrommail = "sales@germanparts.ae";
              this.emailPassword = "r95jUgMNN2P9";
              this.updatedEmailBody = this.emailBody
                .replace(/{{{sales_inv_number}}}/g, rData.data.salesorderInvoiceNumber)
                .replace(/{{{user_name}}} \/ {{{user_custom_designation}}}/g, `${this.salesMan} / ${this.roleName}`)
                .replace(/{{{user_custom_company_mail_id}}}/g, `sales@germanparts.ae`)
                .replace(/{{{user_company}}}/g, this.companyName)
                .replace(/{{{user_phone}}}/g, this.userContact);
            }
            this.emailForm.patchValue({
              emailCustomerContacts: [this.multiContact.customerContactEmail],
              emailBody: this.updatedEmailBody,
              emailFromName: this.companyName || "",
              emailFrommail: this.emailFrommail,
              emailPassword: this.emailPassword,
              emailSubject: `Invoice Id: ${this.salesorderInvoiceNumber}`,
              itemId: this.salesorderId,
              pdfData: {
                companyId: this.selectedCompanyId,
                orderId: this.salesorderId,
                printType: 1,
                isitemNumberFlag: true,
                isRemoveSpecialCharaAllowed: true,
                isbrandFlag: true,
                isitemTypeFlag: true,
              }
            });
            this.service.saleInvoiceEmail(this.emailForm.value).subscribe(
              async (rData: any) => {
                if (rData instanceof Blob) {
                  try {
                    const text = await rData.text();
                    rData = JSON.parse(text);
                  } catch (error) {
                    console.error("Error parsing Blob response:", error);
                    this.appService.createToast('E-Mail Send Failed', 'warning');
                    return;
                  }
                }
                if (rData?.statusCode === 200 && rData?.status?.toLowerCase() === 'success') {
                  this.appService.createToast('E-Mail Sent Successfully', 'success');
                } else {
                  this.appService.createToast('E-Mail Send Failed', 'warning');
                }
              },
              (error) => {
                console.error("API Error:", error);
                this.appService.createToast('E-Mail Send Failed', 'warning');
              }
            );
            this.appService.createToast('Sales Order Approval Approved Successfully', 'success');
          } else {
            // Only success toast, no email attempt
            this.appService.createToast('Sales Order Approval Approved Successfully', 'success');
          }
          // this.appService.createToast('Sales Order Approval Approved Successfully', 'success');
        }
        this.router.navigate(['/access-module/settings/admin-approvals/admin-approvals-list/3']);
      } else if (rData.statusCode == 201) {
        this.approvalForm.patchValue({ salesorderStatus: 1, approvalsalesStatus: 0 });
        this.appService.createToast('Stock quantity exceeds. Please check the Item Stock before Submit', 'error');
      } else if (rData.statusCode == 202) {
        this.approvalForm.patchValue({ salesorderStatus: 1, approvalsalesStatus: 0 });
        this.appService.createToast('Credit Limit Exceeds. Please check the Customer Credit before Submit', 'error');
      } else if (rData.statusCode == 203) {
        this.approvalForm.patchValue({ salesorderStatus: 1, approvalsalesStatus: 0 });
        this.appService.createToast('Sales Approval Details updated by another admin', 'warning');
      }
    });
  }

  togglePreviousHistoryModal(item: any, index: number, preserveTab: boolean = false): void {
    if (!preserveTab) {
      this.tab = 'purchase';
    }
    this.poHistory = true;
    this.selectedItem = item.value;
    this.service.getItem_transaction_details_by_masterId({
      "itemMasterId": item.value.salesitemitemmaster.itemMaster.itemasterId,
      "companyId": this.approvalForm.value.salesorderCompanyId,
      "page": this.filteredParams.page - 1,
      "size": this.filteredParams.size
    })
      .subscribe((rData: any) => {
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
          if (item.value.salesitemitemmaster.itemMaster.itemasterAverageprice) {
            const filteredRow = this.salesMarginData.find((row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
              row.marginType === 1 &&
              item.value.salesitemitemmaster.itemMaster.itemasterAverageprice >= row.marginLimitStart &&
              item.value.salesitemitemmaster.itemMaster.itemasterAverageprice <= row.marginLimitEnd
            );
            if (filteredRow) {
              this.salesMargin = filteredRow.marginSales;
            } else {
              this.salesMargin = '0';
            }
          }
          this.presentStock = rData.data.totalStock;
          this.newStock = this.presentStock - item.value.salesitemQuantity;
          this.presentAvgcost = item.value.salesitemitemmaster.itemMaster.itemasterAverageprice.toFixed(2);
          this.newAvgcost = item.value.salesitemitemmaster.itemMaster.itemasterAverageprice.toFixed(2);
          this.presentRSP = ((item.value.salesitemitemmaster.itemMaster.itemasterAverageprice) * (parseFloat(this.salesMargin) / 100) + (item.value.salesitemitemmaster.itemMaster.itemasterAverageprice)).toFixed(2);
          this.newRSP = ((item.value.salesitemitemmaster.itemMaster.itemasterAverageprice) * (parseFloat(this.salesMargin) / 100) + (item.value.salesitemitemmaster.itemMaster.itemasterAverageprice)).toFixed(2);
          this.partnumber = item.value.salesitem;
          this.partName = item.value.salesitemName;
          this.brandname = item.value.salesitembrandName;
          this.typename = item.value.salesitemitemmaster.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueCode;
          this.PreviousHistoryModal.open();
        } else {
          this.appService.createToast('Cant fetch details', 'danger');
        }
      });
  }

  changeTab(tabName: any) {
    this.tab = tabName;
    if (tabName == 'sales') {
      this.service.getItem_salesHistory({ "itemId": this.selectedItem.salesitemitemmaster.iteminventoryId }).subscribe((rData: any) => {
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

  // togglePurchasePreviousHistoryModal(item: any): void {
  //   this.tab = 'purchase';
  //   this.selectedItem = item;
  //   this.service.getItem_transaction_details_by_masterId({ "itemMasterId": item.costsheetItemsId.itemMaster.itemasterId, "companyId": this.approvalForm.value.salesordercompanyId }).subscribe((rData: any) => {
  //     if (rData.status === 'Success') {
  //       this.purchaseHistoryList = rData.data.purchaseHistory.map((item: any) => {
  //         return {
  //           ...item,
  //           supplierName: item.costsheetPurchaseOrder.purchaseorderSupplier ?
  //             this.toCamelCase(item.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName) : 'Unknown Supplier',
  //           costsheetNumber: this.capitalize(item.costsheetNumber),
  //           costsheetUpdatedOn: this.formatDate(item.costsheetUpdatedOn),
  //         };
  //       });
  //       this.salesHistoryList = rData.data.saleHistory.map((saleitem: any) => {
  //         const salesItemNetprice = (saleitem.salesItems[0].salesitemQuantity && saleitem.salesItems[0].salesitemUnitcost) ?
  //           (Number(saleitem.salesItems[0].salesitemUnitcost) * Number(saleitem.salesItems[0].salesitemQuantity)) : 0.00
  //         return {
  //           ...saleitem,
  //           customerName: saleitem.salesorderCustomer.customerContactName ?
  //             this.toCamelCase(saleitem.salesorderCustomer.customerContactName) : this.toCamelCase(saleitem.salesorderCustomer.customerCompanyName),
  //           salesorderInvoiceDate: this.formatDate(saleitem.salesorderInvoiceDate),
  //           salesItemQuantity: saleitem.salesItems[0].salesitemQuantity ? (saleitem.salesItems[0].salesitemQuantity).toFixed(2) : '0.00',
  //           salesItemUnitprice: saleitem.salesItems[0].salesitemUnitcost ? (saleitem.salesItems[0].salesitemUnitcost).toFixed(2) : '0.00',
  //           salesItemNetprice: (salesItemNetprice).toFixed(2)
  //         };
  //       });
  //       if (item.costsheetItemsId.itemMaster.itemasterAverageprice) {
  //         const filteredRow = this.salesMarginData.find((row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
  //           row.marginType === 1 &&
  //           item.costsheetItemsId.itemMaster.itemasterAverageprice >= row.marginLimitStart &&
  //           item.costsheetItemsId.itemMaster.itemasterAverageprice <= row.marginLimitEnd
  //         );
  //         if (filteredRow) {
  //           this.salesMargin = filteredRow.marginSales;
  //         } else {
  //           this.salesMargin = '0';
  //         }
  //       }
  //       this.presentStock = rData.data.totalStock;
  //       this.newStock = this.presentStock - item.csReturnItemQuantity;
  //       this.presentAvgcost = item.costsheetItemsId.itemMaster.itemasterAverageprice.toFixed(2);
  //       this.newAvgcost = parseFloat((((item.costsheetItemsId.itemMaster.itemasterAverageprice * this.presentStock) +
  //         (item.purchaseitemUnitcost * item.purchaseitemQuantity)) / (this.presentStock + item.purchaseitemQuantity)).toFixed(2));
  //       this.presentRSP = ((item.costsheetItemsId.itemMaster.itemasterAverageprice) * (parseFloat(this.salesMargin) / 100) + (item.costsheetItemsId.itemMaster.itemasterAverageprice)).toFixed(2);
  //       this.newRSP = ((this.newAvgcost) * (parseFloat(this.salesMargin) / 100) + this.newAvgcost).toFixed(2);
  //       this.partnumber = item.purchaseorderitem;
  //       this.brandname = item.purchaseitembrand;
  //       this.typename = item.costsheetItemsId.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueCode;
  //       this.PreviousHistoryModal.open();
  //     } else {
  //       this.appService.createToast('Cant fetch details', 'danger');
  //     }
  //   });
  // }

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
      (pricestandardData && selectedCustomer.customerCreditLimit ?
        this.formatPrice((selectedCustomer.customerCreditLimit).toFixed(2), pricestandardData['priceStandardName'], false) : selectedCustomer.customerCreditLimit ?
          (selectedCustomer.customerCreditLimit).toFixed(2) : "0.00")
  }

  getDatasForPurchase(companyId: any, customer: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        if (customer != null) {
          this.getCustomerCreditDetails(customer, rData.data.pricestandardData);
        } else {
          this.salesMarginData = rData.data.marginList;
          this.getSalesApprovalDetailsById();
        }
      }
    });
  }

  changeServer(data: any) {
    this.filteredParams.page = data.current_page;
    this.filteredParams.size = data.pagesize;
    this.togglePreviousHistoryModal(data, 0, true);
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