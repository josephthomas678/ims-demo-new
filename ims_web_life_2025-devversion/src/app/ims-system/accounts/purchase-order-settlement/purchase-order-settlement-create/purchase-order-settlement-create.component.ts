import { Component, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-purchase-order-settlement-create',
  templateUrl: './purchase-order-settlement-create.component.html',
  styleUrls: ['./purchase-order-settlement-create.component.css']
})

export class PurchaseOrderSettlementCreateComponent implements OnInit {

  @ViewChild('PaymentMethodModal') PaymentMethodModal !: ModalComponent;
  purchaseSettlementParams!: FormGroup;
  paymentForm!: FormGroup;
  isSubmitForm = false;
  is_btn_active: boolean = false;
  supplierList: any[] = [];
  companyList: any[] = [];
  userList: any[] = [];
  paymentMethodsList: any[] = [];
  minDate!: string;
  maxDate!: string;
  mainlist: boolean = false;
  maxDatestartandend!: string;
  supplierData: any
  iscostsheetData: boolean = false;
  costsheetList: any[] = [];
  selectedcostsheetList: any[] = [];
  filteredCostsheetList: any[] = [];
  searchCriteria: string = '';
  searchValue: string = '';
  discountValue: number = 0;
  isSubmitParams = false;
  tableData: any[] = [];
  isMarkAll = false;
  markedCost: String = '0.00';
  isDetailed: boolean = false;
  bankList: any[] = [];
  isPrint: boolean = false;
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    private router: Router,
    private appService: AppService,
  ) {
    this.purchaseSettlementParams = this.fb.group({
      purchasesettlementId: [''],
      poSettlementCompanyId: ['', [Validators.required]],
      purchasesettlementCompany: [Object],
      poSettlementBranchId: [''],
      purchasesettlementBranch: [Object],
      purchasesettlementSupplierId: ['', [Validators.required]],
      purchasesettlementSupplier: [Object],
      supplierDisplayName: [''],
      supplierContactNumber: [''],
      supplierEmail: [''],
      purchasesettlementItems: this.fb.array([]),
      purchasesettlementStartDate: [new Date().toISOString().split('T')[0], [Validators.required]],
      purchasesettlementEndDate: [new Date().toISOString().split('T')[0], [Validators.required]],
      purchasesettlementDate: [new Date().toISOString().split('T')[0]],
      purchasesettlementOpeningBalance: [''],
      purchasesettlementPayable: [''],
      poSettlementReceivableOutstanding: [''],
      purchasesettlementType: [Object],
      poSettlementpaymentTypeName: [""],
      poSettlementpaymentMethod: [""],
      poSettlementreceiverId: [""],
      poSettlementreceiverName: [""],
      purchasesettlementReceivedBy: [Object],
      poSettlementByName: [""],
      poSettlementpaymentReceivedBy: [Object],
      purchasesettlementChequeNumber: [''],
      poSettlementpaymentExpiryDate: [''],
      purchasesettlementBankName: [''],
      poSettlementpaymentTransactionNumber: [''],
      poSettlementpaymentMethodIsBankName: [false],
      poSettlementpaymentMethodIsChequeNumber: [false],
      poSettlementpaymentMethodIsExpiryDate: [false],
      purchasesettlementTransactionNumber: [false],
      purchasesettlementNote: [''],
      purchasesettlementStatus: ['0'],
      purchasesettlementPaidAmount: [''],
      purchasesettlementAmount: [''],
      purchasesettlementDiscountAmount: ['0'],
      purchasesettlementReturnAmount: [''],
      posettlementTotal: ['0'],
      posettlementVAT: ['0'],
      posettlementNet: ['0'],
      posettlementDiscount: ['0'],
      posettlementBalance: ['0.00'],
      poTotal: ['0'],
      poVAT: ['0'],
      poDiscount: ['0'],
      poNet: ['0'],
      totalnowpaying: ['0'],
      purchasesettlementPayments: this.fb.array([]),
      searchType: ['2'],
      posettlementPendingBalance: ['0.00'],
      posettlementNetAmount: ['0.00']
    });
    this.paymentForm = this.fb.group({
      paymentId: [null],
      paymentCustomer: [Object],
      paymentSalesId: [Object],
      paymentTransactionNumber: ['', Validators.required],
      paymentCardNumber: [''],
      paymentCardName: [''],
      paymentReferenceNumber: [''],
      // paymentDate: [new Date()],
      paymentDate: [new Date().toISOString().split('T')[0]],
      paymentAmount: [null, [Validators.min(0)]],
      paymentNote: [''],
      paymentBranch: [null],
      paymentType: [Object],
      paymentTypeName: [""],
      paymentMethod: ["", Validators.required],
      receiverId: ["", Validators.required],
      receiverName: [""],
      paymentReceivedBy: [Object],
      paymentChequeNumber: ['', Validators.required],
      paymentExpiryDate: [''],
      paymentBankId: [null],
      paymentBank: [null],
      paymentMethodIsCardNumber: [false],
      paymentMethodIsCardName: [false],
      paymentMethodIsBankName: [false],
      paymentMethodIsReferenceNumber: [false],
      paymentMethodIsChequeNumber: [false],
      paymentMethodIsExpiryDate: [false],
      paymentMethodIsTransactionNumber: [false],
    });
    this.purchaseSettlementParams.get('purchasesettlementDiscountAmount')?.valueChanges.subscribe((discountValue) => {
      const totalPaidAmount = this.purchaseSettlementParams.get('purchasesettlementPaidAmount')?.value;
      if (parseFloat(discountValue) > parseFloat(totalPaidAmount)) {
        this.appService.createToast('Discount cannot exceed the total amount.', 'warning');
        this.purchaseSettlementParams.get('purchasesettlementDiscountAmount')?.setValue(totalPaidAmount, {
          emitEvent: false,
        });
      }
    });
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      let branches = JSON.parse(atob(atob(localStorage.getItem("userBranches") || '')));
      this.purchaseSettlementParams.patchValue({
        poSettlementCompanyId: this.selectedCompanyId,
        purchasesettlementCompany: branches[0]?.userBranchMasterId?.branchCompany
      });
      this.getDatasForPurchase(this.selectedCompanyId);
      this.onCompanyChange(this.selectedCompanyId);
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      let branches = JSON.parse(atob(atob(localStorage.getItem("userBranches") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.purchaseSettlementParams.patchValue({
        poSettlementCompanyId: this.selectedCompanyId,
        // purchasesettlementCompany: branches[0]?.userBranchMasterId?.branchCompany
      });
      this.getDatasForPurchase(this.selectedCompanyId);
      this.onCompanyChange(this.selectedCompanyId);
    } else {
      this.getDatasForPurchase(-1);
    }
  }

  ngOnInit(): void {
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];
    const maxDate = new Date();
    maxDate.setFullYear(today.getFullYear() + 1);
    this.maxDate = maxDate.toISOString().split('T')[0];
    this.maxDatestartandend = today.toISOString().split('T')[0];
    this.getPaymentMethods();
    this.getDatasForPurchase(-1);
    this.selectedSettlementItemsRow();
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

  preventInvalidInput(event: KeyboardEvent) {
    const invalidChars = ['e', 'E', '+', '-'];
    if (invalidChars.includes(event.key)) {
      event.preventDefault();
    }
  }

  getDatasForPurchase(companyId: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.supplierList = rData.data.splrDetails;
        if (companyId == -1) {
          this.companyList = rData.data.orgDetail.organisationCompanys;
        }
        this.userList = rData.data.userList;
      }
    });
  }

  onCompanyChange($event: any) {
    const selectedCompany = this.companyList.find(comp => comp.companyId === $event);
    this.purchaseSettlementParams.patchValue({
      purchasesettlementCompany: selectedCompany,
      purchasesettlementSupplierId: "",
      supplierDisplayName: "",
      supplierContactNumber: "",
      supplierEmail: "",
    })
    this.getDatasForPurchase($event);
  }

  onSupplierChange(event: any) {
    if (event) {
      this.supplierData = this.supplierList.find(
        (supplier: any) => supplier.supplierId === parseInt(event)
      );
      this.purchaseSettlementParams.patchValue({
        purchasesettlementSupplier: this.supplierData,
        supplierDisplayName: this.supplierData.supplierDisplayName,
        supplierContactNumber: this.supplierData.supplierContactNumber,
        supplierEmail: this.supplierData.supplierEmail,
      });
      this.getPOSettlementDetails(true);
    } else {
      this.supplierData = null;
      this.costsheetList = [];
    }
  }

  onChangeReceiver(event: any) {
    this.purchaseSettlementParams.patchValue({
      purchasesettlementReceivedBy: event,
      poSettlementreceiverId: event.userId,
      poSettlementByName: event.userName
    })
  }

  toggleAllCheckboxes(): void {
    const markAllChecked = (document.getElementById('markAll') as HTMLInputElement).checked;
    this.filteredCostsheetList.forEach(invoice => {
      invoice.checked = markAllChecked;
      if (invoice.type === 0 && Array.isArray(invoice.returns) && invoice.returns.length > 0) {
        invoice.returns.forEach((ret: { checked: any; }) => {
          ret.checked = markAllChecked;
        });
      }
    });
    this.isMarkAll = markAllChecked;
    this.updateMarkedCost();
    this.markAllInvoices();
    if (!markAllChecked) {
      (this.purchaseSettlementParams.get('purchasesettlementItems') as FormArray).clear();
    }
    this.calculateTotal();
  }

  markAllInvoices(): void {
    (this.purchaseSettlementParams.get('purchasesettlementItems') as FormArray).clear();
    this.selectedcostsheetList = [];
    this.filteredCostsheetList.forEach(invoice => {
      if (!this.selectedcostsheetList.includes(invoice)) {
        if (invoice.checked) {
          invoice.balanceAmount = invoice.totalAmount - invoice.nowPaying;
          this.selectedcostsheetList.push(invoice);
          this.costsheetList = this.costsheetList.filter(item => item.costsheetId !== invoice.costsheetId);
          if (parseFloat(invoice.nowPaying) < (parseFloat(invoice.totalAmount) - parseFloat(invoice.settledAmount))) {
            invoice.costsheetStatus = 6;
          } else {
            invoice.costsheetStatus = 5;
          }
          this.purchasesettlementItems.push(this.fb.group({
            purchasesettlementItemcostsheetId: invoice.purchasesettlementItemType == 0 ? [invoice] : [invoice.costsheet],
            purchasesettlementItemPaidAmount: [invoice.nowPaying],
            purchasesettlementItemBalanceAmount: [invoice.purchasesettlementItemType == 0 ? ((parseFloat(invoice.totalAmount) - parseFloat(invoice.settledAmount)) - (parseFloat(invoice.nowPaying))).toFixed(2) : "0.00"],
            purchasesettlementItemType: invoice.purchasesettlementItemType,
            costsheetNumber: invoice.costsheet?.costsheetInvoiceNumber,
            costsheetCreatedDate: invoice.costsheetCreatedDate,
            costsheetSupplierInvoiceNumber: invoice.costsheet?.costsheetSupplierInvoiceNumber,
            costsheetSupplierInvoiceDate: invoice.costsheet?.costsheetSupplierInvoiceDate,
            purchaseorderNumber: invoice.purchaseorderNumber,
            costsheetTotal: invoice.costsheetTotal,
            costsheetVAT: invoice.costsheetVAT,
            totalAmount: invoice.totalAmount,
            costsheetStatus: invoice.costsheetStatus,
            type: invoice.type,
            costsheetId: invoice.costsheetId,
            costsheetReturnId: invoice.costsheetReturnId,
          }));
          if (invoice.returns.length > 0) {
            invoice.returns.forEach((eachReturn: {
              costsheetReturnInvoiceNumber: any; costsheetId: any; costsheet: { costsheetNumber: any; costsheetCreatedDate: any; costsheetSupplierInvoiceNumber: any; costsheetSupplierInvoiceDate: any; purchaseorderNumber: any; costsheetStatus: any; }; nowPaying: number; purchasesettlementItemType: any; costsheetTotal: any; costsheetVAT: any; totalAmount: any; type: any; returns: any; costsheetReturnId: any;
            }) => {
              this.purchasesettlementItems.push(this.fb.group({
                costsheetId: [eachReturn.costsheetId],
                purchasesettlementItemcostsheetId: eachReturn.costsheet,
                purchasesettlementItemPaidAmount: [eachReturn.nowPaying],
                purchasesettlementItemBalanceAmount: 0,
                purchasesettlementItemType: eachReturn.purchasesettlementItemType,
                costsheetNumber: eachReturn.costsheetReturnInvoiceNumber,
                costsheetCreatedDate: eachReturn.costsheet.costsheetCreatedDate,
                costsheetSupplierInvoiceNumber: eachReturn.costsheet.costsheetSupplierInvoiceNumber,
                costsheetSupplierInvoiceDate: eachReturn.costsheet.costsheetSupplierInvoiceDate,
                purchaseorderNumber: eachReturn.costsheet.purchaseorderNumber,
                costsheetTotal: eachReturn.costsheetTotal,
                costsheetVAT: eachReturn.costsheetVAT,
                totalAmount: eachReturn.totalAmount,
                costsheetStatus: eachReturn.costsheet.costsheetStatus,
                type: eachReturn.type,
                returns: eachReturn.returns,
                costsheetReturnId: eachReturn.costsheetReturnId,
              }));
            });
          } else if (!invoice.checked) {
            this.purchaseSettlementParams.patchValue({
              purchasesettlementReturnAmount: 0.00,
            })
          }
        }
      }
    });
    // this.selectedcostsheetList.sort((a, b) => a.costsheetId - b.costsheetId);
    this.calculateTotal();
  }

  updateMarkAllCheckboxState(): void {
    const allChecked = this.filteredCostsheetList.every(invoice => invoice.checked);
    const markAllCheckbox = document.getElementById('markAll') as HTMLInputElement;
    markAllCheckbox.checked = allChecked;
    this.updateMarkedCost();
  }

  getPaymentMethods() {
    this.service.payment_method_list().subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.paymentMethodsList = rData.data;
      } else {
      }
    });
  }

  onChangePaymentMethod(event: any) {
    const selectedMethod = this.paymentMethodsList.find(method => method.paymentMethodId === event);
    this.purchaseSettlementParams.patchValue({ poSettlementpaymentTypeName: selectedMethod.paymentMethodName });
    this.service.get_user_list().subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.userList = rData.data;
        const localUserId = atob(atob(atob(localStorage.getItem("userId")!)));
        const matchingUser = this.userList.find(user => String(user.userId) === localUserId);
        if (matchingUser) {
          this.purchaseSettlementParams.patchValue({ poSettlementreceiverId: matchingUser.userId, purchasesettlementReceivedBy: matchingUser, poSettlementByName: matchingUser.userName });
          this.paymentForm.patchValue({ receiverId: matchingUser.userId });
        } else {
        }
      }
    });
    if (event == 3 || event == 4) {
      this.service.getBankList().subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.bankList = rData.data;
        }
      });
    }
    this.toggleConditionalFields(selectedMethod);
  }

  addPaymentDetails(): void {
    // if (this.paymentForm.valid) {
    if ((this.paymentForm.get('paymentAmount')?.value && this.paymentForm.get('paymentAmount')?.value != null)) {
      let totalpaying = 0.00;
      if (this.tableData.length > 0) {
        totalpaying = this.tableData.reduce((acc, control) => {
          return acc + parseFloat(control.amount);
        }, 0);
      }
      totalpaying = totalpaying + this.paymentForm.get('paymentAmount')?.value;
      if (totalpaying > this.purchaseSettlementParams.value.purchasesettlementAmount) {
        this.appService.createToast('Enter a valid amount', 'warning');
        return;
      } else {
        const row = {
          paymentMethod: this.getPaymentMethodName(this.paymentForm.get('paymentMethod')?.value),
          receiverName: this.getReceiverName(this.paymentForm.get('receiverId')?.value),
          bankName: this.paymentForm.get('paymentBank')?.value || null,
          chequeNumber: this.paymentForm.get('paymentChequeNumber')?.value || '',
          cardNumber: this.paymentForm.get('paymentCardNumber')?.value || '',
          cardName: this.paymentForm.get('paymentCardName')?.value || '',
          referenceNumber: this.paymentForm.get('paymentReferenceNumber')?.value || '',
          transactionNumber: this.paymentForm.get('paymentTransactionNumber')?.value || '',
          chequeDate: this.paymentForm.get('paymentExpiryDate')?.value || '',
          amount: this.paymentForm.get('paymentAmount')?.value || '',
          paymentNote: this.paymentForm.get('paymentNote')?.value || '',
        };
        this.tableData.push(row);
        const selectedMethod = this.paymentMethodsList.find(method => method.paymentMethodId === this.paymentForm.get('paymentMethod')?.value);
        this.purchasesettlementPayments.push(this.fb.group({
          paymentSalesSettlementId: null,
          paymentCardNumber: this.paymentForm.get('paymentCardNumber')?.value || '',
          paymentCardName: this.paymentForm.get('paymentCardName')?.value || '',
          paymentReferenceNumber: this.paymentForm.get('paymentReferenceNumber')?.value || '',
          paymentTransactionNumber: this.paymentForm.get('paymentTransactionNumber')?.value || '',
          paymentDate: this.paymentForm.get('paymentDate')?.value || new Date(),
          paymentAmount: this.paymentForm.get('paymentAmount')?.value || 0,
          paymentCompany: this.purchaseSettlementParams.value.purchasesettlementCompany,
          paymentType: selectedMethod,
          paymentReceivedBy: this.purchaseSettlementParams.value.purchasesettlementReceivedBy,
          paymentBank: this.paymentForm.get('paymentBank')?.value || null,
          paymentChequeNumber: this.paymentForm.get('paymentChequeNumber')?.value || '',
          paymentExpiryDate: this.paymentForm.get('paymentExpiryDate')?.value || '',
          paymentNote: this.paymentForm.get('paymentNote')?.value || '',
        }));
        this.paymentForm.patchValue({
          paymentMethod: "",
          paymentBank: null,
          paymentChequeNumber: "",
          paymentCardNumber: "",
          paymentReferenceNumber: "",
          paymentCardName: "",
          paymentTransactionNumber: '',
          paymentExpiryDate: "",
          paymentAmount: "",
          paymentNote: '',
          paymentMethodIsReferenceNumber: false,
          paymentMethodIsCardName: false,
          paymentMethodIsCardNumber: false,
          paymentMethodIsTransactionNumber: false,
          paymentMethodIsBankName: false,
          paymentMethodIsChequeNumber: false,
          paymentMethodIsExpiryDate: false,
        });
      }
    } else {
      this.appService.createToast('Please Enter the amount.', 'warning');
    }
  }

  getPaymentMethodName(paymentMethodId: number): string {
    const method = this.paymentMethodsList.find((m) => m.paymentMethodId === paymentMethodId);
    return method ? method.paymentMethodName : '';
  }

  getReceiverName(receiverId: number): string {
    const receiver = this.userList.find((u) => u.userId === receiverId);
    return receiver ? receiver.userName : '';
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
    });
    this.purchaseSettlementParams.patchValue({
      purchasesettlementType: paymentMethod
    })
  }

  resetList() {
    const today = new Date().toISOString().split('T')[0];
    this.supplierData = ""
    this.purchaseSettlementParams.patchValue({
      poSettlementCompanyId: '',
      purchasesettlementSupplierId: '',
      poSettlementOpeningBalance: '',
      purchasesettlementOpeningBalance: '',
      purchasesettlementPayable: '',
      poSettlementReceivableOutstanding: '',
      poSettlementpaymentMethod: '',
      purchasesettlementAmount: '',
      purchasesettlementStartDate: today,
      purchasesettlementEndDate: today,
      poSettlementpaymentMethodIsReferenceNumber: false,
      poSettlementpaymentMethodIsCardNumber: false,
      poSettlementpaymentMethodIsCardName: false,
      poSettlementpaymentMethodIsBankName: false,
      poSettlementpaymentMethodIsTransactionNumber: false,
      poSettlementpaymentMethodIsExpiryDate: false,
      poSettlementpaymentMethodIsChequeNumber: false,
    });
    this.costsheetList = [];
    this.selectedcostsheetList = [];
  }

  getPriceDetails(type: boolean) {
    if (this.purchaseSettlementParams.value.purchasesettlementStartDate && this.purchaseSettlementParams.value.purchasesettlementEndDate && this.purchaseSettlementParams.value.poSettlementCompanyId && this.purchaseSettlementParams.value.purchasesettlementSupplierId) {
      this.loading();
      this.mainlist = true;
      if (document.getElementById('markAll')) {
        const markAllCheckbox = document.getElementById('markAll') as HTMLInputElement;
        const markAllChecked = markAllCheckbox.checked;
        if (markAllChecked) {
          markAllCheckbox.checked = false;
        }
      }
      (this.purchaseSettlementParams.get('purchasesettlementItems') as FormArray).clear();
      this.service.get_costsheetSettlement_list(this.purchaseSettlementParams.value).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          this.iscostsheetData = type;
          this.purchaseSettlementParams.patchValue({
            purchasesettlementOpeningBalance: rData.data.csopeningBalance
              ? (rData.data.csopeningBalance).toFixed(2)
              : "0.00",
            purchasesettlementPayable: rData.data.cspendingTotalAmount
              ? (rData.data.cspendingTotalAmount).toFixed(2)
              : "0.00",
            poSettlementReceivableOutstanding: (
              (rData.data.cspendingTotalAmount ? parseFloat(rData.data.cspendingTotalAmount) : 0) +
              (rData.data.csopeningBalance ? parseFloat(rData.data.csopeningBalance) : 0)
            ).toFixed(2)
          });
        }
      });
      this.getPOSettlementDetails(true);
    }
  }

  loading() {
    Swal.fire({
      title: 'Please Wait!',
      html: 'Data loading...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });
    this.costsheetList = [];
    this.filteredCostsheetList = [];
    this.selectedcostsheetList = [];
  }

  getPOSettlementDetails(type: boolean) {
    this.isSubmitForm = true;
    this.loading();
    this.costsheetList = [];
    let checkduplicateItems: { costsheetId: any; costsheetReturnId: any; }[] = [];
    this.purchaseSettlementParams.patchValue({
      purchasesettlementOpeningBalance: "0.00",
      purchasesettlementPayable: "0.00",
      poSettlementReceivableOutstanding: "0.00",
      purchasesettlementNote: "",
    });
    if (this.purchaseSettlementParams.valid) {
      if (this.purchaseSettlementParams.value.purchasesettlementStartDate && this.purchaseSettlementParams.value.purchasesettlementEndDate && this.purchaseSettlementParams.value.poSettlementCompanyId && this.purchaseSettlementParams.value.purchasesettlementSupplierId) {
        this.service.get_costsheetSettlement_list(
          {
            "poSettlementCompanyId": this.purchaseSettlementParams.value.poSettlementCompanyId,
            "purchasesettlementSupplierId": this.purchaseSettlementParams.value.purchasesettlementSupplierId,
            "purchasesettlementStartDate": this.purchaseSettlementParams.value.purchasesettlementStartDate,
            "purchasesettlementEndDate": this.purchaseSettlementParams.value.purchasesettlementEndDate,
            "searchType": this.purchaseSettlementParams.value.searchType
          }
        ).subscribe((rData: any) => {
          if (rData.status === 'Success') {
            this.iscostsheetData = type;
            this.purchaseSettlementParams.patchValue({
              purchasesettlementOpeningBalance: rData.data.csopeningBalance
                ? (rData.data.csopeningBalance).toFixed(2)
                : "0.00",
              purchasesettlementPayable: rData.data.cspendingTotalAmount
                ? (rData.data.cspendingTotalAmount).toFixed(2)
                : "0.00",
              poSettlementReceivableOutstanding: (
                (rData.data.cspendingTotalAmount ? parseFloat(rData.data.cspendingTotalAmount) : 0) +
                (rData.data.csopeningBalance ? parseFloat(rData.data.csopeningBalance) : 0)
              ).toFixed(2),
              purchasesettlementNote: "Towards settlement of invoice between " + this.formatDate(this.purchaseSettlementParams.value.purchasesettlementStartDate) + " And " + this.formatDate(this.purchaseSettlementParams.value.purchasesettlementEndDate),
            });
            this.costsheetList = rData.data.nonsettledcostsheetReturnDetails.map((element: any) => {
              return {
                ...element,
                supplierDisplayName: this.capitalize(element.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName),
                purchaseorderNumber: this.capitalize(element.costsheetReturnCostSheet.costsheetNumber),
                costsheetTotal: (-1 * (parseFloat(element.costsheetReturnTotal))).toFixed(2),
                costsheetSupplierInvoiceNumber: element.costsheetReturnCostSheet.costsheetSupplierInvoiceNumber,
                costsheetVAT: (-1 * (parseFloat(element.costsheetReturnVAT))).toFixed(2),
                discountAmount: parseFloat(element.costsheetReturnCostSheet?.costsheetDiscount).toFixed(2),
                totalAmount: (parseFloat(element.costsheetReturnTotal) + parseFloat(element.costsheetReturnVAT)).toFixed(2),
                nowPaying: (-1 * (parseFloat(element.costsheetReturnTotal) + parseFloat(element.costsheetReturnVAT))).toFixed(2),
                costsheetCreatedDate: element.costsheetReturnUpdatedOn,
                costsheetCreatedOn: element.costsheetReturnUpdatedOn,
                costsheetSupplierInvoiceDate: element.costsheetReturnDate,
                costsheetNumber: element.costsheetReturnInvoiceNumber,
                costsheet: element.costsheetReturnCostSheet,
                purchasesettlementItemType: 1,
                costsheetStatus: 5,
                returns: [],
                type: 2,
                costsheetId: element.costsheetReturnCostSheet?.costsheetId,
                costsheetReturnId: element.costsheetReturnId,
                selected: false
              };
            });
            rData.data.costsheetDetails.map((costsheet: any) => {
              let returnDetails = [];
              if (costsheet.referencecostsheetReturnDetails.length > 0) {
                returnDetails = costsheet.referencecostsheetReturnDetails.map((element: any) => {
                  checkduplicateItems.push({
                    costsheetId: costsheet.costsheetId,
                    costsheetReturnId: element.costsheetReturnId,
                  })
                  return {
                    ...element,
                    supplierDisplayName: this.capitalize(costsheet.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName),
                    purchaseorderNumber: this.capitalize(costsheet.costsheetNumber),
                    costsheetTotal: (-1 * (parseFloat(element.costsheetReturnTotal))).toFixed(2),
                    costsheetSupplierInvoiceNumber: costsheet.costsheetSupplierInvoiceNumber,
                    costsheetVAT: (-1 * (parseFloat(element.costsheetReturnVAT))).toFixed(2),
                    discountAmount: parseFloat(costsheet?.costsheetDiscount).toFixed(2),
                    totalAmount: (parseFloat(element.costsheetReturnTotal) + parseFloat(element.costsheetReturnVAT)).toFixed(2),
                    nowPaying: (-1 * (parseFloat(element.costsheetReturnTotal) + parseFloat(element.costsheetReturnVAT))).toFixed(2),
                    costsheetCreatedDate: element.costsheetReturnUpdatedOn,
                    costsheetSupplierInvoiceDate: element.costsheetReturnDate,
                    costsheetNumber: element.costsheetReturnInvoiceNumber,
                    costsheet: costsheet,
                    purchasesettlementItemType: 1,
                    costsheetStatus: 5,
                    returns: [],
                    type: 3,
                    costsheetId: costsheet.costsheetId,
                    costsheetReturnId: element.costsheetReturnId,
                    settledAmount: element.settledAmount ? element.settledAmount : 0.00,
                    selected: false
                  };
                });
              }
              let nowPayingAmount;
              if (costsheet.costsheetStatus != 6) {
                nowPayingAmount = (parseFloat(costsheet.costsheetTotal) + (costsheet.costsheetVAT ? parseFloat(costsheet.costsheetVAT) : 0) - (costsheet.costsheetDiscount ? parseFloat(costsheet.costsheetDiscount) : 0)).toFixed(2);
              } else {
                nowPayingAmount = (parseFloat(costsheet.costsheetTotal) + (costsheet.costsheetVAT ? parseFloat(costsheet.costsheetVAT) : 0) - (costsheet.costsheetDiscount ? parseFloat(costsheet.costsheetDiscount) : 0) - parseFloat(costsheet.settledAmount)).toFixed(2);
              }
              let temp = {
                supplierDisplayName: this.capitalize(costsheet.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName),
                purchaseorderNumber: this.capitalize(costsheet.costsheetPurchaseOrder.purchaseorderNumber),
                costsheetTotal: (costsheet.costsheetTotal).toFixed(2),
                costsheetVAT: costsheet.costsheetVAT ? (costsheet.costsheetVAT).toFixed(2) : 0.00,
                discountAmount: costsheet.costsheetDiscount ? (costsheet.costsheetDiscount).toFixed(2) : 0.00,
                totalAmountss: ((parseFloat(costsheet.costsheetTotal) + (costsheet.costsheetVAT ? parseFloat(costsheet.costsheetVAT) : 0)) - (costsheet.costsheetDiscount ? parseFloat(costsheet.costsheetDiscount) : 0)),
                totalAmount: ((parseFloat(costsheet.costsheetTotal) + (costsheet.costsheetVAT ? parseFloat(costsheet.costsheetVAT) : 0)) - (costsheet.costsheetDiscount ? parseFloat(costsheet.costsheetDiscount) : 0)).toFixed(2),
                nowPaying: nowPayingAmount,
                costsheetCreatedDate: costsheet.costsheetCreatedOn,
                costsheetCreatedOn: costsheet.costsheetCreatedOn,
                costsheetSupplierInvoiceDate: costsheet.costsheetSupplierInvoiceDate,
                costsheetSupplierInvoiceNumber: costsheet.costsheetSupplierInvoiceNumber,
                costsheetNumber: costsheet.costsheetInvoiceNumber,
                costsheet: costsheet,
                purchasesettlementItemType: 0,
                costsheetStatus: 5,
                returns: returnDetails,
                costsheetId: costsheet.costsheetId,
                type: 0,
                costsheetReturnId: 0,
                settledAmount: costsheet.settledAmount ? costsheet.settledAmount : 0.00,
                selected: this.costsheetList.length == 0 ? true : false
              }
              this.costsheetList.push(temp);
            });
            rData.data.costsheetReturnDetails.forEach((element: {
              costsheetReturnInvoiceNumber: any;
              settledAmount: any;
              costsheetReturnNumber: any;
              costsheetReturnId: any;
              costsheetReturnDate: any;
              costsheetReturnSupplierInvoiceDate: any; costsheetReturnCostSheet: {
                costsheetStatus: any;
                costsheetNumber: any;
                costsheetDiscount: any;
                costsheetId: any;
                costsheetSupplierInvoiceNumber: any; costsheetPurchaseOrder: { purchaseorderSupplier: { supplierDisplayName: string; }; purchaseorderNumber: string; };
              }; costsheetReturnTotal: string; costsheetReturnVAT: string; costsheetReturnUpdatedOn: string;
            }) => {
              let temp = {
                supplierDisplayName: this.capitalize(element.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName),
                purchaseorderNumber: this.capitalize(element.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderNumber),
                costsheetTotal: (-1 * (parseFloat((element.costsheetReturnTotal)))).toFixed(2),
                costsheetSupplierInvoiceNumber: element.costsheetReturnCostSheet?.costsheetSupplierInvoiceNumber,
                costsheetVAT: (-1 * (parseFloat((element.costsheetReturnVAT)))).toFixed(2),
                discountAmount: element.costsheetReturnCostSheet.costsheetDiscount ? parseFloat(element.costsheetReturnCostSheet.costsheetDiscount).toFixed(2) : 0.00,
                totalAmount: (parseFloat(element.costsheetReturnTotal) + parseFloat(element.costsheetReturnVAT)).toFixed(2),
                nowPaying: (-1 * (parseFloat(element.costsheetReturnTotal) + parseFloat(element.costsheetReturnVAT))).toFixed(2),
                costsheetCreatedDate: element.costsheetReturnUpdatedOn,
                costsheetSupplierInvoiceDate: element.costsheetReturnDate,
                costsheetNumber: element.costsheetReturnInvoiceNumber,
                costsheet: element.costsheetReturnCostSheet,
                purchasesettlementItemType: 1,
                costsheetStatus: 5,
                returns: [],
                costsheetId: element.costsheetReturnCostSheet.costsheetId,
                type: 1,
                costsheetReturnId: element.costsheetReturnId,
                settledAmount: element.settledAmount ? element.settledAmount : 0.00,
                selected: false
              }
              this.costsheetList.push(temp);
            });
            const duplicateIds = new Set(
              checkduplicateItems.map(item => item.costsheetReturnId)
            );
            this.costsheetList = this.costsheetList.filter(item =>
              !(item.type === 2 && duplicateIds.has(item.costsheetReturnId))
            );
            this.filteredCostsheetList = [...this.costsheetList];
            this.calculateTotal();
          }
          this.isSubmitForm = false;
        });
      }
    } else {
      this.isSubmitForm = false;
      Swal.close();
      this.logFormValidationErrors(this.purchaseSettlementParams)
      this.appService.createToast('Enter Required field', 'error');
    }
  }

  onKeyDown(event: KeyboardEvent, index: number) {
    if (event.key === 'ArrowDown') {
      this.moveSelection(1, index);
    } else if (event.key === 'ArrowUp') {
      this.moveSelection(-1, index);
    }
  }

  moveSelection(step: number, currentIndex: number) {
    let newIndex = currentIndex + step;
    if (newIndex !== -1) {
      this.filteredCostsheetList[newIndex].selected = false;
    } else {
      this.filteredCostsheetList[newIndex].selected = true;
    }
  }

  onSearchTypeChange(selectedValue: any) {
    this.searchCriteria = selectedValue;
    this.searchValue = '';
    this.filterCostsheetList(this.searchCriteria, this.searchValue);
  }

  filterCostsheetList(criteria: string, searchValue: string): void {
    if (!criteria || !searchValue) {
      this.filteredCostsheetList = this.costsheetList.map(item => ({
        ...item,
        checked: item.checked ?? (item.selected === true)
      }));
      return;
    }
    this.filteredCostsheetList = this.costsheetList
      .filter((item: any) => {
        switch (criteria) {
          case '1':
            return item.totalAmount.toString().startsWith(searchValue);
          case '2': {
            const dateParts = item.costsheetSupplierInvoiceDate.split('-');
            if (dateParts.length === 3) {
              const formattedDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;
              return formattedDate.startsWith(searchValue);
            }
            return false;
          }
          case '3':
            return item.purchaseorderNumber.toLowerCase().startsWith(searchValue.toLowerCase());
          case '4':
            return item.costsheetNumber?.toLowerCase().startsWith(searchValue.toLowerCase());
          default:
            return true;
        }
      })
      .map(item => ({
        ...item,
        checked: item.checked ?? (item.selected === true)
      }));
  }

  toggletoFinalPage() {
    this.isSubmitForm = true;
    this.is_btn_active = true;
    this.router.navigate(['/access-module/accounts/purchase-settlement-final']);
  }

  get purchasesettlementItems(): FormArray {
    return this.purchaseSettlementParams.get('purchasesettlementItems') as FormArray;
  }

  get purchasesettlementPayments(): FormArray {
    return this.purchaseSettlementParams.get('purchasesettlementPayments') as FormArray;
  }

  selectedSettlementItemsRow(): FormGroup {
    return this.fb.group({
      purchasesettlementItemcostsheetId: [Object, Validators.required],
      purchasesettlementItemPaidAmount: [''],
      purchasesettlementItemBalanceAmount: [''],
      purchasesettlementItemType: [''],
      costsheetNumber: [''],
      costsheetCreatedDate: [Date],
      costsheetSupplierInvoiceNumber: [''],
      costsheetSupplierInvoiceDate: [''],
      purchaseorderNumber: [''],
      costsheetTotal: [''],
      costsheetVAT: [''],
      totalAmount: [''],
      costsheetStatus: [5],
      type: [],
      costsheetReturnId: [0],
    });
  }

  addOrRemoveItem(invoice: any, event: any, type = false) {
    const checked = type ? event : event.target.checked
    if (checked) {
      this.makeSettlement(invoice);
    } else {
      this.removeItem(invoice);
    }
    this.calculateTotal();
  }

  makeSettlement(invoice: any) {
    if (invoice) {
      if (invoice.returns.length == 0 && invoice.type != 3) {
        if (invoice.type == 0)
          invoice.balanceAmount = invoice.type == 0 ? invoice.totalAmount - invoice.nowPaying : invoice.totalAmount + invoice.nowPaying;
        this.selectedcostsheetList = this.selectedcostsheetList.sort((a, b) => a.costsheetId - b.costsheetId);
        this.purchasesettlementItems.push(this.fb.group({
          costsheetId: invoice.type == 0 ? [invoice.costsheetId] : [invoice.costsheet.costsheetId],
          purchasesettlementItemcostsheetId: invoice.purchasesettlementItemType == 0 ? [invoice] : [invoice.costsheet],
          purchasesettlementItemPaidAmount: [invoice.nowPaying],
          purchasesettlementItemBalanceAmount: [invoice.purchasesettlementItemType == 0 ? ((parseFloat(invoice.totalAmount) - parseFloat(invoice.settledAmount)) - (parseFloat(invoice.nowPaying))).toFixed(2) : "0.00"],
          purchasesettlementItemType: invoice.purchasesettlementItemType,
          costsheetNumber: invoice.costsheetNumber,
          costsheetCreatedDate: invoice.costsheetCreatedDate,
          costsheetSupplierInvoiceNumber: invoice.costsheetSupplierInvoiceNumber,
          costsheetSupplierInvoiceDate: invoice.costsheetSupplierInvoiceDate,
          purchaseorderNumber: invoice.purchaseorderNumber,
          costsheetTotal: invoice.costsheetTotal,
          costsheetVAT: invoice.costsheetVAT,
          totalAmount: invoice.totalAmount,
          costsheetStatus: invoice.costsheetStatus,
          type: invoice.type,
          returns: invoice.returns,
          costsheetReturnId: invoice.costsheetReturnId,
        }));
      } else if (invoice.returns.length == 0 && invoice.type == 3) {
        this.purchasesettlementItems.push(this.fb.group({
          costsheetId: [invoice.costsheet.costsheetId],
          purchasesettlementItemcostsheetId: [invoice.costsheet],
          purchasesettlementItemPaidAmount: [invoice.nowPaying],
          purchasesettlementItemBalanceAmount: [invoice.purchasesettlementItemType == 0 ? ((parseFloat(invoice.totalAmount) - parseFloat(invoice.settledAmount)) - (parseFloat(invoice.nowPaying))).toFixed(2) : "0.00"],
          purchasesettlementItemType: invoice.purchasesettlementItemType,
          costsheetNumber: invoice.costsheetNumber,
          costsheetCreatedDate: invoice.costsheetCreatedDate,
          costsheetSupplierInvoiceNumber: invoice.costsheetSupplierInvoiceNumber,
          costsheetSupplierInvoiceDate: invoice.costsheetSupplierInvoiceDate,
          purchaseorderNumber: invoice.purchaseorderNumber,
          costsheetTotal: invoice.costsheetTotal,
          costsheetVAT: invoice.costsheetVAT,
          totalAmount: invoice.totalAmount,
          costsheetStatus: invoice.costsheetStatus,
          type: invoice.type,
          returns: invoice.returns,
          costsheetReturnId: invoice.costsheetReturnId,
        }));
      } else {
        invoice.balanceAmount = invoice.totalAmount - invoice.nowPaying;
        this.purchasesettlementItems.push(this.fb.group({
          costsheetId: invoice.type == 0 ? [invoice.costsheetId] : [invoice.costsheet.costsheetId],
          purchasesettlementItemcostsheetId: invoice.purchasesettlementItemType == 0 ? [invoice] : [invoice.costsheet],
          purchasesettlementItemPaidAmount: [invoice.nowPaying],
          purchasesettlementItemBalanceAmount: [invoice.purchasesettlementItemType == 0 ? ((parseFloat(invoice.totalAmount) - parseFloat(invoice.settledAmount)) - (parseFloat(invoice.nowPaying))).toFixed(2) : "0.00"],
          purchasesettlementItemType: invoice.purchasesettlementItemType,
          costsheetNumber: invoice.costsheetNumber,
          costsheetCreatedDate: invoice.costsheetCreatedDate,
          costsheetSupplierInvoiceNumber: invoice.costsheetSupplierInvoiceNumber,
          costsheetSupplierInvoiceDate: invoice.costsheetSupplierInvoiceDate,
          purchaseorderNumber: invoice.purchaseorderNumber,
          costsheetTotal: invoice.costsheetTotal,
          costsheetVAT: invoice.costsheetVAT,
          totalAmount: invoice.totalAmount,
          costsheetStatus: invoice.costsheetStatus,
          type: invoice.type,
          returns: invoice.returns,
          costsheetReturnId: invoice.costsheetReturnId,
        }));
      }
    }
    this.calculateTotal();
  }

  removeReturnItem(invoice: any, index: number) {
    Swal.fire({
      icon: 'warning',
      title: 'Are You Sure?',
      text: "Do you want to remove this return item from this settlement",
      showCancelButton: true,
      confirmButtonText: 'REMOVE',
      cancelButtonText: 'CANCEL',
      reverseButtons: true,
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup',
      },
    }).then((result) => {
      if (result.value) {
        let costsheetDetails = []
        this.costsheetList.push(invoice);
        this.filteredCostsheetList.push(invoice);
        costsheetDetails = this.selectedcostsheetList.filter(item => item.costsheetId == invoice.costsheetId);
        let i = costsheetDetails[0].returns.findIndex((item: { costsheetReturnId: any; }) => item.costsheetReturnId == invoice.costsheetReturnId);
        this.selectedcostsheetList[index].returns.splice(i, 1);
        let poindex = this.purchasesettlementItems.value.findIndex((eachitem: { costsheetReturnId: any; }) => eachitem.costsheetReturnId == invoice.costsheetReturnId);
        this.purchasesettlementItems.removeAt(poindex);
        this.calculateTotal();
      }
    });
  }

  removeItem(invoice: any) {
    if (this.purchasesettlementItems.length > 0) {
      let index = -1;
      if (invoice.type == 0) {
        index = this.purchasesettlementItems.value.findIndex((item: {
          purchasesettlementItemType: number; costsheetId: any
        }) => item.costsheetId === invoice.costsheetId && item.purchasesettlementItemType == 0);
        if (index !== -1) {
          this.purchasesettlementItems.removeAt(index);
        }
      } else {
        index = this.purchasesettlementItems.value.findIndex((item: { costsheetReturnId: any }) => item.costsheetReturnId === invoice.costsheetReturnId);
        if (index !== -1) {
          this.purchasesettlementItems.removeAt(index);
        }
      }
      this.calculateTotal();
    }
  }

  calculateTotal() {
    const totalnowpaying = this.costsheetList.reduce((acc, control) => {
      if (control.returns.length > 0) {
        const totalretpaying = control.returns.reduce((each: number, con: { nowPaying: string; }) => {
          return each + parseFloat(con.nowPaying);
        }, 0);
        return acc + parseFloat(control.nowPaying) + totalretpaying;
      } else {
        return acc + parseFloat(control.nowPaying);
      }
    }, 0);
    const totalsettlementAmount = this.selectedcostsheetList.reduce((acc, control) => {
      return acc + parseFloat(control.costsheetTotal);
    }, 0);
    const totalsettlementVAT = this.selectedcostsheetList.reduce((acc, control) => {
      return acc + parseFloat(control.costsheetVAT);
    }, 0);
    const totalsettlementDiscount = this.selectedcostsheetList.reduce((acc, control) => {
      return acc + parseFloat(control.discountAmount);
    }, 0);
    const totalpaying = this.purchasesettlementItems.value.reduce((acc: number, control: { purchasesettlementItemPaidAmount: string; }) => {
      return acc + parseFloat(control.purchasesettlementItemPaidAmount);
    }, 0);
    const purchasesettlementReturnAmount = this.purchasesettlementItems.value.reduce((acc: number, control: { type: number; purchasesettlementItemPaidAmount: string; }) => {
      if (control.type > 0) {
        return acc + parseFloat(control.purchasesettlementItemPaidAmount);
      } else {
        return acc;
      }
    }, 0);
    const NetSettlementAmount = totalsettlementAmount + totalsettlementVAT;
    const balance = this.selectedcostsheetList.map(invoice => invoice.balanceAmount || 0).reduce((acc, curr) => acc + curr, 0);
    // const balance = this.getTotalBalance();
    //const totalsettled = this.selectedcostsheetList.map(invoice => invoice.settledAmount || 0).reduce((acc, curr) => acc + curr, 0);
    this.purchaseSettlementParams.patchValue({
      posettlementTotal: totalsettlementAmount.toFixed(2),
      posettlementVAT: totalsettlementVAT.toFixed(2),
      posettlementNet: NetSettlementAmount.toFixed(2),
      posettlementDiscount: totalsettlementDiscount.toFixed(2),
      posettlementBalance: balance.toFixed(2),
      purchasesettlementPaidAmount: (totalpaying - parseFloat(this.purchaseSettlementParams.value?.purchasesettlementDiscountAmount || 0)).toFixed(2),
      purchasesettlementAmount: (totalpaying - parseFloat(this.purchaseSettlementParams.value?.purchasesettlementDiscountAmount || 0)).toFixed(2),
      // poTotal: totalAmount.toFixed(2),
      // poVAT: totalVAT.toFixed(2),
      // poDiscount: totalDiscount.toFixed(2),
      // poNet: NetAmount.toFixed(2),
      totalnowpaying: totalnowpaying.toFixed(2),
      purchasesettlementReturnAmount: purchasesettlementReturnAmount ? (purchasesettlementReturnAmount).toFixed(2) : 0.00
    });
    Swal.close();
  }


  getTotalBalance(): number {
    
    // console.log("------this.getTotalnonSettled();-------",this.getTotalnonSettled())
    return parseFloat(this.purchaseSettlementParams.get('purchasesettlementPayable')?.value)-this.getTotalPaid()+this.getTotalnonSettled();
    
    // if (this.purchasesettlementItems.length > 0) {
    //   totalbalanceAmount = this.purchasesettlementItems.value.reduce(
    //     (acc: number, control: { purchasesettlementItemBalanceAmount: string }) => {
    //       const val = parseFloat(control.purchasesettlementItemBalanceAmount || '0');
    //       return acc + val;
    //     }, 0);
    // }
    // this.purchaseSettlementParams.patchValue({
    //   posettlementPendingBalance: totalbalanceAmount.toFixed(2)
    // });
    // return totalbalanceAmount;
  }

  getTotalnonSettled(): number {
    if (this.purchasesettlementItems.length > 0) {
      return this.purchasesettlementItems.value
  .filter((item: { type: number; }) => item.type === 2)
  .reduce((acc: number, item: { purchasesettlementItemPaidAmount: string; }) => acc + parseFloat(item.purchasesettlementItemPaidAmount), 0);
    }
    return 0;
  }
  getTotalPaid(): number {
    if (this.purchasesettlementItems.length > 0) {
      this.purchaseSettlementParams.patchValue({
        posettlementNetAmount: parseFloat(this.purchaseSettlementParams.value?.purchasesettlementPaidAmount)
      });
      return parseFloat(this.purchaseSettlementParams.value?.purchasesettlementPaidAmount);
    }
    return 0;
  }

  onNowPayingChange(invoice: any, index: number): void {
    const selectedCostSheet = { ...invoice };
    if (parseFloat(invoice.nowPaying) > parseFloat(invoice.totalAmount)) {
      this.appService.createToast('Now paying cannot exceed the total amount.', 'warning');
      invoice.nowPaying = invoice.totalAmount;
    } else if (parseFloat(invoice.nowPaying) < (parseFloat(invoice.totalAmount) - parseFloat(invoice.settledAmount))) {
      this.filteredCostsheetList[index].costsheetStatus = 6;
      this.filteredCostsheetList[index].checked = true;
      invoice.checked = invoice.checked == true ? false : invoice.checked;
    } else {
      this.filteredCostsheetList[index].costsheetStatus = 5;
      this.filteredCostsheetList[index].checked = true;
      invoice.checked = invoice.checked == true ? false : invoice.checked;
    }
    if (selectedCostSheet.checked) {
      this.removeItem(invoice);
    }
  }

  onPOSettlementSubmit() {
    if (this.purchasesettlementItems.length == 0) {
      this.appService.createToast('Please verify and try again.', 'error');
    } else {
      this.PaymentMethodModal.open();
    }
  }

  trackById(index: number, invoice: any): number {
    return invoice.id;
  }

  onSubmit() {
    this.isSubmitParams = true;
    // if (this.paymentForm.valid) {
    this.purchaseSettlementParams.patchValue({
      purchasesettlementTransactionNumber: this.paymentForm.value?.paymentTransactionNumber,
      purchasesettlementChequeNumber: this.paymentForm.value?.paymentChequeNumber,
      poSettlementpaymentExpiryDate: this.paymentForm.value?.paymentExpiryDate,
      purchasesettlementBank: this.paymentForm.value?.paymentBank
    });
    const totalAmount = this.purchasesettlementPayments.value.reduce((acc: number, control: { paymentAmount: string; }) => {
      return acc + parseFloat(control.paymentAmount);
    }, 0);
    const invoiceAmount = parseFloat(this.purchaseSettlementParams.value.purchasesettlementAmount);
    if (totalAmount != invoiceAmount) {
      this.appService.createToast('Invoice amount and paying amount should be same', 'warning');
      this.isSubmitParams = false;
    } else {
      this.service.save_costsheetSettlement(this.purchaseSettlementParams.value).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          this.router.navigate(['/access-module/accounts/purchase-settlement']);
          this.appService.createToast('Purchase Order Settlement Created', 'success');
          this.isSubmitParams = false;
        } else if (rData.statusCode === 1008) {
          this.appService.createToast('Enter Required field', 'error');
          this.isSubmitParams = false;
        }
      });
    }
    // } else {
    //   this.appService.createToast('Enter Required field', 'error');
    //   this.logFormValidationErrors(this.paymentForm);
    // }
  }

  get totalAmount(): number {
    return this.tableData.reduce((sum, row) => sum + row.amount, 0);
  }

  removePaymentRow(i: any) {
    this.tableData.splice(i, 1);
    this.purchasesettlementPayments.removeAt(i);
  }

  logFormValidationErrors(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach((key: string) => {
      const control = formGroup.get(key);
      if (control && control.invalid) {
        const errors = control.errors;
        ////.log('Field: ${key}, Errors:', errors);
      }
    });
  }

  closeModal() {
    this.PaymentMethodModal.close();
  }

  updateMarkedCost() {
    this.markedCost = this.filteredCostsheetList.filter(invoice => invoice.checked).reduce((acc, control) => {
      const nowPaying = parseFloat(control.nowPaying) || 0;
      const totalretpaying = control.returns.length > 0 ?
        control.returns.reduce((each: number, con: { nowPaying: string; }) => each + (parseFloat(con.nowPaying) || 0), 0) : 0;
      return acc + nowPaying + totalretpaying;
    }, 0).toFixed(2);
  }

  viewDetail(flag: any) {
    this.isDetailed = !this.isDetailed;
  }

  printSelected(): void {
    this.isPrint = true;
    this.service.selectedPOSettlementPrint(this.purchaseSettlementParams.value).subscribe((blob) => {
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      this.isPrint = false;
      if (pdfWindow) {
        pdfWindow.onload = () => {
          pdfWindow.print();
        };
      }
    }, (error) => {
      console.error('Print failed:', error);
      this.isPrint = false;
    });
  }

  exportToExcel() {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Purchase Order Settlement');
    worksheet.columns = [
      { header: 'Inv No', key: 'invNo', width: 10 },
      { header: 'Ven Inv No', key: 'venInvNo', width: 15 },
      { header: 'Bill Date', key: 'billDate', width: 15 },
      { header: 'Posted Date', key: 'postedDate', width: 15 },
      { header: 'Sub Total', key: 'subTotal', width: 15 },
      { header: 'VAT Total', key: 'vatTotal', width: 10 },
      { header: 'Total Amount', key: 'totalAmount', width: 15 },
      { header: 'Settled Amount', key: 'settleAmount', width: 15 },
      { header: 'Settled On', key: 'settleOn', width: 15 },
      { header: 'Settlement Amount', key: 'settlementAmount', width: 20 },
      { header: 'Pending For Settlment', key: 'pendingAmount', width: 25 },
    ];
    const headerRow = worksheet.getRow(1);
    headerRow.eachCell((cell, colIndex) => {
      cell.font = { bold: true };
      if ([5, 6, 7].includes(colIndex)) {
        cell.alignment = { horizontal: 'right' };
      }
    });
    this.filteredCostsheetList.forEach(row => {
      const formattedcostsheetSupplierInvoiceDate = row.costsheetSupplierInvoiceDate
        ? new Date(row.costsheetSupplierInvoiceDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        : '';
      const formattedcostsheetCreatedDate = row.costsheetCreatedDate
        ? new Date(row.costsheetCreatedDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        : '';
      const newRow = worksheet.addRow({
        invNo: row.costsheetNumber,
        venInvNo: row.costsheetSupplierInvoiceNumber,
        billDate: formattedcostsheetSupplierInvoiceDate,
        postedDate: formattedcostsheetCreatedDate,
        subTotal: row.costsheetTotal,
        vatTotal: row.costsheetVAT,
        totalAmount: row.totalAmount,
        settleAmount: row.settledAmount,
        settleOn: row.settledOn != null ? row.settledOn : " - ",
        settlementAmount: row.nowPaying,
        pendingAmount: (parseFloat(row.totalAmount) - parseFloat(row.nowPaying)).toFixed(2)
      });
      [5, 6, 7, 8, 9, 10, 11].forEach(colIndex => {
        newRow.getCell(colIndex).alignment = { horizontal: 'right' };
      });
      if (row.returns && row.returns.length > 0) {
        row.returns.forEach((returnItem: { costsheetReturnDate: string | number | Date; costsheetReturnInvoiceNumber: any; costsheetReturnTotal: string; costsheetReturnVAT: string; }) => {
          const formattedReturnDate = returnItem.costsheetReturnDate
            ? new Date(returnItem.costsheetReturnDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
            : '';
          const returnRow = worksheet.addRow({
            invNo: returnItem.costsheetReturnInvoiceNumber || '',
            venInvNo: '-',
            billDate: formattedReturnDate,
            postedDate: formattedReturnDate,
            subTotal: parseFloat(returnItem.costsheetReturnTotal).toFixed(2),
            vatTotal: returnItem.costsheetReturnVAT,
            totalAmount: '-' + (parseFloat(returnItem.costsheetReturnTotal) + parseFloat(returnItem.costsheetReturnVAT)).toFixed(2),
            settleAmount: '0.00',
            settleOn: '-',
            settlementAmount: '-' + (parseFloat(returnItem.costsheetReturnTotal) + parseFloat(returnItem.costsheetReturnVAT)).toFixed(2),
            pendingAmount: '-'
          });
          [5, 6, 7, 8, 9, 10, 11].forEach(colIndex => {
            returnRow.getCell(colIndex).alignment = { horizontal: 'right' };
          });
          returnRow.eachCell((cell) => {
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFEEEEEE' }
            };
          });
        });
      }
    });
    workbook.xlsx.writeBuffer().then((data) => {
      const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, 'purchase_order_settlement.xlsx');
    });
  }

  onBankChange(data: any) {
    this.paymentForm.patchValue({
      paymentBank: data
    });
  }
}