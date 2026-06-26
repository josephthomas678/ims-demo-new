import { Component, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { NgSelectComponent } from '@ng-select/ng-select';
import { ModalComponent } from 'angular-custom-modal';
import { Subject, debounceTime, map, switchMap } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-sales-order-create-quotation',
  templateUrl: './sales-order-create-quotation.component.html',
  styleUrls: ['./sales-order-create-quotation.component.css']
})
export class SalesOrderCreateQuotationComponent {

  @ViewChild('SalesPreviousHistoryModal') SalesPreviousHistoryModal !: ModalComponent;
  @ViewChild('ReceiptPaymentMethodModal') ReceiptPaymentMethodModal !: ModalComponent;
  @ViewChildren('nextField') nextFields!: QueryList<NgSelectComponent>;
  @ViewChildren('attributeField') attributeFields!: QueryList<NgSelectComponent>;
  @ViewChild('branchSelect') branchSelect!: NgSelectComponent;
  @ViewChild('customerSelect') customerSelect!: NgSelectComponent;
  @ViewChildren('salesItemSelect') salesItemSelects!: QueryList<NgSelectComponent>;
  createSalesParams!: FormGroup;
  isLoading: boolean = true;
  isItemAvailable: boolean = true;
  salesquotationId!: any;
  userRoleLevel: number = 1;
  paymentForm!: FormGroup;
  showSalesPreviousHistoryModal: boolean = false;
  isSubmitForm = false;
  itemList: any[] = [];
  companyList: any[] = [];
  branchList: any[] = [];
  customerList: any[] = [];
  brandList: any[] = [];
  typeList: any[] = [];
  attributeList: any[] = [];
  previousValues: { [key: number]: string } = {};
  selectedCustomer: any;
  is_btn_active: boolean = false;
  salesId!: any;
  contactNumber: string = '';
  shippingAddress: string = '';
  emailId: string = '';
  customername: string = '';
  tempallItemList: any[] = [];
  vat: any = 0;
  salesMargin: any = 0;
  salesMarginData: any = [];
  isAdminApproval: boolean = false;
  minDate!: string;
  maxDate!: string;
  finalsalesItems: any[] = [];
  isCreditDisabled = false;
  purchaseHistoryList: any[] = [];
  salesHistoryList: any[] = [];
  search: string = '';
  partnumber: string = '';
  brandname: string = '';
  typename: string = '';
  selectedItem: any;
  tab: string = 'purchase';
  itemTotalStock: number = 0.0;
  LoggeduserDiscount = 0;
  CustomererDiscount = 0;
  showLSP: boolean = false;
  paymentMethodsList: any[] = [];
  userList: any[] = [];
  isSubmitParams = false;
  tableData: any[] = [];
  pmethod = '';
  paymentMethod: any;
  typedValue: string = '';
  showpayLaterView: boolean = false;
  customerAvailableCredit: string = '';
  searchSubject = new Subject<string>();
  isFirstLoad = true;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  isPrint: boolean = false;
  purchaseTotal:any;
    salesTotal:any;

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
    public itemasterService: ItemMasterService,
    private appService: AppService,
    private router: Router,
    private route: ActivatedRoute,
    private service: PostAuthService,) {
    this.createSalesParams = this.fb.group({
      salesorderId: [''],
      salesorderInvoiceNumber: [''],
      salesorderCustomerId: ['', [Validators.required]],
      salesorderCustomer: [Object],
      salesorderInvoiceDate: [new Date().toISOString().split('T')[0], [Validators.required]],
      salesorderCompanyId: ['', [Validators.required]],
      salesorderCompany: [Object],
      salesorderBranchId: ['', [Validators.required]],
      salesorderBranch: [Object],
      salesItems: this.fb.array([]),
      salesorderType: [0],
      salesorderNote: [''],
      salesorderStatus: ['0'],
      salesorderTotal: ['0.00'],
      salesorderDiscount: ['0.00'],
      salesorderAmount: ['0.00'],
      salesorderVAT: ['0.00'],
      salesorderLPONumber: [''],
      salesorderregorvinNumber: [''],
      salesordercustomerName: [''],
      salesordercustomerContact: ['']
    });
    this.createSalesParams.get('salesorderType')?.valueChanges.subscribe((value) => {
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['salesquotationId']), environment.secret_key);
      this.salesquotationId = bytes.toString(CryptoJS.enc.Utf8);
    });
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];
    const maxDate = new Date();
    maxDate.setFullYear(today.getFullYear() + 1);
    this.maxDate = maxDate.toISOString().split('T')[0];
    const localUserId = atob(atob(atob(localStorage.getItem("userId")!)));
    this.getLoggedUserDetails(localUserId);
    if (this.salesquotationId != 0) {
      this.getAllCompanyList();
    } else {
      this.getAllCompanyList();
      this.salesId = '';
      this.createSalesOrderRow();
      this.addSalesRow();
      this.isLoading = false;
    }
    this.searchSubject.pipe(
      debounceTime(300),
      switchMap(partNumber => {
        return this.itemasterService.getUniqueItemMasterListByBranchId({
          companyId: this.createSalesParams.value.salesorderCompanyId, partNumber: partNumber
        });
      })
    ).subscribe((rdata: any) => {
      if (rdata.status === 'Success') {
        this.itemList = rdata.data.map((item: any) => {
          return {
            ...item,
            itemasterId: item.itemasterId,
            itemasterNumber: this.capitalize(item.itemasterNumber),
            unitName: " (" + this.capitalize(item.itemasterUnitId.unitName) + ")",
            itemUnitId: item.itemasterUnitId.unitID
          };
        });
      }
    });
    this.getQuotationDetailsById();
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
    }
  }

  onMouseWheel(event: WheelEvent): void {
    (event.target as HTMLInputElement).blur();
    event.preventDefault();
  }

  focusNextInputcustomer() {
    setTimeout(() => {
      const nextInput = document.querySelector(`#dateInput`) as HTMLElement;
      if (nextInput) {
        nextInput.focus();
      }
    }, 100);
  }

  focusNextInputDate() {
    setTimeout(() => {
      const nextIndex = this.salesItems.length - 1;
      const nextSelect = this.salesItemSelects.toArray()[nextIndex];
      if (nextSelect) {
        console.log("Focusing on:", nextIndex);
        nextSelect.focus();
      } else {
        console.log("Element not found at index:", nextIndex);
      }
    }, 300);
    this.isFirstLoad = false;
  }

  focusNextInput(index: number) {
    setTimeout(() => {
      const nextField = this.nextFields.toArray()[index];
      if (nextField) {
        nextField.focus();
      }
    }, 100);
  }

  focusNextInput2(index: number) {
    setTimeout(() => {
      const nextInput = document.querySelector(`#next-input2-${index}`) as HTMLElement;
      if (nextInput) {
        nextInput.focus();
      }
    }, 100);
  }

  focusAttributeField(index: number) {
    setTimeout(() => {
      const attributeFieldsArray = this.attributeFields.toArray();
      if (attributeFieldsArray.length > index) {
        attributeFieldsArray[index].focus();
      }
    }, 200);
  }

  focusNextInputStock(index: number) {
    setTimeout(() => {
      const nextInput = document.querySelector(`#next-input3-${index}`) as HTMLElement;
      if (nextInput) {
        nextInput.focus();
      }
    }, 100);
  }

  validateInput(event: any): void {
    const matchedCustomer = this.customerList.find(
      customer => customer.customerName.toLowerCase() === this.typedValue.toLowerCase()
    );
    if (matchedCustomer) {
      this.createSalesParams.get('salesordercustomerName')?.setValue(matchedCustomer.customerName);
    } else if (this.typedValue) {
      this.createSalesParams.get('salesordercustomerName')?.setValue(this.typedValue);
    }
  }

  preventInvalidInput(event: KeyboardEvent) {
    const invalidChars = ['e', 'E', '+', '-'];
    if (invalidChars.includes(event.key)) {
      event.preventDefault();
    }
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  getQuotationDetailsById() {
    this.service.get_quotation_details_by_id({ "salesquotationId": this.salesquotationId }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.isLoading = false;
        // const {
        //   salesquotationId,
        //   salesquotationNumber,
        //   salesquotationCustomer,
        //   salesquotationCompany,
        //   salesquotationBranch,
        //   salesquotationType,
        //   salesquotationStatus,
        //   salesquotationItems
        // } = rData.data;
        if (rData.data.companyMarginList.length == 0) {
          Swal.fire({
            icon: 'warning',
            title: 'Margins are not yet created?',
            text: "This action will redirect the margin settings page. Do you want to proceed?",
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
        }
        this.salesMargin = 0.00;
        this.salesMarginData = rData.data !== null ? rData.data.companyMarginList : [];
        this.getTaxingDetailsbycompanyId(rData.data.salesquotationCompany.companyId);
        this.loadInitialData(rData.data.salesquotationCompany.companyId);
        this.contactNumber = rData.data.salesquotationCustomer != null ? rData.data.salesquotationCustomer.customerCountryCode + rData.data.salesquotationCustomer.customerContactNumber : "Email not registered";
        this.emailId = rData.data.salesquotationCustomer != null ? rData.data.salesquotationCustomer.customerContactEmail : "Email not registered";
        this.customername = rData.data.salesquotationCustomer?.customerType === 1 ? rData.data.salesquotationCustomer?.customerCompanyName : rData.data.salesquotationCustomer?.customerContactName;
        const address = rData.data.salesquotationCustomer.customerAddress.find((addr: { custAddressDetails: string; }) => addr.custAddressDetails);
        this.vat = !rData.data.salesquotationCustomer.customerIsVAT ? 0.00 : this.vat;
        if (address) {
          this.shippingAddress = address.custAddressDetails;
        } else {
          this.shippingAddress = 'Address not available';
        }
        this.onCompanyChange(rData.data.salesquotationCompany.companyId);
        this.createSalesParams.patchValue({
          salesorderCustomerId: rData.data.salesquotationCustomer.customerId,
          salesorderCustomer: rData.data.salesquotationCustomer,
          salesorderCompanyId: rData.data.salesquotationCompany.companyId,
          salesorderCompany: rData.data.salesquotationCompany,
          salesorderBranchId: rData.data.salesquotationBranch.branchId,
          salesorderBranch: rData.data.salesquotationBranch,
          salesorderType: rData.data.salesquotationType,
          salesorderNote: rData.data.salesquotationNote,
          salesorderTotal: rData.data.salesquotationTotal.toFixed(2),
          salesorderDiscount: rData.data.salesquotationDiscount ? rData.data.salesquotationDiscount.toFixed(2) : '0.00',
          salesorderVAT: rData.data.salesquotationVAT.toFixed(2),
          salesorderAmount: ((rData.data.salesquotationTotal + rData.data.salesquotationVAT) - rData.data.salesquotationDiscount || 0).toFixed(2),
        });
        rData.data.salesquotationItems.forEach((item: any, index: number) => {
          this.onPOItemChange(item.salesitemitemmaster.itemMaster, index, false);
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
            let LSPAvgcost = "0.00";
            if (item.salesitemitemmaster.itemMaster.itemasterAverageprice || item.salesquotationitemUnitcost) {
              if (!item.salesitemitemmaster.itemMaster.itemasterAverageprice) {
                item.salesitemitemmaster.itemMaster.itemasterAverageprice = item.salesquotationitemUnitcost;
              }
              const filteredRow = this.salesMarginData.find((row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                row.marginType === 1 &&
                item.salesitemitemmaster.itemMaster.itemasterAverageprice >= row.marginLimitStart &&
                item.salesitemitemmaster.itemMaster.itemasterAverageprice <= row.marginLimitEnd
              );
              const LSPfilteredRow = this.salesMarginData.find((row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                row.marginType === 0 &&
                item.salesitemitemmaster.itemMaster.itemasterAverageprice >= row.marginLimitStart &&
                item.salesitemitemmaster.itemMaster.itemasterAverageprice <= row.marginLimitEnd
              );
              if (filteredRow) {
                this.salesMargin = filteredRow.marginSales;
              } else {
                this.salesMargin = 0;
              }
              LSPAvgcost = parseFloat(item.salesitemitemmaster.itemMaster.itemasterAverageprice + parseFloat(item.salesitemitemmaster.itemMaster.itemasterAverageprice) * parseFloat(LSPfilteredRow.marginSales) / 100).toFixed(2);
              // let unitPrice = parseFloat(LSPAvgcost + (parseFloat(LSPAvgcost) * parseFloat(this.salesMargin)/100)).toFixed(2);
              let LSPprice = (parseFloat(LSPAvgcost) + (parseFloat(LSPAvgcost) * (parseFloat(this.salesMargin) / 100))).toFixed(2);
              let RSPprice = (parseFloat(LSPAvgcost) + (parseFloat(LSPAvgcost) * (parseFloat(this.salesMargin) / 100))).toFixed(2);
              let discountAmount = "0";
              if (this.LoggeduserDiscount > 0) {
                discountAmount = ((parseFloat(RSPprice) - parseFloat(LSPAvgcost)) * (this.LoggeduserDiscount) / 100).toFixed(2);
                LSPprice = (parseFloat(RSPprice) - parseFloat(discountAmount)).toFixed(2);
              }
              if (Number(this.CustomererDiscount) > 0) {
                LSPprice = (parseFloat(LSPprice) + (parseFloat(LSPprice) * (this.CustomererDiscount / 100))).toFixed(2);
              }
              if (parseFloat(LSPprice) > item.salesquotationitemUnitcost) {
                this.isAdminApproval = true;
              }
              this.salesItems.push(this.fb.group({
                salesitemAveragetcost: [item.salesitemitemmaster.itemMaster.itemasterAverageprice],
                salesitem: [item.salesitemitemmaster.itemMaster.itemasterId],
                salesitembrand: [item.salesquotationitemBrandId.brandId],
                salesitemtype: null,
                salesitemValueId: [item.salesitemitemmaster.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueId],
                salesitemitemmaster: [item.salesitemitemmaster],
                salesitemQuantity: [(item.salesquotationitemQuantity).toFixed(2), Validators.required],
                salesitemUnitcost: [(item.salesquotationitemUnitcost).toFixed(2), Validators.required],
                salesitemogUnitcost: [item.salesquotationitemUnitcost],
                salesitemDisplayVAT: [(item.salesquotationitemUnitcost * this.vat).toFixed(2)],
                salesitemVAT: [item.salesquotationitemUnitcost * this.vat],
                LSPcost: LSPprice,
                RSPcost: RSPprice,
                amount: [((item.salesquotationitemUnitcost * item.salesquotationitemQuantity) + (item.salesquotationitemUnitcost * this.vat)).toFixed(2)],
                attributeList: [outputArray]
              }));
            }

            this.finalsalesItems = this.salesItems.value;
          } else {
          }
        });
        this.itemList = rData.data.salesquotationItems.map((item: any) => {
          return {
            ...item.salesitemId,
            itemasterId: item.salesitemitemmaster.itemMaster.itemasterId,
            itemasterNumber: this.toUpperCase(item.salesitemitemmaster.itemMaster.itemasterNumber),
            unitName: " (" + this.capitalize(item.salesitemitemmaster.itemMaster.itemasterUnitId.unitName) + ")",
            itemUnitId: item.salesitemitemmaster.itemMaster.itemasterUnitId.unitID
          };
        });
        this.isLoading = false;
      }
      // setTimeout(() => {
      //   this.isLoading = false;
      // }, 600);
    });
  }

  onCompanyChange($event: any) {
    if (this.salesItems.length > 0) {
      this.salesItems.clear();
      this.updateNetAmount();
    }
    if ($event && this.salesId == 0) {
      this.createSalesOrderRow();
      this.addSalesRow();
    }
    const selectedCompany = this.companyList.find(comp => comp.companyId == $event);
    this.createSalesParams.patchValue({
      salesorderCompany: selectedCompany,
      salesorderCustomerId: '',
      salesorderCustomer: '',
      salesorderBranchId: '',
      salesorderBranch: ''
    });
    this.createSalesParams.patchValue({ salesorderCompany: selectedCompany });
    this.getLockedatributeList($event);
    this.service.getBranchListByCompany({ "companyId": $event }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.branchList = rData.data;
        if (this.salesId == 0) {
          this.service.sales_margin_list_by_companyId({ "companyId": $event }).subscribe((rData: any) => {
            if (rData.status == "Success") {
              if (rData.data.length == 0) {
                Swal.fire({
                  icon: 'warning',
                  title: 'Margins are not yet created?',
                  text: "This action will redirect the margin settings page. Do you want to proceed?",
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
              }
              this.salesMargin = 0.00;
              this.salesMarginData = rData.data !== null ? rData.data : [];
            }
          });
        }
        if (this.userRoleLevel == 5 && this.salesId == 0) {
          this.createSalesParams.patchValue({ salesorderBranchId: this.selectedBranchId });
          this.onBranchChange(this.selectedBranchId);
        }
      }
      if (this.createSalesParams.value.salesorderId == '') {
        this.getTaxingDetailsbycompanyId($event)
      }
    });
    this.service.getCustomerListByCompanyId({ "companyId": $event }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.customerList = rData.data
          .filter((customer: any) => customer.customerStatusFlag === false)
          .map((customer: any) => {
            return {
              ...customer,
              customerId: customer.customerId,
              customerName: customer.customerType === 1
                ? this.capitalize(customer.customerCompanyName)
                : this.capitalize(customer.customerContactName),
            };
          });
      }
    });
    setTimeout(() => {
      if (this.branchSelect) {
        this.branchSelect.focus();
      }
    }, 100);
  }

  getTaxingDetailsbycompanyId($event: any) {
    this.service.get_taxing_scheme_by_company({ "companyId": $event }).subscribe((rData) => {
      if (rData.status == "Success") {

        this.vat = rData.data.taxingRate ? parseFloat(rData.data.taxingRate) / 100 : 0.00;
      }
    });
  }

  addSalesRowAndFocus(index: number): void {
    this.addSalesRow();
    setTimeout(() => {
      const nextInput = document.getElementById(`next-input3-${index + 1}`) as HTMLInputElement;
      if (nextInput) {
        nextInput.focus();
      }
    }, 100);
  }

  onCustomerChange(event: any): void {
    const selectedCustomer = this.customerList.find(cust => cust.customerId === event);
    this.createSalesParams.patchValue({ salesorderCustomer: selectedCustomer });
    this.vat = !selectedCustomer.customerIsVAT ? 0.00 : this.vat;
    this.CustomererDiscount = selectedCustomer.customerDiscount ? selectedCustomer.customerDiscount : 0.00;
    if (selectedCustomer.customerIscredit == false) {
    } else {
      this.customerAvailableCredit = selectedCustomer.customerCreditLReached == null ? selectedCustomer.customerCreditLimit.toFixed(2) : (parseFloat(selectedCustomer.customerCreditLimit) - parseFloat(selectedCustomer.customerCreditLReached)).toFixed(2);
    }
    this.service.getCustomerDetailsById({ "customerId": event }).subscribe((rData) => {
      if (rData.status === "Success") {
        this.selectedCustomer = rData.data;
        this.customername = this.selectedCustomer?.customerType === 1 ? this.selectedCustomer?.customerCompanyName : this.selectedCustomer?.customerContactName;
        this.contactNumber = this.selectedCustomer.customerCountryCode + this.selectedCustomer.customerContactNumber;
        this.emailId = this.selectedCustomer.customerContactEmail || " - ";
        const address = this.selectedCustomer.customerAddress.find((addr: { custAddressPrimary: string; }) => addr.custAddressPrimary === "1");
        this.shippingAddress = address ? address.custAddressDetails : ' - ';
        const isCredit = rData.data.customerIscredit;
        this.createSalesParams.patchValue({
          salesorderType: isCredit ? 1 : 0
        });
      } else {
        this.createSalesParams.patchValue({
          salesorderType: 0
        });
        this.setupValueChanges();
      }
    });
    if (!selectedCustomer.customerIsVAT) {
      this.appService.createToast('VAT is Excluded for this customer', 'warning');
    }
  }

  onContactChange(event: any): void {
    const selectedCustomer = this.customerList.find(cust => cust.customerId === event.customerId);
    this.createSalesParams.patchValue({ salesordercustomerName: selectedCustomer.customerName });
  }

  onAddCustomer(tag: string): void {
    const newCustomer = { customerId: tag, customerName: tag };
    this.customerList = [...this.customerList, newCustomer];
    this.createSalesParams.get('salesordercustomerName')?.setValue(newCustomer.customerName); // Set the new value
  }

  onSearch(term: any): void {
    this.typedValue = term.term;
    this.createSalesParams.patchValue({ salesordercustomerName: term.term });
  }

  onBranchChange($event: any) {
    console.log($event);
    this.isFirstLoad = true;
    const selectedBranch = this.branchList.find(branch => branch.branchId == $event);
    this.createSalesParams.patchValue({ salesorderBranchId: $event, salesorderBranch: selectedBranch });
    this.itemList = [];
    this.brandList = []
    if (this.salesItems.length > 0) {
      this.salesItems.clear();
      this.updateNetAmount();
      this.createSalesOrderRow();
      this.addSalesRow();
    }
    setTimeout(() => {
      if (this.customerSelect) {
        this.customerSelect.focus();
      }
    }, 100);
  }

  onItemChange(event: any, index: number): void {
    const partNumber = event.target.value;
    if (this.previousValues !== partNumber) {
      this.previousValues = partNumber;
      this.searchSubject.next(partNumber);
    }
  }

  onValueChange(eachItem: any, index: number): void {
    if (eachItem.value.itemStock < eachItem.value.salesitemQuantity) {
      this.appService.createToast('Item Quantity exceeds the Stock Quantity', 'warning');
      this.salesItems.at(index).patchValue({
        salesitemQuantity: "",
        invalidUnitcostCSS: '',
        salesitemVAT: "",
        salesitemDisplayVAT: "",
        amount: ""
      });
    } else if (parseFloat(eachItem.value.salesitemogUnitcost) > parseFloat(eachItem.value.salesitemUnitcost)) {
      this.appService.createToast('The Unit Cost must be greater than the LSP. This order needs Admin Approval.', 'warning');
      this.isAdminApproval = true;
      const quantity = eachItem.controls.salesitemQuantity.value;
      const unitCost = eachItem.controls.salesitemUnitcost.value;
      const unitVat = (unitCost * parseFloat(this.vat)).toFixed(2);
      const vat = (quantity * unitCost * parseFloat(this.vat)).toFixed(2);
      let amount = (((unitCost * quantity) + parseFloat(vat))).toFixed(2);
      this.salesItems.at(index).patchValue({
        // unitCost:unitCost.toFixed(2),
        salesitemUnitcost: parseFloat(unitCost).toFixed(2),
        salesitemVAT: unitVat,
        salesitemDisplayVAT: vat,
        amount: amount,
        invalidUnitcostCSS: 'red'
      });
      // this.salesItems.at(index).patchValue({
      //   salesitemVAT: "",
      //   invalidUnitcostCSS:'red',
      //   amount: ""
      // });
    } else {
      this.isAdminApproval = false;
      const quantity = eachItem.controls.salesitemQuantity.value;
      const unitCost = eachItem.controls.salesitemUnitcost.value;
      // const LSPfilteredRow = this.salesMarginData.find((row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) => 
      //   row.marginType === 0 &&
      //   unitCost >= row.marginLimitStart && 
      //   unitCost <= row.marginLimitEnd
      // );
      // LSPAvgcost = parseFloat(unitCost + parseFloat(unitCost) * parseFloat(LSPfilteredRow.marginSales)/100).toFixed(2);
      const unitvat = (unitCost * parseFloat(this.vat)).toFixed(2);
      const vat = (quantity * unitCost * parseFloat(this.vat)).toFixed(2);
      let amount = (((unitCost * quantity) + parseFloat(vat))).toFixed(2);
      this.salesItems.at(index).patchValue({
        // unitCost:unitCost.toFixed(2),
        salesitemUnitcost: parseFloat(unitCost).toFixed(2),
        salesitemVAT: unitvat,
        salesitemDisplayVAT: vat,
        invalidUnitcostCSS: '',
        amount: amount
      });
      this.updateNetAmount();
    }
  }

  preventNegativeValue(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (parseFloat(input.value) < 0) {
      input.value = input.value.replace('-', '');
      input.dispatchEvent(new Event('input'));
    }
  }

  capitalize(input: string): string {
    return input.charAt(0).toUpperCase() + input.slice(1);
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

  onPOItemChange(event: any, index: number, type: boolean): void {
    const selectedItemID = event.itemasterId;
    let itemMaster: any;
    if (selectedItemID) {
      let itemDetails = this.itemList.filter((item: any) => item.itemasterId === selectedItemID);
      if (itemDetails.length > 0) {
        itemMaster = itemDetails[0];
        this.processSalesItem(itemMaster, index, type);
      } else {
        this.getItemDetails(selectedItemID).subscribe((fetchedItemMaster) => {
          itemMaster = fetchedItemMaster;
          if (itemMaster) {
            this.processSalesItem(itemMaster, index, type);
          } else {
          }
        });
      }
      const salesItems = this.createSalesParams.get('salesItems') as FormArray;
      if (salesItems.at(index)) {
        salesItems.at(index).patchValue({
          salesitemQuantity: 0,
          itemStock: 0,
          salesitemUnitcost: '',
          invalidUnitcostCSS: '',
          LSPcost: null,
          RSPcost: null,
          salesitemValueId: '',
          salesitembrand: '',
          attributeList: [],
        });
      }
    }
  }

  processSalesItem(itemMaster: any, index: number, type: boolean) {
    if (type) {
      const salesItems = this.createSalesParams.get('salesItems') as FormArray;
      salesItems.at(index).patchValue({
        salesitemitemmaster: { iteminventoryId: "", itemMaster },
        salesitembrand: '',
        attributeList: []
      });
    }
    this.itemasterService.getItemBrandListByPartNumnber({ partNumber: itemMaster.itemasterNumber, companyId: this.createSalesParams.value.salesorderCompanyId }).subscribe((rdata: any) => {
      if (rdata.status == 'Success') {
        this.brandList = rdata.data;
      }
    });
  }

  createSalesOrderRow(): FormGroup {
    return this.fb.group({
      salesitem: ['', Validators.required],
      salesitemitemmaster: [Object],
      salesitemAttributeId: [''],
      salesitemValueId: ['', Validators.required],
      salesitembrand: ['', Validators.required],
      salesitemQuantity: ['0', [Validators.required, Validators.min(1)]],
      salesitemUnitcost: ['', [Validators.required, Validators.min(0)]],
      salesitemAveragetcost: [''],
      invalidUnitcostCSS: [''],
      salesitemogUnitcost: [''],
      salesitemVAT: [0.00, Validators.required],
      salesitemDisplayVAT: [0.00],
      attributeList: [[]],
      LSPcost: [{ value: 0, disabled: true }, Validators.required],
      RSPcost: [{ value: 0, disabled: true }, Validators.required],
      amount: [{ value: 0, disabled: true }, Validators.required],
      itemStock: ['']
    });
  }

  get salesItems(): FormArray {
    return this.createSalesParams.get('salesItems') as FormArray;
  }

  addSalesRow() {
    this.salesItems.push(this.createSalesOrderRow());
    this.onChanges();
    setTimeout(() => {
      if (!this.isFirstLoad) {
        const nextIndex = this.salesItems.length - 1;
        const nextSelect = this.salesItemSelects.toArray()[nextIndex];

        if (nextSelect) {
          console.log("Focusing on:", nextIndex);
          nextSelect.focus();
        } else {
          console.log("Element not found at index:", nextIndex);
        }
      }
    }, 300);
  }

  removeSalesRow(item: any, index: number): void {
    if (item.value.salesitem != "") {
      Swal.fire({
        icon: 'warning',
        title: 'Are You Sure?',
        text: "You won't be able to revert this!",
        showCancelButton: true,
        confirmButtonText: 'DELETE',
        cancelButtonText: 'CANCEL',
        reverseButtons: true,
        padding: '2em',
        customClass: {
          popup: 'sweet-alert-popup',
        },
      }).then((result) => {
        if (result.value) {
          if (this.salesItems.length > 1) {
            if (item.value.salesitemId) {
              let index = this.finalsalesItems.findIndex(eachitem => eachitem.salesitemId == item.value.salesitemId);
              this.finalsalesItems[index].salesitemdeleteFlag = true;
            }
            this.salesItems.removeAt(index);
            this.updateNetAmount();
          }
        }
      });
    } else {
      if (this.salesItems.length > 1) {
        if (item.value.salesitemId) {
          let index = this.finalsalesItems.findIndex(eachitem => eachitem.salesitemId == item.value.salesitemId);
          this.finalsalesItems[index].salesitemdeleteFlag = true;
        }
        this.salesItems.removeAt(index);
        this.updateNetAmount();
      }
    }
  }

  changeTab(tabName: any) {
    this.tab = tabName;
  }

  togglePreviousHistoryModal(item: any, index: number): void {
    this.selectedItem = item.value;
    this.tab = 'purchase';
    this.purchaseHistoryList = [];
    this.salesHistoryList = [];
    this.service.getItem_transaction_details_by_masterId({ "itemMasterId": this.salesId != 0 ? item.value.salesitemId : item.value.salesitem, "companyId": this.createSalesParams.value.salesorderCompanyId }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.purchaseTotal=rData.data.totalPurchaseCostSumPO
        this.salesTotal=rData.data.totalUnitCostSumSO
        this.purchaseHistoryList = rData.data.purchaseHistory.map((item: any) => {
          return {
            ...item,
            supplierName: item.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierName || 'Unknown Supplier',
            costsheetNumber: this.capitalize(item.costsheetNumber),
            costsheetUpdatedOn: this.formatDate(item.costsheetUpdatedOn),
          };
        });
        this.salesHistoryList = rData.data.saleHistory.map((item: any) => {
          return {
            ...item,
            customerName: item.salesorderCustomer.customerContactName ? item.salesorderCustomer.customerContactName : item.salesorderCustomer.customerCompanyName,
            salesorderInvoiceDate: this.formatDate(item.salesorderInvoiceDate)
          };
        });
        this.partnumber = item.value.salesitemitemmaster.itemMaster.itemasterNumber;
        this.partnumber = item.value.salesitemitemmaster.itemMaster.itemasterNumber;
        this.brandname = item.value.salesitemitemmaster.itemMaster.itemasterBrandId.brandName;
        this.typename = item.value.salesitemitemmaster.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueCode;

        this.salesHistoryList = rData.data.saleHistory.map((item: any) => {
          return {
            ...item,
            customerName: item.salesorderCustomer.customerContactName ? item.salesorderCustomer.customerContactName : item.salesorderCustomer.customerCompanyName,
            salesorderInvoiceDate: this.formatDate(item.salesorderInvoiceDate)
          };
        });
        this.SalesPreviousHistoryModal.open();
        this.itemTotalStock = rData.data.totalStock;
      } else {
        this.isLoading = false;
        this.appService.createToast('Cant fetch details', 'danger');
      }
    });
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  onChanges(): void {
    this.salesItems.controls.forEach((control, index) => {
      const quantityControl = control.get('salesitemQuantity');
      const unitCostControl = control.get('salesitemUnitcost');
      quantityControl?.valueChanges.subscribe(() => {
        this.updateAmount(index);
      });
      unitCostControl?.valueChanges.subscribe(() => {
        this.updateAmount(index);
      });
    });
  }

  onDiscountChanges(): void {
    this.createSalesParams.get('salesorderDiscount')?.valueChanges.subscribe(() => {
      this.updateNetAmount();
    });
  }

  updateAmount(index: number) {
    const salesGroup = this.salesItems.at(index) as FormGroup;
    const quantity = salesGroup.get('salesitemQuantity')?.value || 0;
    const unitCost = salesGroup.get('salesitemUnitcost')?.value || 0;
    const amount = quantity * unitCost;
    salesGroup.get('amount')?.setValue(amount, { emitEvent: false });
    this.updateNetAmount();
  }

  updateNetAmount() {
    this.isAdminApproval = false;
    const totalAmount = this.salesItems.controls.reduce((acc, control) => {
      const amount = control.get('salesitemUnitcost')?.value;
      const quantity = control.get('salesitemQuantity')?.value;
      if (parseFloat(control.get('salesitemUnitcost')?.value) < parseFloat(control.get('salesitemogUnitcost')?.value)) {
        this.isAdminApproval = true;
      }
      return acc + (Number(amount) * Number(quantity) || 0);
    }, 0);
    const discount = parseFloat(this.createSalesParams.get('salesorderDiscount')?.value) || 0;
    const vat = (totalAmount * parseFloat(this.vat)).toFixed(2);
    const netAmount = (totalAmount - discount + parseFloat(vat)).toFixed(2);
    this.createSalesParams.get('salesorderTotal')?.setValue(Number(totalAmount).toFixed(2), { emitEvent: false });
    this.createSalesParams.get('salesorderVAT')?.setValue(vat, { emitEvent: false });
    this.createSalesParams.get('salesorderAmount')?.setValue(netAmount, { emitEvent: false });
  }

  getSubTotal(item: any): number {
    const quantity = item.get('salesitemQuantity')?.value || 0;
    const unitCost = item.get('salesitemUnitcost')?.value || 0;
    const subTotal = quantity * unitCost;
    return parseFloat(subTotal.toFixed(2));
  }

  onFinalize(status: any) {
    this.createSalesParams.patchValue({
      salesorderStatus: status
    });
    if (status == 1) {
      this.createSalesOrder();
    }
  }

  onCustomFieldValueChange(attributeId: any, value: any, index: number) {
    let LSPAvgcost = "0.00";
    const attributeDetails = this.attributeList.find((item: any) => item.attributeId === attributeId);
    const itemMaster = this.createSalesParams.get('salesItems')?.value[index]?.salesitemitemmaster.itemMaster
      ? this.createSalesParams.get('salesItems')?.value[index]?.salesitemitemmaster.itemMaster
      : this.createSalesParams.get('salesItems')?.value[index]?.salesitemitemmaster;
    itemMaster.itemAttribute = [];
    attributeDetails.itemattributeParentId = { attributeId: attributeId };
    attributeDetails.itemattributeValueId = { attributevalueId: this.createSalesParams.get('salesItems')?.value[index].salesitemValueId, "attributevalueContent": "" };
    itemMaster.itemAttribute.push(attributeDetails);
    const itemNumber = itemMaster.itemasterNumber;
    const brandId = this.createSalesParams.get('salesItems')?.value[index].salesitembrand;
    const valueId = this.createSalesParams.get('salesItems')?.value[index].salesitemValueId;
    const salesItems = this.createSalesParams.get('salesItems') as FormArray;
    const isDuplicate = salesItems.controls.some((item, i) =>
      i !== index &&
      item.get('salesitemitemmaster')?.value.itemMaster?.itemasterNumber === itemNumber &&
      item.get('salesitembrand')?.value === brandId &&
      item.get('salesitemValueId')?.value === valueId
    );
    if (isDuplicate) {
      this.appService.createToast('Duplicate Item Detected', 'warning');
      salesItems.at(index).patchValue({
        salesitemValueId: ''
      });
      return;
    }
    const branchId = this.createSalesParams.value.salesorderBranchId;
    const unitId = itemMaster.itemasterUnitId.unitID;
    this.itemasterService.getSaleItemDetails({ "partNumber": itemNumber, "brandId": brandId, "valueId": valueId, "branchId": branchId, "unitId": unitId }).subscribe((rdata: any) => {
      if (rdata.status == 'Success') {
        //   const filteredRow = this.salesMarginData.find((row: { marginLimitStart: number; marginLimitEnd: number; }) => 
        //     rdata.data.itemMaster.itemasterAverageprice >= row.marginLimitStart && rdata.data.itemMaster.itemasterAverageprice <= row.marginLimitEnd
        // );
        if (rdata.data.itemMaster.itemasterAverageprice) {
          const filteredRow = this.salesMarginData.find((row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
            row.marginType === 1 &&
            rdata.data.itemMaster.itemasterAverageprice >= row.marginLimitStart &&
            rdata.data.itemMaster.itemasterAverageprice <= row.marginLimitEnd
          );
          const LSPfilteredRow = this.salesMarginData.find((row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
            row.marginType === 0 &&
            rdata.data.itemMaster.itemasterAverageprice >= row.marginLimitStart &&
            rdata.data.itemMaster.itemasterAverageprice <= row.marginLimitEnd
          );
          if (filteredRow) {
            this.salesMargin = filteredRow.marginSales;
          } else {
            this.salesMargin = 0;
          }
          LSPAvgcost = parseFloat(rdata.data.itemMaster.itemasterAverageprice + parseFloat(rdata.data.itemMaster.itemasterAverageprice) * parseFloat(LSPfilteredRow.marginSales) / 100).toFixed(2);
          // let unitPrice = parseFloat(LSPAvgcost + (parseFloat(LSPAvgcost) * parseFloat(this.salesMargin)/100)).toFixed(2);
          let LSPprice = (parseFloat(LSPAvgcost) + (parseFloat(LSPAvgcost) * (parseFloat(this.salesMargin) / 100))).toFixed(2);
          let RSPprice = (parseFloat(LSPAvgcost) + (parseFloat(LSPAvgcost) * (parseFloat(this.salesMargin) / 100))).toFixed(2);
          let discountAmount = "0";
          if (this.LoggeduserDiscount > 0) {
            discountAmount = ((parseFloat(RSPprice) - parseFloat(LSPAvgcost)) * (this.LoggeduserDiscount) / 100).toFixed(2);
            LSPprice = (parseFloat(RSPprice) - parseFloat(discountAmount)).toFixed(2);
          }
          if (Number(this.CustomererDiscount) > 0) {
            LSPprice = (parseFloat(LSPprice) + (parseFloat(LSPprice) * (this.CustomererDiscount / 100))).toFixed(2);
          }
          // let totalCost = (parseFloat(LSPAvgcost) + parseFloat(LSPAvgcost) * (parseFloat(this.salesMargin)/100)+ parseFloat(LSPAvgcost) * parseFloat(this.vat)).toFixed(2);

          salesItems.at(index).patchValue({
            salesitemitemmaster: { iteminventoryId: rdata.data.iteminventoryId, itemMaster },
            salesitemQuantity: parseFloat(rdata.data.iteminventoryStockQuantity) > 0 ? 1 : 0,
            itemStock: rdata.data.iteminventoryStockQuantity,
            salesitemUnitcost: '',
            invalidUnitcostCSS: '',
            LSPcost: LSPprice,
            RSPcost: RSPprice,
            salesitemAveragetcost: rdata.data.itemMaster.itemasterAverageprice ? rdata.data.itemMaster.itemasterAverageprice : rdata.data.itemMaster.itemasterBaseprice,
            salesitemogUnitcost: LSPprice,
            // salesitemVAT: (parseFloat(LSPprice) * parseFloat(this.vat)).toFixed(2),
            // amount: totalCost
          });
        }
      } else {

      }
    });
    this.updateNetAmount();
  }

  onBrandChange(brandId: any, index: any, partNumber: any) {
    const salesItems = this.createSalesParams.get('salesItems') as FormArray;
    salesItems.at(index).patchValue({
      salesitemUnitcost: '',
      LSPcost: null,
      RSPcost: null,
      invalidUnitcostCSS: '',
      salesitemVAT: 0,
      salesitemDisplayVAT: 0,
      salesitemValueId: '',
      attributeList: []
    });
    let itemNumber = this.createSalesParams.get('salesItems')?.value.filter((item: any) => item.salesitem === partNumber && item.attributeList.length == 0)[0].salesitemitemmaster.itemMaster.itemasterNumber;
    if (brandId) {
      this.itemasterService.getItemTypeListByPartNumnberAndBrand({ partNumber: itemNumber, brandId: brandId, companyId: this.createSalesParams.value.salesorderCompanyId }).subscribe((rdata: any) => {
        if (rdata.status === 'Success') {
          const outputArray: any[] = [];
          rdata.data.forEach((item: { itemattributeParentId: any; itemattributeValueId: any; }) => {
            const parentAttribute = item.itemattributeParentId;
            const existingAttribute = outputArray.find(attr => attr.attributeId === parentAttribute.attributeId);
            if (existingAttribute) {
              existingAttribute.attributeValueItems.push(item.itemattributeValueId);
            } else {
              const newAttribute = {
                ...parentAttribute,
                attributeValueItems: [item.itemattributeValueId]
              };
              outputArray.push(newAttribute);
            }
          });
          this.salesItems.controls[index].patchValue({ attributeList: outputArray, salesitemValueId: '' });
        }
      });
    } else {
      const salesItems = this.createSalesParams.get('salesItems') as FormArray;
      salesItems.at(index).patchValue({
        salesitembrand: '',
        attributeList: []
      });
    }
  }

  toggleCheckBox(event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    this.showLSP = checkbox.checked;
  }

  toggleCheckbox() {
  }

  createSalesOrder() {
    this.isSubmitForm = true;
    this.is_btn_active = true;
    this.salesItems.controls.forEach((item, i) => {
      const attributeList = item.get('attributeList')?.value;
      if (attributeList && attributeList.length > 0) {
        attributeList.forEach((attribute: any) => {
          if (attribute.attributeIsmandatory && !item.get('salesitemValueId')?.value) {
            item.get('salesitemValueId')?.markAsTouched();
          }
        });
      }
    });
    if (this.createSalesParams.valid) {
      const salesorderStatus = this.createSalesParams.get('salesorderStatus')?.value;
      // if (this.salesId == 0) {
      if (!this.createSalesParams.value.salesorderCustomer.customerIscredit) {
        const creditControl = this.createSalesParams.get('salesorderType');
        creditControl?.enable({ emitEvent: false });
        creditControl?.updateValueAndValidity({ emitEvent: false });
      }
      if (this.createSalesParams.value.salesorderStatus == 4 && this.createSalesParams.value.salesorderType === 0) {
        this.paymentForm = this.fb.group({
          paymentId: [null],
          paymentCustomer: [Object, Validators.required],
          paymentSalesId: [Object, Validators.required],
          paymentTransactionNumber: [''],
          paymentCardNumber: [''],
          paymentCardName: [''],
          paymentReferenceNumber: [''],
          paymentDate: [new Date(), Validators.required],
          paymentAmount: [null, [Validators.required, Validators.min(0)]],
          paymentBranch: [null, Validators.required],
          paymentType: [Object, Validators.required],
          paymentTypeName: [""],
          paymentMethod: ["", Validators.required],
          receiverId: ["", Validators.required],
          receiverName: [""],
          paymentReceivedBy: [Object],
          paymentChequeNumber: [''],
          paymentExpiryDate: [''],
          paymentBankName: [''],
          paymentMethodIsCardNumber: [false],
          paymentMethodIsCardName: [false],
          paymentMethodIsBankName: [false],
          paymentMethodIsReferenceNumber: [false],
          paymentMethodIsChequeNumber: [false],
          paymentMethodIsExpiryDate: [false],
          paymentMethodIsTransactionNumber: [false],
          paymentData: this.fb.array([]),
          paymentContactId: [this.createSalesParams.value.salesorderCustomerId],
          paymentContactName: [''],
          paymentContactNumber: ['']
        });
        const selectedCustomer = this.customerList.find(cust => cust.customerId === this.createSalesParams.value.salesorderCustomerId);
        this.createSalesParams.patchValue({ salesordercustomerName: selectedCustomer.customerName });
        this.service.payment_method_list().subscribe((rData: any) => {
          if (rData.status == "Success") {
            this.paymentMethodsList = rData.data
          }
        });
        this.ReceiptPaymentMethodModal.open();
      } else {
        if (this.selectedCustomer?.customerIscredit === true && this.createSalesParams.value.salesorderStatus != 0 && (parseFloat(this.selectedCustomer?.customerCreditLReached) + parseFloat(this.createSalesParams.value?.salesorderAmount)) > parseFloat(this.selectedCustomer?.customerCreditLimit)) {
          this.appService.createToast('Credit Limit Reached', 'warning');
          this.is_btn_active = false;
          return
        } else {
          this.service.sales_invoice_creation(this.createSalesParams.value).subscribe((rData: any) => {
            if (rData.status === 'Success') {
              if (salesorderStatus === 4) {
                this.router.navigate(['/access-module/sales/sales-order-invoice-list']);
                this.appService.createToast('Sales Order Invoice Created Successfully', 'success');
              } else {
                this.router.navigate(['/access-module/sales/sales-list']);
                this.appService.createToast('Sales Order Created Successfully', 'success');
              }
            } else if (rData.statusCode === 1008) {
              this.is_btn_active = false;
              this.appService.createToast('Enter Required field', 'error');
            }
          });
        }
      }
      // } 
      // else {
      //   if (this.createSalesParams.value.salesorderCustomer?.customerIscredit === true &&
      //     this.createSalesParams.value.salesorderStatus !=0 
      //     &&
      //      (parseFloat(this.createSalesParams.value.salesorderCustomer?.customerCreditLReached) + parseFloat(this.createSalesParams.value?.salesorderTotal)) > parseFloat(this.createSalesParams.value.salesorderCustomer?.customerCreditLimit)) {
      //     this.appService.createToast('Credit Limit Reached', 'warning');
      //     this.is_btn_active = false;
      //     return
      //   }else{
      //     if (!this.createSalesParams.value.salesorderCustomer.customerIscredit) {
      //       const creditControl = this.createSalesParams.get('salesorderType');
      //       creditControl?.enable({ emitEvent: false });
      //       creditControl?.updateValueAndValidity({ emitEvent: false });
      //     }
      //     if (this.createSalesParams.value.salesorderStatus == 4 && this.createSalesParams.value.salesorderType === 0) {
      //       this.paymentForm = this.fb.group({
      //         paymentId: [null],
      //         paymentCustomer: [Object, Validators.required],
      //         paymentSalesId: [Object, Validators.required],
      //         paymentTransactionNumber: [''],
      //         paymentCardNumber: [''],
      //         paymentCardName: [''],
      //         paymentReferenceNumber: [''],
      //         paymentDate: [new Date(), Validators.required],
      //         paymentAmount: [null, [Validators.required, Validators.min(0)]],
      //         paymentBranch: [null, Validators.required],
      //         paymentType: [Object, Validators.required],
      //         paymentTypeName: [""],
      //         paymentMethod: ["", Validators.required],
      //         receiverId: ["", Validators.required],
      //         receiverName: [""],
      //         paymentReceivedBy: [Object],
      //         paymentChequeNumber: [''],
      //         paymentExpiryDate: [''],
      //         paymentBankName: [''],
      //         paymentMethodIsCardNumber: [false],
      //         paymentMethodIsCardName: [false],
      //         paymentMethodIsBankName: [false],
      //         paymentMethodIsReferenceNumber: [false],
      //         paymentMethodIsChequeNumber: [false],
      //         paymentMethodIsExpiryDate: [false],
      //         paymentMethodIsTransactionNumber: [false],
      //         paymentData: this.fb.array([]),
      //         paymentContactId: [this.createSalesParams.value.salesorderCustomerId],
      //         paymentContactName: [''],
      //         paymentContactNumber: ['']
      //       });
      //       const selectedCustomer = this.customerList.find(cust => cust.customerId === this.createSalesParams.value.salesorderCustomerId);
      //       this.createSalesParams.patchValue({ salesordercustomerName: selectedCustomer.customerName });
      //       this.service.payment_method_list().subscribe((rData: any) => {
      //         if (rData.status == "Success") {
      //           this.paymentMethodsList = rData.data
      //         }
      //       });
      //       this.ReceiptPaymentMethodModal.open();
      //     }else{
      //   const salesItemsFormArray = this.createSalesParams.get('salesItems') as FormArray;
      //   const itemsToPush = this.finalsalesItems.filter(item => item.salesitemdeleteFlag === true);
      //   itemsToPush.forEach(item => {
      //     const salesItemFormGroup = this.fb.group({
      //       salesitemId: [item.salesitemId],
      //       salesitem: [item.salesitemitemmaster.itemMaster.itemasterNumber],
      //       salesitembrand: [item.salesitembrand],
      //       salesitemValueId: [item.salesitemValueId],
      //       salesitemitemmaster: [item.salesitemitemmaster],
      //       salesitemQuantity: [item.salesitemQuantity, Validators.required],
      //       salesitemUnitcost: [item.salesitemUnitcost, Validators.required],
      //       salesitemVAT: [item.salesitemVAT],
      //       salesitemDisplayVAT:[item.salesitemDisplayVAT],
      //       amount: ([((item.salesitemUnitcost * item.salesitemQuantity) + parseFloat(item.salesitemDisplayVAT)).toFixed(2)]),
      //       salesitemCreatedBy: [item.salesitemCreatedBy],
      //       salesitemCreatedOn: [item.salesitemCreatedOn],
      //       salesitemUpdatedBy: [item.salesitemUpdatedBy],
      //       salesitemUpdatedOn: [item.salesitemUpdatedOn],
      //       salesitemdeleteFlag: [item.salesitemdeleteFlag]
      //     });
      //     salesItemsFormArray.push(salesItemFormGroup);
      //   });
      //   this.service.sales_invoice_update(this.createSalesParams.value).subscribe((rData: any) => {
      //     if (rData.status === 'Success') {
      //       if (salesorderStatus === 4) {
      //         this.router.navigate(['/access-module/sales/sales-order-invoice-list']);
      //         this.appService.createToast('Sales Order Invoice Created Successfully', 'success');
      //       } else {
      //         this.router.navigate(['/access-module/sales/sales-list']);
      //         this.appService.createToast('Sales Order Updated Successfully', 'success');
      //       }
      //     } else if (rData.statusCode === 1008) {
      //       this.is_btn_active = false;
      //       this.appService.createToast('Enter Required field', 'error');
      //     }
      //   });
      //   }
      // }
      // }
    } else {
      this.is_btn_active = false;
      this.appService.createToast('Enter Required field1', 'error');
      this.logFormValidationErrors(this.createSalesParams)
    }
    this.is_btn_active = false;
  }

  logFormValidationErrors(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach((key: string) => {
      const control = formGroup.get(key);
      if (control && control.invalid) {
        const errors = control.errors;
        console.log(`Field: ${key}, Errors:`, errors);
      }
    });
  }

  get paymentData(): FormArray {
    return this.paymentForm.get('paymentData') as FormArray;
  }

  onChangePaymentMethod(event: any) {
    if (event) {
      const selectedMethod = this.paymentMethodsList.find(method => method.paymentMethodId === event);
      this.service.get_user_list().subscribe((rData: any) => {
        if (rData.status === 'Success') {
          this.userList = rData.data;
          const localUserId = atob(atob(atob(localStorage.getItem("userId")!)));
          const matchingUser = this.userList.find(user => String(user.userId) === localUserId);
          if (matchingUser) {
            this.paymentForm.patchValue({ receiverId: matchingUser.userId });
          } else {
          }
        }
      });
      this.toggleConditionalFields(selectedMethod);
    }
  }

  onChangeReceiver(event: any) {
    this.paymentForm.patchValue({
      paymentReceivedBy: event,
      receiverId: event.userId
    })
  }

  getPaymentMethodName(paymentMethodId: number): string {
    const method = this.paymentMethodsList.find((m) => m.paymentMethodId === paymentMethodId);
    return method ? method.paymentMethodName : '';
  }

  getReceiverName(receiverId: number): string {
    const receiver = this.userList.find((u) => u.userId === receiverId);
    return receiver ? receiver.userName : '';
  }

  addPaymentDetails(): void {
    // if (this.paymentForm.valid) {
    let totalpaying = 0.00;
    if (this.tableData.length > 0) {
      totalpaying = this.tableData.reduce((acc, control) => {
        return acc + parseFloat(control.amount);
      }, 0);
    }
    totalpaying = totalpaying + this.paymentForm.get('paymentAmount')?.value;
    if (totalpaying > this.createSalesParams.value.salesorderAmount) {
      this.appService.createToast('Enter a valid amount', 'warning');
      return;
    } else {
      const row = {
        paymentMethod: this.getPaymentMethodName(this.paymentForm.get('paymentMethod')?.value),
        receiverName: this.getReceiverName(this.paymentForm.get('receiverId')?.value),
        cardNumber: this.paymentForm.get('paymentCardNumber')?.value || '',
        cardName: this.paymentForm.get('paymentCardName')?.value || '',
        referenceNumber: this.paymentForm.get('paymentReferenceNumber')?.value || '',
        bankName: this.paymentForm.get('paymentBankName')?.value || '',
        chequeNumber: this.paymentForm.get('paymentChequeNumber')?.value || '',
        transactionNumber: this.paymentForm.get('paymentTransactionNumber')?.value || '',
        chequeDate: this.paymentForm.get('paymentExpiryDate')?.value || '',
        amount: this.paymentForm.get('paymentAmount')?.value || '',
      };
      this.tableData.push(row);
      const selectedMethod = this.paymentMethodsList.find(method => method.paymentMethodId === this.paymentForm.get('paymentMethod')?.value);
      const ReceiverDetails = this.userList.find(usr => usr.userId === this.paymentForm.get('receiverId')?.value);
      this.paymentData.push(this.fb.group({
        paymentSalesId: this.createSalesParams,
        paymentCardNumber: this.paymentForm.get('paymentCardNumber')?.value || '',
        paymentCardName: this.paymentForm.get('paymentCardName')?.value || '',
        paymentReferenceNumber: this.paymentForm.get('paymentReferenceNumber')?.value || '',
        paymentTransactionNumber: this.paymentForm.get('paymentTransactionNumber')?.value || '',
        paymentDate: new Date(),
        paymentAmount: this.paymentForm.get('paymentAmount')?.value || '',
        paymentCompany: this.createSalesParams.value.salesorderCompany,
        paymentType: selectedMethod,
        // paymentReceivedBy: this.paymentForm.value.paymentReceivedBy,
        paymentBankName: this.paymentForm.get('paymentBankName')?.value || '',
        paymentChequeNumber: this.paymentForm.get('paymentChequeNumber')?.value || '',
        paymentExpiryDate: this.paymentForm.get('paymentExpiryDate')?.value || '',
        paymentReceivedBy: ReceiverDetails
      }));
      this.paymentForm.patchValue({
        paymentMethod: "",
        paymentBankName: "",
        paymentChequeNumber: "",
        paymentCardNumber: "",
        paymentReferenceNumber: "",
        paymentCardName: "",
        paymentTransactionNumber: '',
        paymentExpiryDate: "",
        paymentAmount: "",
        paymentMethodIsReferenceNumber: false,
        paymentMethodIsCardName: false,
        paymentMethodIsCardNumber: false,
        paymentMethodIsTransactionNumber: false,
        paymentMethodIsBankName: false,
        paymentMethodIsChequeNumber: false,
        paymentMethodIsExpiryDate: false,
      });
      // this.paymentForm.reset();
      // } else {
      //   this.isSubmitParams = true;
      // }
    }
  }

  ngAfterViewInit() {
    this.attributeFields.changes.subscribe(() => {
      // Auto-focus logic when ViewChildren updates
    });
    setTimeout(() => {
      this.isFirstLoad = false; // Set to false after initial load
    }, 500);
  }

  getLoggedUserDetails(userId: any) {
    this.service.get_user_details_by_id({ userId: userId }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.LoggeduserDiscount = rData.data.userRole.roleDiscount;
      } else {
        this.appService.createToast('User Details Not Found', 'error');
        return;
      }
    });
  }

  getLockedatributeList(companyId: any) {
    this.itemasterService.getLockedatributeList({ companyId: companyId }).subscribe((rdata: any) => {
      if (rdata.status == 'Success') {
        this.attributeList = rdata.data;
      } else {
      }
    });
  }

  loadInitialData(companyId: any) {
    this.itemasterService.getUniqueItemMasterListByBranchId({ companyId: companyId, partNumber: "" }).subscribe((rdata: any) => {
      if (rdata.status == 'Success') {
        this.itemList = rdata.data.map((item: any) => {
          return {
            ...item,
            itemasterId: item.itemasterId,
            itemasterNumber: this.toUpperCase(item.itemasterNumber),
            unitName: " (" + this.capitalize(item.itemasterUnitId.unitName) + ")"
          };
        });
      }
    });
  }

  isValidInput(attribute: any): boolean {
    return attribute.attributevalueId ? true : false;
  }

  getAllCompanyList() {
    this.service.get_organization_details().subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.companyList = rData.data.organisationCompanys;
        if (this.userRoleLevel == 5 && this.salesId == 0) {
          this.createSalesParams.patchValue({ salesorderCompanyId: this.selectedCompanyId });
          this.onCompanyChange(this.selectedCompanyId);
        }
      }
    });
  }

  setupValueChanges(): void {
    this.createSalesParams.get('salesorderType')?.valueChanges.subscribe((value) => {
      const creditControl = this.createSalesParams.get('salesorderType');
      if (value === 0 && this.selectedCustomer?.customerIscredit === false) {
        creditControl?.setValue(0, { emitEvent: false });
        creditControl?.disable({ emitEvent: false });
      } else {
        creditControl?.enable({ emitEvent: false });
      }
      creditControl?.updateValueAndValidity({ emitEvent: false });
    });
  }

  removePaymentRow(i: any) {
    this.tableData.splice(i, 1);
    this.paymentData.removeAt(i);
  }

  get totalAmount(): number {
    return this.tableData.reduce((sum, row) => sum + row.amount, 0);
  }

  closeModal() {
    this.pmethod = '';
    this.paymentMethod = null;
    this.ReceiptPaymentMethodModal.close();
  }

  toggleConditionalFields(paymentMethod: any) {
    if (paymentMethod && paymentMethod.paymentMethodIsChequeNumber) {
      this.paymentForm.get('paymentChequeNumber')?.setValidators([Validators.required]);
    } else {
      this.paymentForm.get('paymentChequeNumber')?.clearValidators();
    }
    if (paymentMethod && paymentMethod.paymentMethodIsExpiryDate) {
      this.paymentForm.get('paymentExpiryDate')?.setValidators([Validators.required]);
    } else {
      this.paymentForm.get('paymentExpiryDate')?.clearValidators();
    }
    this.paymentForm.get('paymentChequeNumber')?.updateValueAndValidity();
    this.paymentForm.get('paymentExpiryDate')?.updateValueAndValidity();
    this.paymentForm.patchValue({
      paymentType: paymentMethod,
      paymentMethodIsCardName: paymentMethod.paymentMethodIsCardName,
      paymentMethodIsCardNumber: paymentMethod.paymentMethodIsCardNumber,
      paymentMethodIsBankName: paymentMethod.paymentMethodIsBankName,
      paymentMethodIsChequeNumber: paymentMethod.paymentMethodIsChequeNumber,
      paymentMethodIsExpiryDate: paymentMethod.paymentMethodIsExpiryDate,
      paymentMethodIsTransactionNumber: paymentMethod.paymentMethodIsTransactionNumber,
      paymentMethodIsReferenceNumber: paymentMethod.paymentMethodIsReferenceNumber
    })
  }

  onSubmit() {
    const totalAmount = this.paymentData.value.reduce((acc: number, control: { paymentAmount: string; }) => {
      return acc + parseFloat(control.paymentAmount);
    }, 0);
    // const invoiceAmount = (parseFloat(this.createSalesParams.value?.salesorderAmount) + parseFloat(this.invoiceDetails?.salesorderVAT || 0) - parseFloat(this.invoiceDetails?.salesorderDiscount || 0)).toFixed(2);
    if (totalAmount != this.createSalesParams.value?.salesorderAmount) {
      this.appService.createToast('Invoice amount and paying amount should be same', 'warning');
      return;
    } else {
      if (this.salesId == 0) {
        this.service.sales_invoice_creation(this.createSalesParams.value).subscribe((rData: any) => {
          if (rData.status === 'Success') {
            let paymentData = this.paymentData.value.map((item: any) => {
              return {
                ...item,
                paymentSalesId: rData.data,
              };
            });
            this.service.sales_receipt_creation(paymentData).subscribe((rData: any) => {
              if (rData.status === 'Success') {
                this.appService.createToast('Sales Order Created Successfully', 'success');
                this.router.navigate(['/access-module/sales/sales-order-invoice-list']);
              } else if (rData.statusCode === 1008) {
                this.appService.createToast('Enter Required field', 'error');
              }
            });
          } else if (rData.statusCode === 1008) {
            this.ReceiptPaymentMethodModal.close();
            this.is_btn_active = false;
            this.appService.createToast('Enter Required field', 'error');
          }
        });
      } else if (this.salesId != 0) {
        const salesorderStatus = this.createSalesParams.get('salesorderStatus')?.value;
        if (this.createSalesParams.value.salesorderCustomer?.customerIscredit === true &&
          this.createSalesParams.value.salesorderStatus != 0
          &&
          (parseFloat(this.createSalesParams.value.salesorderCustomer?.customerCreditLReached) + parseFloat(this.createSalesParams.value?.salesorderTotal)) > parseFloat(this.createSalesParams.value.salesorderCustomer?.customerCreditLimit)) {
          this.appService.createToast('Credit Limit Reached', 'warning');
          this.is_btn_active = false;
          return
        } else {
          if (!this.createSalesParams.value.salesorderCustomer.customerIscredit) {
            const creditControl = this.createSalesParams.get('salesorderType');
            creditControl?.enable({ emitEvent: false });
            creditControl?.updateValueAndValidity({ emitEvent: false });
          }
          const salesItemsFormArray = this.createSalesParams.get('salesItems') as FormArray;
          const itemsToPush = this.finalsalesItems.filter(item => item.salesitemdeleteFlag === true);
          itemsToPush.forEach(item => {
            const salesItemFormGroup = this.fb.group({
              salesitemId: [item.salesitemId],
              salesitem: [item.salesitemitemmaster.itemMaster.itemasterNumber],
              salesitembrand: [item.salesitembrand],
              salesitemValueId: [item.salesitemValueId],
              salesitemitemmaster: [item.salesitemitemmaster],
              salesitemQuantity: [item.salesitemQuantity, Validators.required],
              salesitemUnitcost: [item.salesitemUnitcost, Validators.required],
              salesitemVAT: [item.salesitemVAT],
              salesitemDisplayVAT: [item.salesitemDisplayVAT],
              amount: ([((item.salesitemUnitcost * item.salesitemQuantity) + parseFloat(item.salesitemDisplayVAT)).toFixed(2)]),
              salesitemCreatedBy: [item.salesitemCreatedBy],
              salesitemCreatedOn: [item.salesitemCreatedOn],
              salesitemUpdatedBy: [item.salesitemUpdatedBy],
              salesitemUpdatedOn: [item.salesitemUpdatedOn],
              salesitemdeleteFlag: [item.salesitemdeleteFlag]
            });
            salesItemsFormArray.push(salesItemFormGroup);
          });
          this.service.sales_invoice_update(this.createSalesParams.value).subscribe((rData: any) => {
            if (rData.status === 'Success') {
              if (salesorderStatus === 4) {
                this.router.navigate(['/access-module/sales/sales-order-invoice-list']);
                this.appService.createToast('Sales Order Invoice Created Successfully', 'success');
              } else {
                this.router.navigate(['/access-module/sales/sales-list']);
                this.appService.createToast('Sales Order Updated Successfully', 'success');
              }
            } else if (rData.statusCode === 1008) {
              this.is_btn_active = false;
              this.appService.createToast('Enter Required field', 'error');
            }
          });
        }
      }
    }
    // } else {
    //   this.appService.createToast('Enter Required field', 'error');
    // }
  }

  SavePayLaterDetails() {
    if (this.paymentForm.value.paymentContactNumber && this.createSalesParams.value.salesordercustomerName) {
      this.createSalesParams.patchValue({
        salesorderStatus: 10,
        salesordercustomerContact: this.paymentForm.value.paymentContactNumber
      });
      if (this.salesId == 0) {
        this.service.sales_invoice_creation(this.createSalesParams.value).subscribe((rData: any) => {
          if (rData.status === 'Success') {
            this.appService.createToast('Sales Order Created Successfully', 'success');
            this.router.navigate(['/access-module/sales/sales-order-invoice-list']);
          } else if (rData.statusCode === 1008) {
            this.ReceiptPaymentMethodModal.close();
            this.is_btn_active = false;
            this.appService.createToast('Enter Required field', 'error');
          }
        });
      } else {
        const salesorderStatus = this.createSalesParams.get('salesorderStatus')?.value;
        this.service.sales_invoice_update(this.createSalesParams.value).subscribe((rData: any) => {
          if (rData.status === 'Success') {
            if (salesorderStatus === 4) {
              this.router.navigate(['/access-module/sales/sales-order-invoice-list']);
              this.appService.createToast('Sales Order Invoice Created Successfully', 'success');
            } else {
              this.router.navigate(['/access-module/sales/sales-list']);
              this.appService.createToast('Sales Order Updated Successfully', 'success');
            }
          } else if (rData.statusCode === 1008) {
            this.is_btn_active = false;
            this.appService.createToast('Enter Required field', 'error');
          }
        });
      }
    } else {
      this.appService.createToast('Enter Required field2', 'error');
    }
  }

  printView(): void {
    this.isPrint = true;
    const printSettings = {
      orderId: this.salesId,
    };
    console.log(printSettings);
    this.service.salePerformaInvoicePrint(printSettings).subscribe((blob) => {
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        pdfWindow.onload = () => {
          pdfWindow.print();
        };
        this.isPrint = false;
      }
    });
  };
}
