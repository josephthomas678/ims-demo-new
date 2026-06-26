import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormArray } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime, Subject, switchMap } from 'rxjs';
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
  selector: 'app-sales-order-return',
  templateUrl: './sales-order-return.component.html',
  styleUrls: ['./sales-order-return.component.css']
})
export class SalesOrderReturnComponent {

  userRoleLevel: number = 1;
  salesReturnCreateForm!: FormGroup;
  companyList: any[] = [];
  branchList: any[] = [];
  customerList: any[] = [];
  salesMargin: any = 0;
  isSelectAll = false;
  isSubmitForm = false;
  vat: any = 0;
  customerInvoiceList: any[] = [];
  previousValues: { [key: number]: string } = {};
  salesorderId!: any;
  selectedCustomer: any;
  contactNumber: string = '';
  shippingAddress: string = '';
  emailId: string = '';
  customername: string = '';
  isAdminApproval = false;
  minDate!: string;
  maxDate!: string;
  pricestandardData: any;
  customerUtilizedCredit: any;
  customerCreditLimit: any;
  searchSubject = new Subject<string>();
  customerAvailableCredit: any;
  companyId: any = '';
  branchId: any = '';
  is_btn_active: boolean = false;

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    public itemasterService: ItemMasterService,
    private route: ActivatedRoute,
    private appService: AppService,
    private router: Router,
  ) {
    this.salesReturnCreateForm = this.fb.group({
      itemstockId: [''],
      salesorderId: [''],
      purchaseorderId: [''],
      costsheetPurchaseOrder: [Object],
      salesorderInvoiceNumber: ['', [Validators.required]],
      salesorderInvoiceNumberView: [''],
      costsheetSupplierInvoiceDate: ['', [Validators.required]],
      costsheetCompanyId: ['', [Validators.required]],
      costsheetCompany: [Object],
      salesorderBranchId: ['', [Validators.required]],
      salesorderBranch: [Object],
      costsheetSupplierInvoice: [Object],
      costsheetItems: [Object],
      salesItems: this.fb.array([]),
      costsheetNote: [''],
      costsheetTotal: ['0.00'],
      salesorderDiscount: ['0.00'],
      costsheetVAT: ['0.00'],
      costsheetNetAmount: ['0.00'],
      totalPurchaseCost: ['0.00'],
      supplierName: [''],
      supplierCountryCode: [''],
      supplierContactNumber: [''],
      supplierEmail: [''],
      purchaseorderNumber: [''],
      purchaseorderType: [''],
      purchaseorderReference: [''],
      purchaseorderDate: [''],
      costsheetStatus: [0],
      branchDetails: [Object],
      branchName: [''],
      supplierAddress: [''],
      purchaseorderTransactionType: [''],
      purchaseorderdeliveryDate: [''],
      purchaseorderdeliveryAddress: [''],
      purchaseorderNote: [''],
      customerName: [''],
      salespersonName: [''],
      status: [5],
      salesorderType: [{ value: 0, disabled: true }],
      salesorderStatus: [''],
      salesorderInvoiceDate: [new Date().toISOString().split('T')[0]],
      salesorderTotal: [''],
      salesorderVAT: [''],
      salesReturnTotal: [''],
      salesReturnVAT: [''],
      salesReturnNET: [''],
      salesorderCreatedBy: [''],
      salesorderCompany: [''],
      saleReturnTotalReturnQuantity: [0]
    });
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.companyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.branchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.salesReturnCreateForm.patchValue({
        costsheetCompanyId: this.companyId,
        salesorderBranchId: this.branchId
      });
      this.onCompanyChange(this.companyId);
      this.onBranchChange(this.branchId);
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem('userCompanies') || '')));
      this.companyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName,
        };
      });
      this.onCompanyChange(this.companyId);
      this.salesReturnCreateForm.patchValue({
        costsheetCompanyId: this.companyId,
      });
    }
    // if (this.userRoleLevel == 5) {
    //   this.companyId = (localStorage.getItem('selectedCompanyId'));
    //   this.branchId = localStorage.getItem('selectedBranchId');
    //   this.salesReturnCreateForm.patchValue({
    //     salesorderCompanyId: atob(atob(atob(this.companyId))),
    //     salesorderBranchId: atob(atob(atob(this.branchId)))
    //   });
    //   this.onCompanyChange(atob(atob(atob(this.companyId))));
    //   this.onBranchChange(atob(atob(atob(this.branchId))));
    // }
  }

  ngOnInit(): void {
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];
    const maxDate = new Date();
    maxDate.setFullYear(today.getFullYear() + 1);
    this.maxDate = maxDate.toISOString().split('T')[0];
    this.route.queryParams.subscribe(params => {
      this.salesorderId = Number(atob(atob(params['param'])));
    });
    if (this.salesorderId != 0) {
      this.onSalesOrderNumberChange(this.salesorderId);
    } else {
      // this.createPurchaseRow();
      // this.addPurchaseRow();
    }
    this.getAllCompanyList();
    this.searchSubject.pipe(
      debounceTime(300),
      switchMap(invoiceNumber => {
        return this.service.getSalesOrderListByBranchId({
          branchId: this.salesReturnCreateForm.value.salesorderBranchId,
          invoiceNumber
        });
      })
    ).subscribe((rdata: any) => {
      if (rdata.status === 'Success') {
        this.customerInvoiceList = rdata.data.map((order: any) => ({
          ...order,
          salesorderId: order.salesorderId,
          salesorderInvoiceNumber: order.salesorderInvoiceNumber,
          customerDisplayName: order.salesorderCustomer?.customerType === 1
            ? order.salesorderCustomer?.customerCompanyName
            : order.salesorderCustomer?.customerContactName
        }));
      }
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

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  getAllCompanyList() {
    this.service.get_organization_details().subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.companyList = rData.data.organisationCompanys.map((item: any) => {
          return {
            ...item,
            companyNameView: this.toUpperCase(item.companyName),
          };
        });
        if (this.userRoleLevel == 5 && this.salesorderId == 0) {
          this.salesReturnCreateForm.patchValue({
            costsheetCompanyId: this.companyId
          });
          this.onCompanyChange(this.companyId);
        }
      }
    });
  }

  getTaxingDetailsbycompanyId($event: any) {
    this.service.get_taxing_scheme_by_company({ "companyId": $event }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.vat = rData.data.taxingRate ? parseFloat(rData.data.taxingRate) / 100 : 0.00;
      }
    });
  }

  onCompanyChange($event: any) {
    this.selectedCustomer = null;
    this.customerList = [];
    this.branchList = [];
    this.companyId = $event;
    const selectedCompany = this.companyList.find(comp => comp.companyId === $event);
    this.salesReturnCreateForm.patchValue({
      salesorderCompany: selectedCompany,
      salesorderBranchId: '',
      salesorderBranch: "",
      salesorderType: ""
    });
    this.service.getBranchListByCompany({ "companyId": $event }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.branchList = rData.data.map((item: any) => {
          return {
            ...item,
            branchNameView: this.toUpperCase(item.branchName),
          };
        });
        if (this.salesorderId == 0) {
          this.service.sales_margin_list_by_companyId({ "companyId": $event }).subscribe((rData: any) => {
            if (rData.status == "Success") {
              if (rData.data.length == 0) {
                Swal.fire({
                  icon: 'warning',
                  title: 'Margins are not yet created?',
                  text: 'This action will redirect the margin settings page. Do you want to proceed?',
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
                    this.router.navigate(['/access-module/settings/general-settings'], {});
                  }
                });
              }
              this.salesMargin = rData.data.salesMargin !== null ? rData.data.salesMargin / 100 : 0;
            }
          });
        }
        if (this.userRoleLevel == 5 && this.salesorderId == 0) {
          this.salesReturnCreateForm.patchValue({
            salesorderBranchId: this.branchId
          });
          this.onBranchChange(this.branchId);
        }
      }
      if (this.salesReturnCreateForm.value.salesorderId == '') {
        this.getTaxingDetailsbycompanyId($event)
      }
    });
  }

  onBranchChange($event: any) {
    const selectedBranch = this.branchList.find(branch => branch.branchId === Number($event));
    this.salesReturnCreateForm.patchValue({
      salesorderBranchId: $event,
      salesorderBranch: selectedBranch
    });
    this.branchId = $event;
    this.getDatasForPurchase(this.companyId)
  }

  onItemChange($event: any): void {
    const InvoiceNumber = $event.target.value;
    if (this.previousValues !== InvoiceNumber) {
      this.previousValues = InvoiceNumber;
      this.searchSubject.next(InvoiceNumber);
    }
  }

  // onItemChange($event:any): void {
  //   const InvoiceNumber = $event.target.value;
  //   if (this.previousValues !== InvoiceNumber) {
  //     this.previousValues = InvoiceNumber;
  //     this.service.getSalesOrderListByBranchId({ branchId: this.salesReturnCreateForm.value.salesorderBranchId, invoiceNumber: InvoiceNumber }).subscribe((rdata: any) => {
  //       if (rdata.status == 'Success') {
  //         this.customerInvoiceList = rdata.data.map((order: any) => {
  //           return {
  //             ...order,
  //             salesorderId:order.salesorderId,
  //             salesorderInvoiceNumber: order.salesorderInvoiceNumber,
  //             customerDisplayName:order.salesorderCustomer?.customerType === 1 ? order.salesorderCustomer?.customerCompanyName : order.salesorderCustomer?.customerContactName
  //           };
  //         });
  //       }
  //     });
  //   }
  // }

  get salesItems(): FormArray {
    return this.salesReturnCreateForm.get('salesItems') as FormArray;
  }

  onSalesOrderNumberChange($event: any): void {
    const selectedItemID = $event;
    if (selectedItemID) {
      this.service.getAllSalesDetailsById({ salesorderId: selectedItemID }).subscribe(async (rData: any) => {
        if (rData.status == "Success") {
          // const creditControl = this.salesReturnCreateForm.get('salesorderType');
          // creditControl?creditControl.disable({ emitEvent: false }):"";
          this.getTaxingDetailsbycompanyId(rData.data.salesorderCompany.companyId);
          this.selectedCustomer = rData.data.salesorderCustomer;
          this.contactNumber = rData.data.salesorderCustomer != null ? rData.data.salesorderCustomer.customerCountryCode + rData.data.salesorderCustomer.customerContactNumber : "Email not registered";
          this.emailId = rData.data.salesorderCustomer != null ? rData.data.salesorderCustomer.customerContactEmail : " - ";
          this.customername = rData.data.salesorderCustomer?.customerType === 1 ? rData.data.salesorderCustomer?.customerCompanyName : rData.data.salesorderCustomer?.customerContactName;
          this.customerUtilizedCredit = this.selectedCustomer.customerCreditLReached == null ?
            ((0).toFixed(2)) :
            (this.pricestandardData ?
              this.formatPrice(Number((this.selectedCustomer.customerCreditLReached).toFixed(2)), this.pricestandardData['priceStandardName'], false) :
              ((this.selectedCustomer.customerCreditLReached).toFixed(2)))
          const customerAvailableCredit = (parseFloat(this.selectedCustomer.customerCreditLimit) - parseFloat(this.selectedCustomer.customerCreditLReached)).toFixed(2)
          this.customerAvailableCredit = this.selectedCustomer.customerCreditLReached == null ?
            (this.formatPrice(Number(this.selectedCustomer.customerCreditLimit ? (this.selectedCustomer.customerCreditLimit).toFixed(2) : 0.00), this.pricestandardData['priceStandardName'], false)) :
            (this.pricestandardData ?
              this.formatPrice(Number(customerAvailableCredit), this.pricestandardData['priceStandardName'], false) :
              (customerAvailableCredit))
          this.customerCreditLimit =
            (this.pricestandardData ?
              this.formatPrice(this.selectedCustomer.customerCreditLimit ? (this.selectedCustomer.customerCreditLimit).toFixed(2) : 0.00, this.pricestandardData['priceStandardName'], false) :
              this.selectedCustomer.customerCreditLimit ? (this.selectedCustomer.customerCreditLimit).toFixed(2) : 0.00)
          const address = this.selectedCustomer.customerAddress.find((addr: { custAddressPrimary: string; }) => addr.custAddressPrimary === "1");
          if (address) {
            this.shippingAddress = address.custAddressDetails;
          } else {
            this.shippingAddress = 'Address not available';
          }
          this.onCompanyChange(rData.data.salesorderCompany.companyId);
          this.salesReturnCreateForm.patchValue({
            salesorderId: rData.data.salesorderId,
            salesorderInvoiceNumber: rData.data.salesorderInvoiceNumber,
            salesorderCustomerId: rData.data.salesorderCustomer.customerId,
            salesorderCustomer: rData.data.salesorderCustomer,
            salesorderCompanyId: rData.data.salesorderCompany.companyId,
            salesorderCompany: rData.data.salesorderCompany,
            salesorderBranchId: rData.data.salesorderBranch.branchId,
            salesorderBranch: rData.data.salesorderBranch,
            salesorderType: rData.data.salesorderType,
            salesorderStatus: rData.data.salesorderStatus,
            salesorderNote: rData.data.salesorderNote,
            salesorderTotal: rData.data.salesorderTotal.toFixed(2),
            salesorderDiscount: rData.data.salesorderDiscount ? rData.data.salesorderDiscount.toFixed(2) : 0.00,
            salesorderVAT: rData.data.salesorderVAT.toFixed(2),
            salesReturnTotal: rData.data.salesReturnTotal,
            salesReturnVAT: rData.data.salesReturnVAT,
            salesorderCreatedBy: rData.data.salesorderCreatedBy,
            salesorderAmount: ((rData.data.salesorderTotal + rData.data.salesorderVAT) - rData.data.salesorderDiscount || 0).toFixed(2),
          });
          (this.salesItems as FormArray).clear();
          rData.data.salesItems.forEach((item: any, index: number) => {
            this.salesItems.push(this.fb.group({
              salesitemId: [item.salesitemId],
              salesitem: [item.salesitemitemmaster.itemMaster.itemasterNumber],
              salesitembrand: [item.salesitemitemmaster.iteminventoryBrandId.brandId],
              salesitembrandName: [item.salesitemitemmaster.iteminventoryBrandId.brandName],
              salesitemtype: null,
              returnitemView: [item.salesitemitemmaster.itemMaster.itemasterNumber + '-' + this.toUpperCase(item.salesitemitemmaster.itemMaster.itemasterName)],
              returnitemName: [item.salesitemitemmaster.itemMaster.itemasterName],
              salesitemAveragetcost: [item.salesitemAveragetcost],
              salesitemValueId: [item.salesitemitemmaster.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueId],
              salesitemType: [item.salesitemitemmaster.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueContent],
              salesitemitemmaster: [item.salesitemitemmaster],
              salesitemQuantity: [item.salesitemQuantity],
              salesitemUnitcost: [item.salesitemUnitcost],
              salesitemogUnitcost: [item.salesitemUnitcost],
              salesitemReturnedQuantity: item.salesitemReturnedQuantity,
              salesItemReturnQuantity: item.salesItemReturnQuantity,
              salesItemReturnUnitcost: item.salesItemReturnUnitcost,
              salesItemReturnVAT: item.salesItemReturnVAT,
              salesitemVAT: [item.salesitemVAT],
              salesItemTotalCost: (item.salesitemUnitcost * item.salesitemQuantity).toFixed(2),
              salesItemTotalVAT: (item.salesitemVAT * item.salesitemQuantity).toFixed(2),
              amount: [((item.salesitemUnitcost + item.salesitemVAT) * item.salesitemQuantity).toFixed(2)],
              itemreturnAmount: [((item.salesitemUnitcost * item.salesItemReturnQuantity)).toFixed(2)],
              itemreturnVAT: [((item.salesitemVAT * item.salesItemReturnQuantity)).toFixed(2)],
              salesitemCreatedBy: [item.salesitemCreatedBy],
              salesitemCreatedOn: [item.salesitemCreatedOn],
              salesitemUpdatedBy: [item.salesitemUpdatedBy],
              salesitemUpdatedOn: [item.salesitemUpdatedOn],
              salesitemdeleteFlag: [item.salesitemdeleteFlag],
              itemClass:[item.salesitemitemmaster?.itemMaster?.itemasterStockClass]
              // attributeList: [outputArray]
            }));
          });
          // this.updateNetAmount();
          // this.isLoading = false;
        }
      });
    }
  }

  onDiscard() {
    Swal.fire({
      icon: 'warning',
      title: 'Discard this Sales Order Return?',
      text: "The changes may not be saved and redirect to sales order return list. Do you want to proceed?",
      showCancelButton: true,
      confirmButtonText: 'DISCARD',
      cancelButtonText: 'CANCEL',
      reverseButtons: true,
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup',
      }
    }).then((result) => {
      if (result.value) {
        this.router.navigate(['/access-module/sales/sales-return-list']);
      }
    })
  }

  onReturnQuantityChange(item: any, index: number) {
    if ((parseFloat(item.salesitemQuantity)) >= parseFloat(item.salesItemReturnQuantity) + parseFloat(item.salesitemReturnedQuantity ? item.salesitemReturnedQuantity : 0)) {
      const returnAmount = parseFloat(item.salesitemUnitcost) * parseFloat(item.salesItemReturnQuantity);
      this.salesItems.controls[index].patchValue({
        salesItemReturnUnitcost: (returnAmount).toFixed(2),
        salesItemReturnVAT: ((item.salesitemVAT) * item.salesItemReturnQuantity).toFixed(2),
        itemreturnAmount: (returnAmount).toFixed(2),
        itemreturnVAT: ((item.salesitemVAT) * item.salesItemReturnQuantity).toFixed(2)
      });
      const totalAmount = this.salesItems.controls.reduce((acc, control) => {
        const amount = control.get('salesitemUnitcost')?.value;
        const quantity = control.get('salesItemReturnQuantity')?.value;
        return acc + (Number(amount) * Number(quantity) || 0);
      }, 0);
      const totalVAT = this.salesItems.controls.reduce((acc, control) => {
        const amount = control.get('itemreturnVAT')?.value;
        return acc + (Number(amount) || 0);
      }, 0);
      const totalNetAmount = totalAmount + totalVAT;
      const totalReturnQTY = this.salesItems.controls.reduce((sum, control) => {
        const qty = parseFloat(control.get('salesItemReturnQuantity')?.value) || 0;
        return sum + qty;
      }, 0);
      this.salesReturnCreateForm.patchValue({
        salesReturnTotal: totalAmount,
        salesReturnVAT: totalVAT,
        salesReturnNET: totalNetAmount,
        saleReturnTotalReturnQuantity: Number(totalReturnQTY)
      })
      this.isAdminApproval = true;
    } else {
      this.salesItems.controls[index].patchValue({
        salesItemReturnQuantity: '',
        salesItemReturnUnitcost: 0.00,
        salesItemReturnVAT: 0.00,
        itemreturnAmount: 0.00,
        itemreturnVAT: 0.00,
      });
      if (item.salesItemReturnQuantity)
        this.appService.createToast('Return quantity couldn\'t exceed the Sale quantity', 'warning');
    }
  }

  saveSalesOrderReturn(status: any) {
    this.is_btn_active = true
    if (this.validateReturn()) {
      this.service.submitSalesOrderReturn(this.salesReturnCreateForm.value).subscribe((salesData: any) => {
        if (salesData.status === 'Success') {
          this.is_btn_active = false
          this.router.navigate(['/access-module/sales/sales-return-list']);
          this.appService.createToast('Sales Order Return Send to Admin Approval Successfully', 'success');
        } else if (salesData.statusCode === 1008) {
          this.is_btn_active = false
          this.appService.createToast('Enter Required field', 'error');
        }
      });
    } else {
      this.is_btn_active = false
      this.appService.createToast('Please provide a valid quantity', 'error');
    }
  }

  validateReturn() {
    return (Number(this.salesReturnCreateForm.value.saleReturnTotalReturnQuantity) > 0) ? true : false
  }

  getDatasForPurchase(companyId: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.pricestandardData = rData.data.pricestandardData;
      }
    });
  }

  oncheckboxChange(event: any) {
    if (event.target.checked) {
      this.salesItems.controls.forEach((control, index) => {
        if(Number((control.get('salesitemQuantity')?.value))!=Number((control.get('salesitemReturnedQuantity')?.value))){
        this.salesItems.controls[index].patchValue({
          salesitemUnitcost: control.get('salesitemUnitcost')?.value,
          // costsheetItemReturnVAT: (control.get('costsheetItemReturnTotalVAT')?.value / parseFloat(control.get('purchaseitemQuantity')?.value) - parseFloat(control.get('costsheetItemReturnedQuantity')?.value)).toFixed(2),
          itemreturnVAT: (control.get('salesitemVAT')?.value) * (control.get('salesitemQuantity')?.value).toFixed(2),
          salesItemReturnVAT: (control.get('salesitemVAT')?.value) * (control.get('salesitemQuantity')?.value).toFixed(2),
          salesItemReturnQuantity: parseFloat(control.get('salesitemQuantity')?.value) - parseFloat(control.get('salesitemReturnedQuantity')?.value),
          itemreturnAmount: (control.get('salesitemUnitcost')?.value) * (control.get('salesitemQuantity')?.value),
          salesItemReturnUnitcost: (control.get('salesitemUnitcost')?.value) * (control.get('salesitemQuantity')?.value),
          // costsheetItemReturnTotalVAT: (control.get('salesitemVAT')?.value / control.get('salesitemQuantity')?.value) * (parseFloat(control.get('salesitemQuantity')?.value) - parseFloat(control.get('salesItemReturnQuantity')?.value))
        });
      }
      });
      this.isAdminApproval = true;
      this.updateNetAmount()
    } else {
      this.salesItems.controls.forEach((control, index) => {
        this.salesItems.controls[index].patchValue({
          salesItemReturnQuantity: '',
          salesItemReturnUnitcost: 0.00,
          itemreturnAmount: 0.00,
          salesItemReturnVAT: 0.00,
          itemreturnVAT: 0.00
        });
      });
      this.isAdminApproval = false;
      this.updateNetAmount()
    }
  }

  updateNetAmount() {
    const totalAmount = this.salesItems.controls.reduce((acc, control) => {
      const amount = control.get('salesitemUnitcost')?.value;
      const quantity = control.get('salesItemReturnQuantity')?.value;
      return acc + (Number(amount) * Number(quantity) || 0);
    }, 0);
    const totalVAT = this.salesItems.controls.reduce((acc, control) => {
      const amount = control.get('itemreturnVAT')?.value;
      return acc + (Number(amount) || 0);
    }, 0);
    const totalNetAmount = totalAmount + totalVAT;
    const totalReturnQTY = this.salesItems.controls.reduce((sum, control) => {
      const qty = parseFloat(control.get('salesItemReturnQuantity')?.value) || 0;
      return sum + qty;
    }, 0);
    this.salesReturnCreateForm.patchValue({
      salesReturnTotal: totalAmount,
      salesReturnVAT: totalVAT,
      salesReturnNET: totalNetAmount,
      saleReturnTotalReturnQuantity: Number(totalReturnQTY)
    })
    this.isAdminApproval = true;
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