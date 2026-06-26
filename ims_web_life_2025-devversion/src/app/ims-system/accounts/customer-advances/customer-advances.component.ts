import { Component, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalComponent } from 'angular-custom-modal';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
    selector: 'app-customer-advances',
    templateUrl: './customer-advances.component.html',
    styleUrls: ['./customer-advances.component.css'],
})
export class CustomerAdvancesComponent {
    @ViewChild('ReceiptPaymentMethodModal') ReceiptPaymentMethodModal!: ModalComponent;
    @ViewChild('EditReceiptPaymentMethodModal') EditReceiptPaymentMethodModal!: ModalComponent;
    advanceList: any[] = [];
    companyList: any[] = [];
    page = 1;
    size = 10;
    customerId!: number;
    customerList: any[] = [];
    advanceCalendarform!: FormGroup;
    advanceCalendar: FlatpickrOptions;
    defaultDate: any = ''
    selectedCustomerId: any;
    userRoleLevel: number = 1;
    selectedCompanyId: string = '0';
    paymentForm!: FormGroup;
    paymentMethodsList: any[] = [];
    paymentMethod: any;
    userList: any[] = [];
    tableData: any[] = [];
    bankList: any[] = [];
    isSubmitParams = false;
    minDate!: string;
    maxDate!: string;
    contactList: any = [];
    totaladvanceAmount = 0.0;
    isload: boolean = false;
    pageSize = 10;
    currentPage = 0;
    totalPages = 0;
    isFormValid = true;
    itemsLoad: boolean = true;
    totalRows: number = 0;
  filteredadvanceListParams = {
    'companyId': '',
    'customerId': null,
    'startDate': '',
    'endDate': '',
    'page': 1,
    'size': 20
  }

  
  cols: any[] = [
    { field: 'advanceseqId', title: '#' },
    { field: 'customerName', title: 'Customer' },
    { field: 'advanceAmount', title: 'Amount (AED)' },
    { field: 'paymentType', title: 'Payment Type' },
    { field: 'receiverName', title: 'Received By', template: 'receiverName', headerClass: 'justify-start' },
    { field: 'advanceReceivedDate', title: 'Received On' },
    { field: 'advanceNote', title: 'Notes' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];
    constructor(private advanceService: PostAuthService, public fb: FormBuilder, private appService: AppService) {
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        const today = new Date();
    const sevenDaysEarlier = new Date();
    sevenDaysEarlier.setDate(today.getDate());
    const formatDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    this.advanceCalendarform = this.fb.group({
      date3: [`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`],
    });
    this.advanceCalendar = {
      defaultDate: this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.filteredadvanceListParams['companyId'] = this.selectedCompanyId;
            this.getCustomerList(this.selectedCompanyId);
            this.DateFilter(this.defaultDate, true);
        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.companyList = JSON.parse(atob(atob(localStorage.getItem('userCompanies') || '')));
            this.companyList = this.companyList.map((element: any) => {
                return {
                    companyId: element.userCompanyMasterId?.companyId.toString(),
                    companyName: element.userCompanyMasterId?.companyName,
                };
            });
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.getCustomerList(this.selectedCompanyId);
            this.filteredadvanceListParams['companyId'] = this.selectedCompanyId;
            this.DateFilter(this.defaultDate, true);
        } else {
            this.getCustomerList(1);
            this.DateFilter(this.defaultDate, true);
            this.filteredadvanceListParams['companyId'] = "1";
        }
    }

    ngOnInit() {
        this.paymentForm = this.fb.group({
            advanceId:[''],
            paymentId: [null],
            paymentCustomer: [Object, Validators.required],
            paymentSalesId: [Object, Validators.required],
            advanceTransactionNumber: ['', Validators.required],
            advanceCardNumber: [''],
            advanceCardName: [''],
            advanceReferenceNumber: [''],
            advanceReceivedDate: [new Date(), Validators.required],
            advanceChequeStatus: [0],
            advanceNote: ['', Validators.required],
            advanceAmount: [null, [Validators.required, Validators.min(0)]],
            paymentBranch: [null, Validators.required],
            advancepaymentType: [Object, Validators.required],
            paymentTypeName: [''],
            paymentMethod: ['', Validators.required],
            advanceCreatedBy: ['', Validators.required],
            receiverName: [''],
            paymentReceivedBy: [Object],
            advanceChequeNumber: [''],
            advanceCustomer: [Object],
            paymentExpiryDate: ['', Validators.required],
            advancepaymentBankId: [null],
            paymentBank: [null],
            paymentMethodIsCardNumber: [false],
            paymentMethodIsCardName: [false],
            paymentMethodIsBankName: [false],
            paymentMethodIsReferenceNumber: [false],
            paymentMethodIsChequeNumber: [false],
            paymentMethodIsExpiryDate: [false],
            paymentMethodIsTransactionNumber: [false],
            paymentReferenceNumber:[''],
            paymentData: this.fb.array([]),
            paymentContactId: [],
            paymentContactName: [''],
            paymentContactNumber: [''],
            customerName:[''],
            paymentType:['']
        });
        const today = new Date();
    this.maxDate = today.toISOString().split('T')[0];
    }

      DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filteredadvanceListParams['startDate'] = startDate;
      this.filteredadvanceListParams['endDate'] = endDate;
    } else if (startDate) {
      this.filteredadvanceListParams['startDate'] = startDate;
      this.filteredadvanceListParams['endDate'] = startDate;
    }
   this.loadAdvanceData();
  }
    onCustomerSelect(event: any) {
        this.selectedCustomerId = event;
        console.log('---this.selectedCustomerId--------', this.selectedCustomerId);
        const customer = this.customerList.filter((customer: any) => customer.customerId === event)[0];
        console.log('---this.customer--------', customer);
        this.paymentForm.patchValue({
            advanceCustomer: customer,
        });
        this.filteredadvanceListParams['customerId'] = event;
        this.filteredadvanceListParams.page = 1;
        this.filteredadvanceListParams.size = 10;
        this.loadAdvanceData();
    }

    onPageSizeChange() {
        this.currentPage = 0;
        this.loadAdvanceData();
    }

    changePage(page: number) {
        if (page >= 0 && page < this.totalPages) {
            this.currentPage = page;
            this.loadAdvanceData();
        }
    }

    closeModal() {
        // this.pmethod = '';
        // this.paymentMethod = null;
            this.filteredadvanceListParams.page = 1;
            this.filteredadvanceListParams.size = 10;
        this.isload = false;
                this.paymentForm.reset({
                    advanceId: '',
                    paymentId: null,
                    paymentCustomer: null,
                    paymentSalesId: null,
                    advanceTransactionNumber: '',
                    advanceCardNumber: '',
                    advanceCardName: '',
                    advanceReferenceNumber: '',
                    advanceReceivedDate: new Date(),
                    advanceChequeStatus: 0,
                    advanceNote: '',
                    advanceAmount: null,
                    paymentBranch: null,
                    advancepaymentType: null,
                    paymentTypeName: '',
                    paymentMethod: '',
                    advanceCreatedBy: '',
                    receiverName: '',
                    paymentReceivedBy: null,
                    advanceChequeNumber: '',
                    advanceCustomer: null,
                    paymentExpiryDate: '',
                    advancepaymentBankId: null,
                    paymentBank: null,
                    paymentMethodIsCardNumber: false,
                    paymentMethodIsCardName: false,
                    paymentMethodIsBankName: false,
                    paymentMethodIsReferenceNumber: false,
                    paymentMethodIsChequeNumber: false,
                    paymentMethodIsExpiryDate: false,
                    paymentMethodIsTransactionNumber: false,
                    paymentContactId: null,
                    paymentContactName: '',
                    paymentContactNumber: '',
                    customerName: '',
                    paymentType: ''
                });
        this.selectedCustomerId = null;
        this.ReceiptPaymentMethodModal.close();
    }

    hasPermission(featureId: number, action: string): boolean {
        if (this.userRoleLevel === 1) {
            return true;
        }
        const userPermissions = JSON.parse(localStorage.getItem('userPermissions') || '{}');
        if (!userPermissions[featureId]) return false;
        return userPermissions[featureId][action] === true;
    }

    onChangeReceiver(event: any) {
        this.paymentForm.patchValue({
            paymentReceivedBy: event,
            advanceCreatedBy: event.userId,
        });
    }

    onBankChange(data: any) {
        this.paymentForm.patchValue({
            paymentBank: data,
        });
    }

    preventInvalidInput(event: KeyboardEvent) {
        const invalidChars = ['e', 'E', '+', '-'];
        if (invalidChars.includes(event.key)) {
            event.preventDefault();
        }
    }

    toggle_add_advance() {
        // this.iscontactListSubmitForm = false;
        this.advanceService.payment_method_list_Sales().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                 this.paymentMethodsList = rData.data.filter(
                                    (method: { paymentMethodId: number; }) => method.paymentMethodId !== 9
                                    );
            }
        });
        this.ReceiptPaymentMethodModal.open();
    }

    capitalize(userName: string): string {
        return userName.charAt(0).toUpperCase() + userName.slice(1);
    }

    getCustomerList(companyId: any) {
        this.customerList = [];
        this.advanceService.getAdvanceCustomerListByCompanyId({ companyId }).subscribe((rData) => {
            if (rData.status === 'Success') {
                this.customerList = rData.data
                    .filter((customer: any) => customer.customerStatusFlag === false)
                    .map((customer: any) => ({
                        ...customer,
                        customerId: customer.customerId,
                        customerName:
                            customer.customerType === 1 ? this.capitalize(customer.customerCompanyName) : this.capitalize(customer.customerContactName),
                    }));
                if (this.customerList.length > 0) {
                    // this.onCustomerSelect(this.customerList[0].customerId);
                }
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
    loadAdvanceData() {
        this.itemsLoad = true;
        this.advanceService.getCustomerAdvances(this.filteredadvanceListParams).subscribe((res) => {
            if(res.status=="Success"){
                console.log("-------hereeeeeeeeeee-----");
                    this.advanceList = res.data.content.map((eachData: any) => {
          return {
            ...eachData,
            advanceseqId:"ADV"+eachData.advanceId,
            customerName:eachData.advanceCustomer?.customerType==1? this.capitalize(eachData.advanceCustomer?.customerCompanyName):this.capitalize(eachData.advanceCustomer?.customerContactName),
            paymentType:eachData.advancepaymentType?.paymentMethodName,
            receiverName:this.capitalize(eachData.receivedBy?.userName),
            advanceReceivedDate:eachData.advanceReceivedDate,
            advanceAmount:eachData.advanceAmount.toFixed(2),
            advanceNote:this.capitalize(eachData.advanceNote),
            companyId:this.selectedCompanyId

          }
        });
            this.totalPages = res.data.totalPages;
            this.totalRows = res.data.totalElements;
            this.itemsLoad = false;
    }else{
        this.itemsLoad = false;
    }
        });
    }

    toUpperCase(text: string): string {
        return text.toUpperCase();
    }

    toggleConditionalFields(paymentMethod: any) {
        if (paymentMethod && paymentMethod.paymentMethodIsChequeNumber) {
            this.paymentForm.get('advanceChequeNumber')?.setValidators([Validators.required]);
        } else {
            this.paymentForm.get('advanceChequeNumber')?.clearValidators();
        }
        if (paymentMethod && paymentMethod.paymentMethodIsExpiryDate) {
            this.paymentForm.get('paymentExpiryDate')?.setValidators([Validators.required]);
        } else {
            this.paymentForm.get('paymentExpiryDate')?.clearValidators();
        }
        if (paymentMethod && paymentMethod.paymentMethodIsBankName) {
            this.paymentForm.get('paymentBank')?.setValidators([Validators.required]);
        } else {
            this.paymentForm.get('paymentBank')?.clearValidators();
        }
        this.paymentForm.get('advanceChequeNumber')?.updateValueAndValidity();
        this.paymentForm.get('paymentExpiryDate')?.updateValueAndValidity();
        this.paymentForm.get('paymentBank')?.updateValueAndValidity();
        this.paymentForm.patchValue({
            advancepaymentType: paymentMethod,
            paymentMethodIsCardName: paymentMethod.paymentMethodIsCardName,
            paymentMethodIsCardNumber: paymentMethod.paymentMethodIsCardNumber,
            paymentMethodIsBankName: paymentMethod.paymentMethodIsBankName,
            paymentMethodIsChequeNumber: paymentMethod.paymentMethodIsChequeNumber,
            paymentMethodIsExpiryDate: paymentMethod.paymentMethodIsExpiryDate,
            paymentMethodIsTransactionNumber: paymentMethod.paymentMethodIsTransactionNumber,
            paymentMethodIsReferenceNumber: paymentMethod.paymentMethodIsReferenceNumber,
        });
    }

    onSubmit() {
        this.isload = true;
        this.addPaymentDetails();
        if(this.isFormValid ==true){
        console.log('-----------input-------->', this.paymentForm.value);
        this.advanceService.saveCustomerAdvance(this.paymentForm.value).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.appService.createToast('Customer advance added Successfully', 'success');
                this.ReceiptPaymentMethodModal.close();
                this.selectedCustomerId = null;
            this.filteredadvanceListParams.page = 1;
            this.filteredadvanceListParams.size = 10;
                this.paymentForm.reset({
                    advanceId: '',
                    paymentId: null,
                    paymentCustomer: null,
                    paymentSalesId: null,
                    advanceTransactionNumber: '',
                    advanceCardNumber: '',
                    advanceCardName: '',
                    advanceReferenceNumber: '',
                    advanceReceivedDate: new Date(),
                    advanceChequeStatus: 0,
                    advanceNote: '',
                    advanceAmount: null,
                    paymentBranch: null,
                    advancepaymentType: null,
                    paymentTypeName: '',
                    paymentMethod: '',
                    advanceCreatedBy: '',
                    receiverName: '',
                    paymentReceivedBy: null,
                    advanceChequeNumber: '',
                    advanceCustomer: null,
                    paymentExpiryDate: '',
                    advancepaymentBankId: null,
                    paymentBank: null,
                    paymentMethodIsCardNumber: false,
                    paymentMethodIsCardName: false,
                    paymentMethodIsBankName: false,
                    paymentMethodIsReferenceNumber: false,
                    paymentMethodIsChequeNumber: false,
                    paymentMethodIsExpiryDate: false,
                    paymentMethodIsTransactionNumber: false,
                    paymentContactId: null,
                    paymentContactName: '',
                    paymentContactNumber: '',
                    customerName: '',
                    paymentType: ''
                });

                this.isload = false;
                // this.onCustomerSelect(this.selectedCustomerId);
                this.filteredadvanceListParams.customerId=null;
                console.log("-------------paymentMethod---------",this.paymentForm.get('paymentMethod')?.value)
                this.loadAdvanceData();
            }else{
            this.isload = false;
    }
        });
    }else{
this.isload = false;
    }
    }

    onChangePaymentMethod(event: any) {
        if (event) {
            const selectedMethod = this.paymentMethodsList.find((method) => method.paymentMethodId === event);
            this.advanceService.get_user_list().subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    this.userList = rData.data.map((item: any) => {
                        return {
                            ...item,
                            userNameView: this.toUpperCase(item.userName),
                        };
                    });
                    const localUserId = atob(atob(atob(localStorage.getItem('userId')!)));
                    const matchingUser = this.userList.find((user) => String(user.userId) === localUserId);
                    if (matchingUser) {
                        this.paymentForm.patchValue({ advanceCreatedBy: matchingUser.userId });
                    } else {
                    }
                }
            });
            if (event == 3 || event == 4) {
                this.advanceService.getBankList().subscribe((rData: any) => {
                    if (rData.status == 'Success') {
                        this.bankList = rData.data;
                    }
                });
            }
            this.toggleConditionalFields(selectedMethod);
        }
    }

    getPaymentMethodName(paymentMethodId: number): string {
        const method = this.paymentMethodsList.find((m) => m.paymentMethodId === paymentMethodId);
        return method ? method.paymentMethodName : '';
    }

    getReceiverName(advanceCreatedBy: number): string {
        const receiver = this.userList.find((u) => u.userId === advanceCreatedBy);
        return receiver ? receiver.userName : '';
    }

    removePaymentRow(i: any) {
        this.totaladvanceAmount = this.totaladvanceAmount - this.tableData[i].amount;
        this.tableData.splice(i, 1);
        this.paymentData.removeAt(i);
    }

    delete_contact(contact_id: any) {
        this.contactList.splice(contact_id, 1);
    }

    get paymentData(): FormArray {
        return this.paymentForm.get('paymentData') as FormArray;
    }

    addPaymentDetails(): void {
        const paymentMethod = this.paymentForm.get('paymentMethod')?.value;
        if (paymentMethod === 1) {
            const requiredFields = ['paymentMethod', 'advanceReceivedDate', 'advanceAmount','advanceNote'];
            let isValid = true;
            this.isFormValid =true;
            requiredFields.forEach((field) => {
                const control = this.paymentForm.get(field);
                if (control?.invalid) {
                    control.markAsTouched();
                    isValid = false;
                    this.isFormValid =false;
                }
            });
            if (!isValid) {
                this.appService.createToast('Please enter required fields.', 'warning');
                this.isload = false;
                return;
            }
        } else if (paymentMethod === 2) {
            const requiredFields = ['advanceTransactionNumber', 'advanceReceivedDate', 'advanceAmount','advanceNote'];
            let isValid = true;
            this.isFormValid =true;
            requiredFields.forEach((field) => {
                const control = this.paymentForm.get(field);
                if (control?.invalid) {
                    control.markAsTouched();
                    isValid = false;
                    this.isFormValid =false;
                }
            });
            if (!isValid) {
                this.appService.createToast('Please enter required fields.', 'warning');
                this.isload = false;
                return;
            }
        } else if (paymentMethod === 3) {
            const requiredFields = ['paymentBank', 'advanceChequeNumber', 'paymentExpiryDate', 'advanceAmount', 'advanceReceivedDate','advanceNote'];
            let isValid = true;
            this.isFormValid =true;
            requiredFields.forEach((field) => {
                const control = this.paymentForm.get(field);
                if (control?.invalid) {
                    control.markAsTouched();
                    isValid = false;
                    this.isFormValid =false;
                }
            });
            if (!isValid) {
                this.isload = false;
                this.appService.createToast('Please enter required fields.', 'warning');
                return;
            }
        } else if (paymentMethod === 4) {
            const requiredFields = ['advanceTransactionNumber', 'advanceReceivedDate', 'advanceAmount','advanceNote'];
            let isValid = true;
            this.isFormValid =true;
            requiredFields.forEach((field) => {
                const control = this.paymentForm.get(field);
                if (control?.invalid) {
                    control.markAsTouched();
                    isValid = false;
                    this.isFormValid =false;
                }
            });
            if (!isValid) {
                this.appService.createToast('Please enter required fields.', 'warning');
                this.isload = false;
                return;
            }
        } else if (paymentMethod === 5) {
            const requiredFields = ['advanceReceivedDate', 'advanceAmount','advanceNote'];
            let isValid = true;
            this.isFormValid =true;
            requiredFields.forEach((field) => {
                const control = this.paymentForm.get(field);
                if (control?.invalid) {
                    control.markAsTouched();
                    isValid = false;
                    this.isFormValid =false;
                }
            });
            if (!isValid) {
                this.appService.createToast('Please enter required fields.', 'warning');
                this.isload = false;
                return;
            }
        } else if (paymentMethod === 6) {
            // Amazon (same as Card)
            const requiredFields = ['advanceTransactionNumber', 'advanceReceivedDate', 'advanceAmount','advanceNote'];
            let isValid = true;
            this.isFormValid =true;
            requiredFields.forEach((field) => {
                const control = this.paymentForm.get(field);
                if (control?.invalid) {
                    control.markAsTouched();
                    isValid = false;
                    this.isFormValid =false;
                }
            });
            if (!isValid) {
                this.appService.createToast('Please enter required fields.', 'warning');
                this.isload = false;
                return;
            }
        } else if (paymentMethod === 7) {
            // Contra Entry (same as Cash)
            const requiredFields = ['paymentMethod', 'advanceReceivedDate', 'advanceAmount','advanceNote'];
            let isValid = true;
            this.isFormValid =true;
            requiredFields.forEach((field) => {
                const control = this.paymentForm.get(field);
                if (control?.invalid) {
                    control.markAsTouched();
                    isValid = false;
                    this.isFormValid =false;
                }
            });
            if (!isValid) {
                this.appService.createToast('Please enter required fields.', 'warning');
                this.isload = false;
                return;
            }
        } else {
            if (!this.paymentForm.valid) {
                this.appService.createToast('Please enter required fields.', 'warning');
                this.isload = false;
                return;
            }
        }

    }

changeServer(data: any) {
    console.log("-----data-------",data)
    this.filteredadvanceListParams.page = data.current_page;
    this.filteredadvanceListParams.size = data.pagesize;
    this.loadAdvanceData();
  }

  viewAdvanceDetails(data:any){
    console.log("--------data-------",data);
    this.advanceService.print_advance(data).subscribe((blob) => {
            const fileName = `Advance_${data.advanceId}.pdf`;
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            a.click();
            window.URL.revokeObjectURL(url);
    });
  }

      onMouseWheel(event: WheelEvent): void {
        (event.target as HTMLInputElement).blur();
        event.preventDefault();
    }

    editAdvanceDetails(data:any){
        this.advanceService.payment_method_list_Sales().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                 this.paymentMethodsList = rData.data.filter(
                                    (method: { paymentMethodId: number; }) => method.paymentMethodId !== 9
                                    );
            }
        });
        this.paymentForm.patchValue({
            advanceId:data.advanceId,
            paymentMethod:data.advancepaymentType.paymentMethodId,
            advanceCreatedBy:data.receivedBy.userId,
            advanceAmount:data.advanceAmount,
            advanceReceivedDate:data.advanceReceivedDate,
            advanceNote:data.advanceNote,
            customerName:data.customerName,
            paymentType:data.paymentType,
            receiverName:data.receiverName
        });
        this.EditReceiptPaymentMethodModal.open();
    }

    onUpdateSubmit(){
        this.advanceService.updateCustomerAdvance(this.paymentForm.value).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.appService.createToast('Customer advance amount updated Successfully', 'success');
                this.EditReceiptPaymentMethodModal.close();
                this.selectedCustomerId = null;
                this.paymentForm.reset();
                this.isload = false;
                // this.onCustomerSelect(this.selectedCustomerId);
                this.filteredadvanceListParams.customerId=null;
                this.loadAdvanceData();
            }
        });
    }
    closeEditModal(){
        this.EditReceiptPaymentMethodModal.close();
    }
}
