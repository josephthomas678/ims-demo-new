import { Component, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { ModalComponent } from 'angular-custom-modal';

@Component({
    selector: 'app-sales-order-settlement-create',
    templateUrl: './sales-order-settlement-create.component.html',
    styleUrls: ['./sales-order-settlement-create.component.css'],
})
export class SalesOrderSettlementCreateComponent implements OnInit {
    @ViewChild('PaymentMethodModal') PaymentMethodModal!: ModalComponent;
    loadFlag: boolean = true;
    customerList: any[] = [];
    companyList: any[] = [];
    salesList: any[] = [];
    filteredSalesList: any[] = [];
    selectedsalesList: any[] = [];
    paymentMethodsList: any[] = [];
    userList: any[] = [];
    bankList: any[] = [];
    tableData: any[] = [];
    discountPercentage: number = 0;
    maxDiscount: number = 0;
    percentage: number = 0;
    showDiscountWarning: boolean = false;
    salesSettlementParams!: FormGroup;
    isSubmitForm = false;
    maxDateStartAndEnd!: string;
    customerData: any;
    searchCriteria: string = '';
    searchValue: string = '';
    isDetailed: boolean = false;
    isMarkAll = false;
    isSubmitParams = false;
    saleOrderType: String = '';
    paymentForm!: FormGroup;
    cheqminDate!: string;
    maxDate!: string;
    maxDatestartandend!: string;
    minDate!: string;
    markedCost: String = '0.00';
    userRoleLevel: number = 1;
    selectedCompanyId: string = '0';
    selectedBranchId: string = '0';

    constructor(public fb: FormBuilder, private service: PostAuthService, private appService: AppService, private router: Router) {
        this.salesSettlementParams = this.fb.group({
            salesettlementId: [''],
            soSettlementCompanyId: ['', [Validators.required]],
            salesettlementCompany: [Object],
            soSettlementCustomerId: ['', [Validators.required]],
            salesettlementCustomer: [Object],
            salesettlementStartDate: [new Date().toISOString().split('T')[0], [Validators.required]],
            salesettlementEndDate: [new Date().toISOString().split('T')[0], [Validators.required]],
            salesettlementOpeningBalance: [''],
            salesettlementPayable: [''],
            salesettlementType: [Object, Validators.required],
            soSettlementpaymentTypeName: [''],
            soSettlementpaymentMethod: ['', Validators.required],
            soSettlementreceiverId: ['', Validators.required],
            salesettlementDiscountAmount: ['0.00'],
            salesettlementItems: this.fb.array([]),
            salesettlementReceivedBy: [Object],
            soSettlementreceiverName: [''],
            soSettlementpaymentReceivedBy: [Object],
            soSettlementByName: [''],
            salesettlementChequeNumber: [''],
            soSettlementpaymentExpiryDate: [''],
            soSettlementpaymentBankName: [''],
            salesettlementTransactionNumber: [''],
            salesettlementBankName: [''],
            salesettlementIsBankName: [false],
            soSettlementpaymentMethodIsChequeNumber: [false],
            soSettlementpaymentMethodIsExpiryDate: [false],
            soSettlementpaymentMethodIsTransactionNumber: [false],
            salessettlementStatus: ['0'],
            salesettlementNote: [''],
            salesettlementPaidAmount: [''],
            salesettlementReceivable: [''],
            salessettlementAmount: [''],
            sosettlementTotal: ['0'],
            sosettlementVAT: ['0'],
            sosettlementNet: ['0'],
            salesettlementGPAmount: ['0'],
            salesettlementGPercentage: ['0'],
            soTotal: ['0'],
            soVAT: ['0'],
            soNet: ['0'],
            soDiscount: ['0'],
            totalnowpaying: ['0'],
            salessettlementReturnAmount: [''],
            sosettlementBalance: ['0.00'],
            salesettlementPayments: this.fb.array([]),
        });
        this.paymentForm = this.fb.group({
            paymentId: [null],
            paymentCustomer: [Object],
            paymentSalesId: [Object],
            paymentTransactionNumber: ['', Validators.required],
            paymentCardNumber: [''],
            paymentCardName: [''],
            paymentReferenceNumber: [''],
            paymentDate: [new Date()],
            paymentNote: [''],
            paymentAmount: [null, [Validators.min(0)]],
            paymentBranch: [null],
            paymentType: [Object],
            paymentTypeName: [''],
            paymentMethod: ['', Validators.required],
            receiverId: ['', Validators.required],
            receiverName: [''],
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
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            let branches = JSON.parse(atob(atob(localStorage.getItem('userBranches') || '')));
            this.salesSettlementParams.patchValue({
                soSettlementCompanyId: this.selectedCompanyId,
                salesettlementCompany: branches[0]?.userBranchMasterId?.branchCompany,
            });
            this.onCompanyChange(this.selectedCompanyId);
        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.companyList = JSON.parse(atob(atob(localStorage.getItem('userCompanies') || '')));
            let branches = JSON.parse(atob(atob(localStorage.getItem('userBranches') || '')));
            this.companyList = this.companyList.map((element: any) => {
                return {
                    companyId: element.userCompanyMasterId?.companyId.toString(),
                    companyName: element.userCompanyMasterId?.companyName,
                };
            });
            this.salesSettlementParams.patchValue({
                soSettlementCompanyId: this.selectedCompanyId,
                // salesettlementCompany: branches[0]?.userBranchMasterId?.branchCompany
            });
            this.onCompanyChange(this.selectedCompanyId);
        } else {
            this.getAllCompanyList();
        }
    }

    ngOnInit(): void {
        // this.getAllCompanyList();
        const today = new Date();
        this.minDate = today.toISOString().split('T')[0];
        const maxDate = new Date();
        const today1 = new Date();
        today1.setMonth(today.getMonth() - 3);
        this.cheqminDate = today1.toISOString().split('T')[0];
        maxDate.setFullYear(today.getFullYear() + 1);
        this.maxDate = maxDate.toISOString().split('T')[0];
        this.maxDatestartandend = today.toISOString().split('T')[0];
        this.getPaymentMethods();
    }

    capitalize(input: string): string {
        return input.charAt(0).toUpperCase() + input.slice(1);
    }

    preventNegativeValue(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (parseFloat(input.value) < 0) {
            input.value = input.value.replace('-', '');
            input.dispatchEvent(new Event('input'));
        }
    }

    getPaymentMethods() {
        this.service.payment_method_list().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.paymentMethodsList = rData.data;
            } else {
            }
        });
    }

    getAllCompanyList() {
        this.service.get_organization_details().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.companyList = rData.data.organisationCompanys;
                this.salesSettlementParams.patchValue({
                    soSettlementCompanyId: this.companyList[0].companyId,
                });
                this.onCompanyChange(this.companyList[0].companyId);
            } else {
                this.appService.createToast('Some error occurred', 'danger');
            }
        });
    }

    onCompanyChange($event: any) {
        const selectedCompany = this.companyList.find((comp) => comp.companyId === $event);
        this.salesSettlementParams.patchValue({ salesettlementCompany: selectedCompany });
        this.service.getCustomerListByCompanyId({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.customerList = rData.data.map((customer: any) => {
                    return {
                        ...customer,
                        customerId: customer.customerId,
                        customerName:
                            customer.customerType === 1 ? this.capitalize(customer.customerCompanyName) : this.capitalize(customer.customerContactName),
                    };
                });
            }
        });
    }

    onCustomerChange(event: any): void {
        this.showDiscountWarning = false;
        this.salesSettlementParams.get('salesettlementDiscountAmount')?.setValue('0');
        this.discountPercentage = 0;
        this.percentage = 0;
        this.calculateTotal();
        const selectedCustomer = this.customerList.find((cust) => cust.customerId === event);
        this.salesSettlementParams.patchValue({ salesettlementCustomer: selectedCustomer });
        this.service.getCustomerDetailsById({ customerId: event }).subscribe((rData) => {
            if (rData.status === 'Success') {
                this.customerData = rData.data;
                this.discountPercentage = parseFloat(this.customerData.customerDiscount) || 0;
                console.log('Customer Discount:', this.discountPercentage);
                this.percentage = this.discountPercentage / 100;
                console.log('Customer Discount % calculated:', this.percentage);
                this.getSalesSettlementDetails();
            } else {
                this.appService.createToast('Some error occurred, cant fetch details', 'danger');
            }
        });
    }

    getSalesSettlementDetails() {
        if (
            this.salesSettlementParams.value.salesettlementStartDate &&
            this.salesSettlementParams.value.salesettlementEndDate &&
            this.salesSettlementParams.value.soSettlementCompanyId &&
            this.salesSettlementParams.value.soSettlementCustomerId
        ) {
            this.loadFlag = true;
            (this.salesSettlementParams.get('salesettlementItems') as FormArray).clear();
            this.salesList = [];
            this.filteredSalesList = [];
            this.loading();
            let checkduplicateItems: { salesReturnId: any }[] = [];
            this.service.get_salesSettlement_list(this.salesSettlementParams.value).subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    this.salesSettlementParams.patchValue({
                        salesettlementOpeningBalance: rData.data.salesopeningBalance ? rData.data.salesopeningBalance.toFixed(2) : '0.00',
                        salesettlementReceivable: rData.data.salespendingTotalAmount ? rData.data.salespendingTotalAmount.toFixed(2) : '0.00',
                        salesettlementPayable: (
                            (rData.data.salespendingTotalAmount ? parseFloat(rData.data.salespendingTotalAmount) : 0) +
                            (rData.data.salesopeningBalance ? parseFloat(rData.data.salesopeningBalance) : 0)
                        ).toFixed(2),
                        salesettlementNote:
                            'Towards settlement of invoice between ' +
                            this.formatDate(this.salesSettlementParams.value.salesettlementStartDate) +
                            ' And ' +
                            this.formatDate(this.salesSettlementParams.value.salesettlementEndDate),
                    });
                    this.salesList = rData.data.nonsettledsalesReturnDetails.map((element: any) => {
                        return {
                            ...element,
                            customerName: this.capitalize(
                                element.salesReturnSalesOrder.salesorderCustomer.customerContactName
                                    ? element.salesReturnSalesOrder.salesorderCustomer.customerContactName
                                    : element.salesReturnSalesOrder.salesorderCustomer.customerCompanyName
                            ),
                            salesorderNumber: this.capitalize(element.salesReturnSalesOrder.salesorderInvoiceNumber),
                            salesordermargin: parseFloat(element.salesMarginAmount).toFixed(2),
                            salesRMargin: -(parseFloat(element.salesMarginAmount) / parseFloat(element.salesReturnTotal)) * 100,
                            salesorderTotal: (-1 * parseFloat(element.salesReturnTotal)).toFixed(2),
                            salesorderVAT: (-1 * parseFloat(element.salesReturnVAT)).toFixed(2),
                            totalAmount: (-1 * (parseFloat(element.salesReturnTotal) + parseFloat(element.salesReturnVAT))).toFixed(2),
                            nowPaying: (-1 * (parseFloat(element.salesReturnTotal) + parseFloat(element.salesReturnVAT))).toFixed(2),
                            salesCreatedDate: this.formatDate(element.salesReturnApprovedDate),
                            salesorder: element.salesReturnSalesOrder,
                            salesInvoiceDate: this.formatDate(element.salesorderInvoiceDate),
                            discountAmount: '0.00',
                            returns: [],
                            type: 2,
                            salesorderItemType: 1,
                            salesorderStatus: 8,
                            salesorderId: element.salesReturnSalesOrder.salesorderId,
                            salesorderInvoiceNumber: element.salesReturnInvoiceNumber
                                ? this.capitalize(element.salesReturnInvoiceNumber)
                                : element.salesReturnInvoiceNumber,
                            salesReturnId: element.salesReturnId,
                            settledAmount: element.settledAmount ? element.settledAmount : '0.00',
                        };
                    });
                    rData.data.salesReturnDetails.forEach((element: any) => {
                        let temp = {
                            customerName: this.capitalize(
                                element.salesReturnSalesOrder.salesorderCustomer.customerType === 1
                                    ? element.salesReturnSalesOrder.salesorderCustomer.customerCompanyName
                                    : element.salesReturnSalesOrder.salesorderCustomer.customerContactName
                            ),
                            salesorderNumber: this.capitalize(element.salesReturnSalesOrder.salesorderInvoiceNumber),
                            salesorderInvoiceNumber: element.salesReturnInvoiceNumber
                                ? this.capitalize(element.salesReturnInvoiceNumber)
                                : element.salesReturnInvoiceNumber,
                            salesInvoiceDate: this.formatDate(element.salesReturnSalesOrder.salesorderInvoiceDate),
                            salesorderTotal: (-1 * parseFloat(element.salesReturnTotal)).toFixed(2),
                            salesorderVAT: (-1 * parseFloat(element.salesReturnVAT)).toFixed(2),
                            salesordermargin: parseFloat(element.salesMarginAmount).toFixed(2),
                            salesRMargin: -(parseFloat(element.salesMarginAmount) / parseFloat(element.salesReturnTotal)) * 100,
                            totalAmount: (parseFloat(element.salesReturnTotal) + parseFloat(element.salesReturnVAT)).toFixed(2),
                            nowPaying: (-1 * (parseFloat(element.salesReturnTotal) + parseFloat(element.salesReturnVAT))).toFixed(2),
                            salesCreatedDate: this.formatDate(element.salesReturnApprovedDate),
                            salesorder: element.salesReturnSalesOrder,
                            discountAmount: element.salesorderDiscount ? parseFloat(element.salesorderDiscount).toFixed(2) : '0.00',
                            type: 1,
                            salesorderItemType: 1,
                            returns: [],
                            salesorderStatus: 8,
                            salesorderId: element.salesReturnSalesOrder.salesorderId,
                            salesReturnId: element.salesReturnId,
                            settledAmount: element.settledAmount ? element.settledAmount : '0.00',
                        };
                        this.salesList.push(temp);
                    });
                    rData.data?.salesDetails.map((sales: any) => {
                        let returnDetails = [];
                        if (sales?.referencesalesReturnDetails?.length > 0) {
                            returnDetails = sales?.referencesalesReturnDetails?.map((element: any) => {
                                checkduplicateItems.push({
                                    salesReturnId: element.salesReturnId,
                                });
                                return {
                                    ...element,
                                    customerName: this.capitalize(
                                        sales.salesorderCustomer.customerType === 1
                                            ? sales.salesorderCustomer.customerCompanyName
                                            : sales.salesorderCustomer.customerContactName
                                    ),
                                    salesorderInvoiceNumber: element.salesReturnInvoiceNumber
                                        ? this.capitalize(element.salesReturnInvoiceNumber)
                                        : element.salesReturnInvoiceNumber,
                                    salesInvoiceDate: this.formatDate(element.salesReturnApprovedDate),
                                    salesorderNumber: this.capitalize(sales.salesorderInvoiceNumber),
                                    salesorderTotal: (-1 * parseFloat(element.salesReturnTotal)).toFixed(2),
                                    salesordermargin: parseFloat(element.salesMarginAmount).toFixed(2),
                                    salesRMargin: -(parseFloat(element.salesMarginAmount) / parseFloat(element.salesReturnTotal)) * 100,
                                    salesorderVAT: (-1 * parseFloat(element.salesReturnVAT)).toFixed(2),
                                    discountAmount: sales.salesorderDiscount ? sales.salesorderDiscount.toFixed(2) : '0.00',
                                    totalAmount: (parseFloat(element.salesReturnTotal) + parseFloat(element.salesReturnVAT)).toFixed(2),
                                    nowPaying: (-1 * (parseFloat(element.salesReturnTotal) + parseFloat(element.salesReturnVAT))).toFixed(2),
                                    salesCreatedDate: this.formatDate(element.salesReturnApprovedDate),
                                    salesorder: sales,
                                    returns: [],
                                    type: 3,
                                    salesorderItemType: 1,
                                    salesorderStatus: 8,
                                    salesorderId: sales.salesorderId,
                                    salesReturnId: element.salesReturnId,
                                    settledAmount: sales.settledAmount ? sales.settledAmount : '0.00',
                                };
                            });
                        }
                        let nowPayingAmount;
                        if (sales.salesorderStatus != 9 &&sales.salesorderStatus != 11) {
                            if (sales.salesorderDiscount == null) {
                                sales.salesorderDiscount = 0;
                            }
                            nowPayingAmount = (
                                parseFloat(sales.salesorderTotal) +
                                parseFloat(sales.salesorderVAT) -
                                parseFloat(sales.salesorderDiscount)
                            ).toFixed(2);
                        } else {
                            nowPayingAmount = (
                                parseFloat(sales.salesorderTotal) +
                                parseFloat(sales.salesorderVAT) -
                                parseFloat(sales.salesorderDiscount) -
                                parseFloat(sales.settledAmount)
                            ).toFixed(2);
                        }
                        let temp = {
                            customerName: this.capitalize(
                                sales.salesorderCustomer.customerType === 1
                                    ? sales.salesorderCustomer.customerCompanyName
                                    : sales.salesorderCustomer.customerContactName
                            ),
                            salesorderNumber: this.capitalize(sales.salesorderInvoiceNumber),
                            salesorderInvoiceNumber: this.capitalize(sales.salesorderInvoiceNumber),
                            salesorderTotal: sales.salesorderTotal.toFixed(2),
                            salesorderVAT: sales.salesorderVAT.toFixed(2),
                            salesordermargin: parseFloat(sales.salesMarginAmount).toFixed(2),
                            salesRMargin:
                                (parseFloat(sales.salesMarginAmount) /
                                    (parseFloat(sales.salesorderTotal) - (sales.salesorderDiscount ? parseFloat(sales.salesorderDiscount) : 0))) *
                                100,
                            discountAmount: sales.salesorderDiscount ? sales.salesorderDiscount.toFixed(2) : '0.00',
                            totalAmount: (parseFloat(sales.salesorderTotal) + parseFloat(sales.salesorderVAT)).toFixed(2),
                            nowPaying: nowPayingAmount,
                            salesCreatedDate: this.formatDate(sales.salesorderApprovedeDate),
                            salesInvoiceDate: this.formatDate(sales.salesorderInvoiceDate),
                            salesorder: null,
                            returns: returnDetails,
                            type: 0,
                            salesorderItemType: 0,
                            salesorderStatus: 8,
                            salesorderId: sales.salesorderId,
                            salesReturnId: 0,
                            settledAmount: sales.settledAmount ? sales.settledAmount : '0.00',
                        };
                        this.salesList.push(temp);
                    });
                    const duplicateIds = new Set(checkduplicateItems.map((item) => item.salesReturnId));
                    this.salesList = this.salesList.filter((item) => !(item.type === 2 && duplicateIds.has(item.salesReturnId)));
                    this.filteredSalesList = [...this.salesList];
                    this.calculateTotal();
                    Swal.close();
                    this.loadFlag = false;
                } else {
                    Swal.close();
                    this.salesSettlementParams.patchValue({
                        salesettlementOpeningBalance: '0.00',
                        salesettlementReceivable: '0.00',
                        salesettlementPayable: '0.00',
                        salesettlementNote:
                            'Towards settlement of invoice between ' +
                            this.formatDate(this.salesSettlementParams.value.salesettlementStartDate) +
                            ' And ' +
                            this.formatDate(this.salesSettlementParams.value.salesettlementEndDate),
                    });
                    this.appService.createToast('Cant fetch sale details', 'danger');
                }
            });
        } else {
            this.appService.createToast('Please select company & customer', 'danger');
        }
    }

    calculateTotal() {
        const rawTotalPaying = this.salesettlementItems.value.reduce((acc: number, control: { salesettlementItemPaidAmount: string }) => {
            return acc + parseFloat(control.salesettlementItemPaidAmount);
        }, 0);
        console.log(rawTotalPaying);
        const totalpaying = this.salesettlementItems.value.reduce((acc: number, control: { salesettlementItemPaidAmount: string }) => {
            return acc + parseFloat(control.salesettlementItemPaidAmount);
        }, 0);
        const salessettlementReturnAmount = this.salesettlementItems.value.reduce(
            (acc: number, control: { type: number; salesettlementItemPaidAmount: string }) => {
                if (control.type > 0) {
                    return acc + parseFloat(control.salesettlementItemPaidAmount);
                } else {
                    return acc;
                }
            },
            0
        );
        const totalGPAmount = this.salesettlementItems.value.reduce((acc: number, control: { salesordermargin: string }) => {
            return acc + parseFloat(control.salesordermargin);
        }, 0);
        // const balance = this.salesettlementItems.value.reduce((acc: number, control: { salesettlementItemBalanceAmount: string; }) => {
        //   return acc + parseFloat(control.salesettlementItemBalanceAmount);
        // }, 0);
        const totalsettlementAmount = this.salesettlementItems.value.reduce((acc: number, control: { salesorderTotal: string }) => {
            return acc + parseFloat(control.salesorderTotal);
        }, 0);
        this.salesSettlementParams.patchValue({
            salesettlementPaidAmount: (
                totalpaying -
                (parseFloat(this.salesSettlementParams.value?.salesettlementDiscountAmount) > 0
                    ? parseFloat(this.salesSettlementParams.value?.salesettlementDiscountAmount)
                    : 0)
            ).toFixed(2),
            salesettlementGPAmount: totalGPAmount.toFixed(2),
            salesettlementGPercentage: totalGPAmount
                ? (
                      (parseFloat(totalGPAmount) /
                          (parseFloat(totalsettlementAmount) -
                              parseFloat(
                                  this.salesSettlementParams.value?.salesettlementDiscountAmount
                                      ? this.salesSettlementParams.value?.salesettlementDiscountAmount
                                      : 0
                              ))) *
                      100
                  ).toFixed(2) + '%'
                : '0.00 %',
            salessettlementReturnAmount: salessettlementReturnAmount ? salessettlementReturnAmount.toFixed(2) : 0.0,
            // sosettlementBalance: (parseFloat(this.salesSettlementParams.get('salesettlementReceivable')?.value) -parseFloat(parseFloat(this.salesSettlementParams.value?.salesettlementDiscountAmount)>0 ? this.salesSettlementParams.value?.salesettlementDiscountAmount : 0) - this.getTotalPaid()+this.getTotalnonSettled()).toFixed(),
            sosettlementBalance: ( parseFloat(this.salesSettlementParams.get('salesettlementReceivable')?.value) - (parseFloat(this.salesSettlementParams.value?.salesettlementDiscountAmount) > 0 ? parseFloat(this.salesSettlementParams.value?.salesettlementDiscountAmount) : 0 ) - this.getTotalPaid() + this.getTotalnonSettled() ).toFixed(2),

            rawTotalPaying: rawTotalPaying.toFixed(2),
        });
        console.log('-----------balance--------',( parseFloat(this.salesSettlementParams.get('salesettlementReceivable')?.value) - (parseFloat(this.salesSettlementParams.value?.salesettlementDiscountAmount) > 0 ? parseFloat(this.salesSettlementParams.value?.salesettlementDiscountAmount) : 0 ) - this.getTotalPaid() + this.getTotalnonSettled() ).toFixed(2));
    }
    getTotalnonSettled(): number {
        if (this.salesettlementItems.length > 0) {
            return this.salesettlementItems.value
                .filter((item: { type: number }) => item.type === 2)
                .reduce((acc: number, item: { salesettlementItemPaidAmount: string }) => acc + parseFloat(item.salesettlementItemPaidAmount), 0);
        }
        return 0;
    }
    loading() {
        this.salesList = [];
        Swal.fire({
            title: 'Please Wait!',
            html: 'Data loading...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            },
        });
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    }

    onSearchTypeChange(selectedValue: any) {
        this.searchCriteria = selectedValue;
        this.searchValue = '';
        // this.filterSalesList(this.searchCriteria, this.searchValue);
    }

    filterSalesList(criteria: string, searchValue: string): void {
        if (!criteria || !searchValue) {
            this.filteredSalesList = this.salesList.map((item) => ({
                ...item,
                checked: item.checked || false,
            }));
            return;
        }
        this.filteredSalesList = this.salesList
            .filter((item: any) => {
                switch (criteria) {
                    case '1':
                        return item.totalAmount.toString().startsWith(searchValue);
                    case '2':
                        return item.salesCreatedDate.startsWith(searchValue);
                    case '3':
                        return item.salesorderNumber?.toLowerCase().startsWith(searchValue.toLowerCase());
                    case '4':
                        return item.salesorderInvoiceNumber?.toLowerCase().startsWith(searchValue.toLowerCase());
                    default:
                        return true;
                }
            })
            .map((item) => ({
                ...item,
                checked: item.checked || false,
            }));
    }

    toggleAllCheckboxes(): void {
        const markAllChecked = (document.getElementById('markAll') as HTMLInputElement).checked;
        this.filteredSalesList.forEach((invoice) => {
            invoice.checked = markAllChecked;
            if (invoice.type === 0 && Array.isArray(invoice.returns) && invoice.returns.length > 0) {
                invoice.returns.forEach((ret: { checked: any }) => {
                    ret.checked = markAllChecked;
                });
            }
        });
        this.isMarkAll = markAllChecked;
        this.updateMarkedCost();
        this.markAllInvoices();
        if (!markAllChecked) {
            (this.salesSettlementParams.get('salesettlementItems') as FormArray).clear();
        }
        this.calculateTotal();
    }

    markAllInvoices(): void {
        (this.salesSettlementParams.get('salesettlementItems') as FormArray).clear();
        this.filteredSalesList.forEach((invoice) => {
            if (invoice.checked) {
                invoice.balanceAmount = invoice.totalAmount - invoice.nowPaying;
                if (parseFloat(invoice.nowPaying) < parseFloat(invoice.totalAmount) - parseFloat(invoice.settledAmount)) {
                    invoice.salesorderStatus = 9;
                } else {
                    invoice.salesorderStatus = 8;
                }
                this.salesettlementItems.push(
                    this.fb.group({
                        salesettlementItemsalesorderId: invoice.type == 0 ? [invoice] : [invoice.salesorder],
                        salesettlementItemPaidAmount: [invoice.nowPaying],
                        salesettlementItemBalanceAmount: [
                            invoice.salesorderItemType == 0
                                ? (parseFloat(invoice.totalAmount) - parseFloat(invoice.settledAmount) - parseFloat(invoice.nowPaying)).toFixed(2)
                                : '0.00',
                        ],
                        salesorderItemType: invoice.salesorderItemType,
                        totalAmount: invoice.totalAmount,
                        type: invoice.type,
                        returns: invoice.returns,
                        salesorderId: invoice.salesorderId,
                        salesReturnId: invoice.salesReturnId,
                        salesordermargin: invoice.salesordermargin,
                        salesorderTotal: invoice.salesorderTotal,
                        salesorderStatus: invoice.salesorderStatus,
                    })
                );
                if (invoice.returns.length > 0) {
                    invoice.returns.forEach((eachReturn: any) => {
                        this.salesettlementItems.push(
                            this.fb.group({
                                salesettlementItemsalesorderId: eachReturn.type == 0 ? [invoice] : [eachReturn.salesorder],
                                salesettlementItemPaidAmount: [eachReturn.nowPaying],
                                salesettlementItemBalanceAmount: '0.00',
                                salesorderItemType: eachReturn.salesorderItemType,
                                totalAmount: eachReturn.totalAmount,
                                type: eachReturn.type,
                                returns: [],
                                salesorderId: eachReturn.salesorderId,
                                salesReturnId: eachReturn.salesReturnId,
                                salesordermargin: eachReturn.salesordermargin,
                                salesorderTotal: eachReturn.salesorderTotal,
                            })
                        );
                    });
                } else if (!invoice.checked) {
                    this.salesSettlementParams.patchValue({
                        salessettlementReturnAmount: 0.0,
                    });
                }
            }
        });
        this.calculateTotal();
    }

    onNowPayingChange(invoice: any, index: number): void {
        const selectedSales = { ...invoice };
        if (parseFloat(invoice.nowPaying) > parseFloat(invoice.totalAmount)) {
            this.appService.createToast('Now paying cannot exceed the total amount.', 'warning');
            invoice.nowPaying = invoice.totalAmount;
        } else if (parseFloat(invoice.nowPaying) + parseFloat(invoice.settledAmount ? invoice.settledAmount : 0) < parseFloat(invoice.totalAmount)) {
            this.filteredSalesList[index].salesorderStatus = 9;
            invoice.checked = invoice.checked == true ? false : invoice.checked;
        } else if (parseFloat(invoice.nowPaying) + parseFloat(invoice.settledAmount ? invoice.settledAmount : 0) == parseFloat(invoice.totalAmount)) {
            this.filteredSalesList[index].salesorderStatus = 8;
        }
        if (selectedSales.checked) {
            this.removeItem(invoice);
        }
    }

    updateMarkedCost() {
        this.markedCost = this.filteredSalesList
            .filter((invoice) => invoice.checked)
            .reduce((acc, control) => {
                const nowPaying = parseFloat(control.nowPaying) || 0;
                const totalretpaying =
                    control.returns.length > 0
                        ? control.returns.reduce((each: number, con: { nowPaying: string }) => each + (parseFloat(con.nowPaying) || 0), 0)
                        : 0;
                return acc + nowPaying + totalretpaying;
            }, 0)
            .toFixed(2);
    }

    exportToExcel() {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Sales Order Settlement');
        worksheet.columns = [
            { header: 'Inv No', key: 'invNo', width: 15 },
            { header: 'Bill Date', key: 'billDate', width: 15 },
            { header: 'Posted Date', key: 'postedDate', width: 15 },
            { header: 'Sub Total', key: 'subTotal', width: 15 },
            { header: 'VAT Total', key: 'vatTotal', width: 10 },
            { header: 'Total Amount', key: 'totalAmount', width: 15 },
            { header: 'Settled Amount', key: 'settleAmount', width: 15 },
            { header: 'Settled On', key: 'settleOn', width: 15 },
            { header: 'Settlement Amount', key: 'settlementAmount', width: 20 },
            { header: 'Pending For Settlement', key: 'pendingAmount', width: 25 },
        ];
        const headerRow = worksheet.getRow(1);
        headerRow.eachCell((cell, colIndex) => {
            cell.font = { bold: true };
            if ([4, 5, 6, 7, 8, 9, 10].includes(colIndex)) {
                cell.alignment = { horizontal: 'right' };
            }
        });
        this.salesList.forEach((row) => {
            const newRow = worksheet.addRow({
                invNo: row.salesorderInvoiceNumber,
                billDate: row.salesCreatedDate,
                postedDate: row.salesCreatedDate,
                subTotal: parseFloat(row.salesorderTotal) || 0,
                vatTotal: parseFloat(row.salesorderVAT) || 0,
                totalAmount: parseFloat(row.totalAmount) || 0,
                settleAmount: parseFloat(row.settledAmount) || 0,
                settleOn: row.settledOn != null ? row.settledOn : ' - ',
                settlementAmount: parseFloat(row.nowPaying) || 0,
                pendingAmount: parseFloat(row.totalAmount) - parseFloat(row.nowPaying) || 0,
            });
            // align & format numeric cells
            [4, 5, 6, 7, 8, 9, 10].forEach((colIndex) => {
                const cell = newRow.getCell(colIndex);
                cell.alignment = { horizontal: 'right' };
                cell.numFmt = '#,##0.00'; // Excel number format (two decimals, thousand separator)
            });
            if (Array.isArray(row.returns) && row.returns.length > 0) {
                row.returns.forEach((returnItem: { salesReturnInvoiceNumber: any; salesReturnDate: any; salesReturnTotal: string; salesReturnVAT: string }) => {
                    const totalReturn = (parseFloat(returnItem.salesReturnTotal) || 0) + (parseFloat(returnItem.salesReturnVAT) || 0);
                    const returnRow = worksheet.addRow({
                        invNo: returnItem.salesReturnInvoiceNumber || '',
                        billDate: returnItem.salesReturnDate,
                        postedDate: returnItem.salesReturnDate,
                        subTotal: parseFloat(returnItem.salesReturnTotal) || 0,
                        vatTotal: parseFloat(returnItem.salesReturnVAT) || 0,
                        totalAmount: -totalReturn,
                        settleAmount: 0,
                        settleOn: '-',
                        settlementAmount: -(parseFloat(row.nowPaying) || 0),
                        pendingAmount: 0,
                    });
                    [4, 5, 6, 7, 8, 9, 10].forEach((colIndex) => {
                        const cell = returnRow.getCell(colIndex);
                        cell.alignment = { horizontal: 'right' };
                        cell.numFmt = '#,##0.00';
                    });
                    returnRow.eachCell((cell) => {
                        cell.fill = {
                            type: 'pattern',
                            pattern: 'solid',
                            fgColor: { argb: 'FFEEEEEE' },
                        };
                    });
                });
            }
        });
        workbook.xlsx.writeBuffer().then((data) => {
            const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            saveAs(blob, 'sales_order_settlement.xlsx');
        });
    }

    onSalesSettlementSubmit() {
        if (this.salesSettlementParams.value.salesettlementPaidAmount == 0) {
            this.appService.createToast('Please verify and try again.', 'error');
        } else {
            this.PaymentMethodModal.open();
        }
    }

    getTotalPaid(): number {
        if (this.salesettlementItems.length > 0) {
            return parseFloat(this.salesSettlementParams.value?.salesettlementPaidAmount);
        }
        return 0;
    }

    preventInvalidInput(event: KeyboardEvent) {
        const invalidChars = ['e', 'E', '+', '-'];
        if (invalidChars.includes(event.key)) {
            event.preventDefault();
        }
    }

    onDiscountChange() {
        if (this.discountPercentage != null) {
            this.showDiscountWarning = false;
            this.calculateTotal();
            const rawTotalPaying = this.salesettlementItems.value.reduce((acc: number, control: { salesettlementItemPaidAmount: string }) => {
                return acc + parseFloat(control.salesettlementItemPaidAmount);
            }, 0);
            this.maxDiscount = rawTotalPaying * this.percentage;
            console.log("---this.percentage--",this.percentage);
            console.log("---this.maxDiscount--",this.maxDiscount);
            if (this.maxDiscount != null && this.maxDiscount < parseFloat(this.salesSettlementParams.get('salesettlementDiscountAmount')?.value)) {
                this.showDiscountWarning = true;
                this.appService.createToast('Discount amount exceeds the maximum allowed', 'warning');
                this.salesSettlementParams.get('salesettlementDiscountAmount')?.setValue('0');
                this.calculateTotal();
            }
            this.getTotalPaid();
        } else {
            this.calculateTotal();
            this.getTotalPaid();
        }
    }

    addOrRemoveItem(invoice: any, event: any, type = false) {
        const checked = type ? event : event.target.checked;
        if (checked) {
            this.makeSettlement(invoice);
        } else {
            this.removeItem(invoice);
        }
        this.calculateTotal();
    }

    removeItem(invoice: any) {
        if (this.salesettlementItems.length > 0) {
            let index = -1;
            if (invoice.type == 0) {
                index = this.salesettlementItems.value.findIndex(
                    (item: { salesorderItemType: number; salesorderId: any }) => item.salesorderId === invoice.salesorderId && item.salesorderItemType == 0
                );
                if (index !== -1) {
                    this.salesettlementItems.removeAt(index);
                }
            } else {
                index = this.salesettlementItems.value.findIndex((item: { salesReturnId: any }) => item.salesReturnId === invoice.salesReturnId);
                if (index !== -1) {
                    this.salesettlementItems.removeAt(index);
                }
            }
            this.calculateTotal();
        }
    }

    get salesettlementItems(): FormArray {
        return this.salesSettlementParams.get('salesettlementItems') as FormArray;
    }

    get salesettlementPayments(): FormArray {
        return this.salesSettlementParams.get('salesettlementPayments') as FormArray;
    }

    makeSettlement(invoice: any) {
        if (invoice) {
            if (invoice.returns.length == 0 && invoice.type != 3) {
                if (invoice.type == 0)
                    invoice.balanceAmount = invoice.type == 0 ? invoice.totalAmount - invoice.nowPaying : invoice.totalAmount + invoice.nowPaying;
                this.selectedsalesList = this.selectedsalesList.sort((a, b) => a.salesorderId - b.salesorderId);
                this.salesettlementItems.push(
                    this.fb.group({
                        salesettlementItemsalesorderId: invoice.type == 0 ? [invoice] : [invoice.salesorder],
                        salesettlementItemPaidAmount: [invoice.nowPaying],
                        salesettlementItemBalanceAmount: [
                            invoice.salesorderItemType == 0
                                ? (parseFloat(invoice.totalAmount) - parseFloat(invoice.settledAmount) - parseFloat(invoice.nowPaying)).toFixed(2)
                                : '0.00',
                        ],
                        salesorderItemType: invoice.salesorderItemType,
                        totalAmount: invoice.totalAmount,
                        type: invoice.type,
                        returns: invoice.returns,
                        salesorderId: invoice.salesorderId,
                        salesReturnId: invoice.salesReturnId,
                        salesordermargin: invoice.salesordermargin,
                        salesorderTotal: invoice.salesorderTotal,
                        salesorderStatus: invoice.salesorderStatus,
                    })
                );
            } else if (invoice.returns.length == 0 && invoice.type == 3) {
                this.salesettlementItems.push(
                    this.fb.group({
                        salesettlementItemsalesorderId: invoice.type == 0 ? [invoice] : [invoice.salesorder],
                        salesettlementItemPaidAmount: [invoice.nowPaying],
                        salesettlementItemBalanceAmount: [
                            invoice.salesorderItemType == 0
                                ? (parseFloat(invoice.totalAmount) - parseFloat(invoice.settledAmount) - parseFloat(invoice.nowPaying)).toFixed(2)
                                : '0.00',
                        ],
                        salesorderItemType: invoice.salesorderItemType,
                        totalAmount: invoice.totalAmount,
                        type: invoice.type,
                        returns: invoice.returns,
                        salesorderId: invoice.salesorderId,
                        salesReturnId: invoice.salesReturnId,
                        salesordermargin: invoice.salesordermargin,
                        salesorderTotal: invoice.salesorderTotal,
                        salesorderStatus: invoice.salesorderStatus,
                    })
                );
            } else {
                invoice.balanceAmount = invoice.totalAmount - invoice.nowPaying;
                this.salesettlementItems.push(
                    this.fb.group({
                        salesettlementItemsalesorderId: invoice.type == 0 ? [invoice] : [invoice.salesorder],
                        salesettlementItemPaidAmount: [invoice.nowPaying],
                        salesettlementItemBalanceAmount: [
                            invoice.salesorderItemType == 0
                                ? (parseFloat(invoice.totalAmount) - parseFloat(invoice.settledAmount) - parseFloat(invoice.nowPaying)).toFixed(2)
                                : '0.00',
                        ],
                        salesorderItemType: invoice.salesorderItemType,
                        totalAmount: invoice.totalAmount,
                        type: invoice.type,
                        returns: invoice.returns,
                        salesorderId: invoice.salesorderId,
                        salesReturnId: invoice.salesReturnId,
                        salesordermargin: invoice.salesordermargin,
                        salesorderTotal: invoice.salesorderTotal,
                        salesorderStatus: invoice.salesorderStatus,
                    })
                );
            }
        }
        this.calculateTotal();
    }

    onSubmit() {
        this.isSubmitParams = true;
        // if (this.paymentForm.valid) {
        this.salesSettlementParams.patchValue({
            salesettlementTransactionNumber: this.paymentForm.value?.paymentTransactionNumber,
            salesettlementChequeNumber: this.paymentForm.value?.paymentChequeNumber,
            soSettlementpaymentExpiryDate: this.paymentForm.value?.paymentExpiryDate,
            soSettlementpaymentBank: this.paymentForm.value?.paymentBank,
            salesettlementPaidAmount: this.getTotalPaid(),
        });
        const totalAmount = this.salesettlementPayments.value.reduce((acc: number, control: { paymentAmount: string }) => {
            return acc + parseFloat(control.paymentAmount);
        }, 0);
        const invoiceAmount = parseFloat(this.salesSettlementParams.value?.salesettlementPaidAmount);
        if (parseFloat(totalAmount.toFixed(2)) != parseFloat(invoiceAmount.toFixed(2))) {
            this.isSubmitParams = false;
            this.appService.createToast('Invoice amount and paying amount should be same', 'warning');
        } else {
            this.salesSettlementParams.patchValue({
                salesettlementGPercentage:this.salesSettlementParams.value.salesettlementGPercentage.replace('%', '')
            });
            this.service.save_salesSettlement(this.salesSettlementParams.value).subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    this.router.navigate(['/access-module/accounts/sales-settlement']);
                    this.appService.createToast('Sales Order Settlement Created', 'success');
                } else if (rData.statusCode === 1008) {
                    this.isSubmitParams = false;
                    this.appService.createToast('Enter Required field', 'error');
                }
            });
        }
    }

    onChangePaymentMethod(event: any) {
        const selectedMethod = this.paymentMethodsList.find((method) => method.paymentMethodId === event);
        this.salesSettlementParams.patchValue({ soSettlementpaymentTypeName: selectedMethod.paymentMethodName });
        this.service.get_user_list().subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.userList = rData.data;
                const localUserId = atob(atob(atob(localStorage.getItem('userId')!)));
                const matchingUser = this.userList.find((user) => String(user.userId) === localUserId);
                if (matchingUser) {
                    this.salesSettlementParams.patchValue({ salesettlementReceivedBy: matchingUser, soSettlementreceiverId: matchingUser.userId });
                    this.paymentForm.patchValue({
                        receiverId: matchingUser.userId,
                    });
                } else {
                    //console.warn("Matching user not found in user list");
                }
            }
        });
        if (event == 3 || event == 4) {
            this.service.getBankList().subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.bankList = rData.data;
                }
            });
        }
            this.paymentForm.patchValue({
                paymentAmount:null,
            });
            this.paymentForm.patchValue({
                paymentAmount:null,
            });
        this.toggleConditionalFields(selectedMethod);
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
        if (paymentMethod && paymentMethod.paymentMethodIsBankName) {
            this.paymentForm.get('paymentBank')?.setValidators([Validators.required]);
        } else {
            this.paymentForm.get('paymentBank')?.clearValidators();
        }
        this.paymentForm.get('paymentChequeNumber')?.updateValueAndValidity();
        this.paymentForm.get('paymentExpiryDate')?.updateValueAndValidity();
        this.paymentForm.get('paymentBank')?.updateValueAndValidity();
        this.paymentForm.patchValue({
            paymentType: paymentMethod,
            paymentMethodIsCardName: paymentMethod.paymentMethodIsCardName,
            paymentMethodIsCardNumber: paymentMethod.paymentMethodIsCardNumber,
            paymentMethodIsBankName: paymentMethod.paymentMethodIsBankName,
            paymentMethodIsChequeNumber: paymentMethod.paymentMethodIsChequeNumber,
            paymentMethodIsExpiryDate: paymentMethod.paymentMethodIsExpiryDate,
            paymentMethodIsTransactionNumber: paymentMethod.paymentMethodIsTransactionNumber,
            paymentMethodIsReferenceNumber: paymentMethod.paymentMethodIsReferenceNumber,
        });
        this.salesSettlementParams.patchValue({
            salesettlementType: paymentMethod,
        });
    }

    onChangeReceiver(event: any) {
        this.salesSettlementParams.patchValue({
            salesettlementReceivedBy: event,
            soSettlementreceiverId: event.userId,
            soSettlementByName: event.userName,
        });
    }

    onBankChange(data: any) {
        console.log(data);
        this.paymentForm.patchValue({
            paymentBank: data,
        });
    }

    addPaymentDetails(): void {
        console.log("--------------",this.paymentForm.get('paymentMethod')?.value);
        // if (this.paymentForm.valid) {
        if (this.paymentForm.get('paymentAmount')?.value) {
            let totalpaying = 0.0;
            if (this.tableData.length > 0) {
                totalpaying = this.tableData.reduce((acc, control) => {
                    return acc + parseFloat(control.amount);
                }, 0);
            }
            const paymentMethod = this.paymentForm.get('paymentMethod')?.value;
            if (paymentMethod === 1) {
                const requiredFields = ['paymentMethod', 'paymentDate', 'paymentAmount'];
                let isValid = true;
                requiredFields.forEach((field) => {
                    const control = this.paymentForm.get(field);
                    if (control?.invalid) {
                        control.markAsTouched();
                        isValid = false;
                    }
                });
                if (!isValid) {
                    this.appService.createToast('Please enter required fields.', 'warning');
                    return;
                }
            } else if (paymentMethod === 2) {
                const requiredFields = ['paymentTransactionNumber', 'paymentDate', 'paymentAmount'];
                let isValid = true;
                requiredFields.forEach((field) => {
                    const control = this.paymentForm.get(field);
                    if (control?.invalid) {
                        control.markAsTouched();
                        isValid = false;
                    }
                });
                if (!isValid) {
                    this.appService.createToast('Please enter required fields.', 'warning');
                    return;
                }
            } else if (paymentMethod === 3) {
                const requiredFields = ['paymentBank', 'paymentChequeNumber', 'paymentExpiryDate', 'paymentAmount', 'paymentDate'];
                let isValid = true;
                requiredFields.forEach((field) => {
                    const control = this.paymentForm.get(field);
                    if (control?.invalid) {
                        control.markAsTouched();
                        isValid = false;
                    }
                });
                if (!isValid) {
                    this.appService.createToast('Please enter required fields.', 'warning');
                    return;
                }
            } else if (paymentMethod === 4) {
                const requiredFields = ['paymentTransactionNumber', 'paymentDate', 'paymentAmount'];
                let isValid = true;
                requiredFields.forEach((field) => {
                    const control = this.paymentForm.get(field);
                    if (control?.invalid) {
                        control.markAsTouched();
                        isValid = false;
                    }
                });
                if (!isValid) {
                    this.appService.createToast('Please enter required fields.', 'warning');
                    return;
                }
            } else if (paymentMethod === 5) {
                const requiredFields = ['paymentDate', 'paymentAmount'];
                let isValid = true;
                requiredFields.forEach((field) => {
                    const control = this.paymentForm.get(field);
                    if (control?.invalid) {
                        control.markAsTouched();
                        isValid = false;
                    }
                });
                if (!isValid) {
                    this.appService.createToast('Please enter required fields.', 'warning');
                    return;
                }
            }else if(paymentMethod === 6){
                const requiredFields = ['paymentTransactionNumber', 'paymentDate', 'paymentAmount'];
                let isValid = true;
                requiredFields.forEach((field) => {
                    const control = this.paymentForm.get(field);
                    if (control?.invalid) {
                        control.markAsTouched();
                        isValid = false;
                    }
                });
                if (!isValid) {
                    this.appService.createToast('Please enter required fields.', 'warning');
                    return;
                }
            }else if (paymentMethod === 8) {
    // Contra Entry (same as Cash)
    const requiredFields = ['paymentMethod', 'paymentDate', 'paymentAmount'];
    let isValid = true;
    requiredFields.forEach((field) => {
        const control = this.paymentForm.get(field);
        if (control?.invalid) {
            control.markAsTouched();
            isValid = false;
        }
    });
    if (!isValid) {
        this.appService.createToast('Please enter required fields.', 'warning');
        return;
    }
}else if (paymentMethod === 9) {
                const requiredFields = ['paymentMethod', 'paymentDate', 'paymentAmount'];
                let isValid = true;
                requiredFields.forEach((field) => {
                    const control = this.paymentForm.get(field);
                    if (control?.invalid) {
                        control.markAsTouched();
                        isValid = false;
                    }
                });
                if (!isValid) {
                    this.appService.createToast('Please enter required fields.', 'warning');
                    return;
                }
            }
             else {
                if (!this.paymentForm.valid) {
                    this.appService.createToast('Please enter required fields.', 'warning');
                    return;
                }
            }
            // this.toggleConditionalFields(paymentMethod);
            totalpaying = totalpaying + this.paymentForm.get('paymentAmount')?.value;
            console.log("------totalpaying------",parseFloat(totalpaying.toFixed(2)));
            console.log("------parseFloat(this.getTotalPaid().toFixed(2)------",parseFloat(this.getTotalPaid().toFixed(2)));
            if (parseFloat(totalpaying.toFixed(2)) > parseFloat(this.getTotalPaid().toFixed(2))) {
                this.appService.createToast('Enter a valid amount', 'warning');
                return;
            } else {
                const row = {
                    paymentMethod: this.getPaymentMethodName(this.paymentForm.get('paymentMethod')?.value),
                    receiverName: this.getReceiverName(this.paymentForm.get('receiverId')?.value),
                    bankName: this.paymentForm.get('paymentBank')?.value || '',
                    chequeNumber: this.paymentForm.get('paymentChequeNumber')?.value || '',
                    cardNumber: this.paymentForm.get('paymentCardNumber')?.value || '',
                    cardName: this.paymentForm.get('paymentCardName')?.value || '',
                    referenceNumber: this.paymentForm.get('paymentReferenceNumber')?.value || '',
                    transactionNumber: this.paymentForm.get('paymentTransactionNumber')?.value || '',
                    chequeDate: this.paymentForm.get('paymentExpiryDate')?.value || '',
                    amount: this.paymentForm.get('paymentAmount')?.value || '',
                };
                this.tableData.push(row);
                const selectedMethod = this.paymentMethodsList.find((method) => method.paymentMethodId === this.paymentForm.get('paymentMethod')?.value);
                this.salesettlementPayments.push(
                    this.fb.group({
                        paymentSalesSettlementId: null,
                        paymentCardNumber: this.paymentForm.get('paymentCardNumber')?.value || '',
                        paymentCardName: this.paymentForm.get('paymentCardName')?.value || '',
                        paymentReferenceNumber: this.paymentForm.get('paymentReferenceNumber')?.value || '',
                        paymentTransactionNumber: this.paymentForm.get('paymentTransactionNumber')?.value || '',
                        paymentDate: this.paymentForm.get('paymentDate')?.value || new Date(),
                        paymentNote: this.paymentForm.get('paymentNote')?.value || '',
                        paymentAmount: this.paymentForm.get('paymentAmount')?.value || '',
                        paymentCompany: this.salesSettlementParams.value.salesettlementCompany,
                        paymentType: selectedMethod,
                        paymentReceivedBy: this.salesSettlementParams.value.salesettlementReceivedBy,
                        paymentBank: this.paymentForm.get('paymentBank')?.value || null,
                        paymentChequeNumber: this.paymentForm.get('paymentChequeNumber')?.value || '',
                        paymentExpiryDate: this.paymentForm.get('paymentExpiryDate')?.value || '',
                    })
                );
                this.paymentForm.patchValue({
                    paymentMethod: '',
                    paymentBank: null,
                    paymentChequeNumber: '',
                    paymentCardNumber: '',
                    paymentReferenceNumber: '',
                    paymentCardName: '',
                    paymentTransactionNumber: '',
                    paymentExpiryDate: '',
                    paymentAmount: '',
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

    get totalAmount(): number {
        return this.tableData.reduce((sum, row) => sum + row.amount, 0);
    }

    closeModal() {
        Swal.fire({
            icon: 'warning',
            title: 'Discard this Payments?',
            text: 'The changes may not be saved and redirect to sales setlement page. Do you want to proceed?',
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
                this.salesettlementPayments.clear();
                this.PaymentMethodModal.close();
        this.paymentForm.reset({
            paymentId: null,
            paymentCustomer: null,
            paymentSalesId: null,
            paymentTransactionNumber: '',
            paymentCardNumber: '',
            paymentCardName: '',
            paymentReferenceNumber: '',
            paymentDate: new Date(),            // ✅ default
            paymentNote: '',
            paymentAmount: null,
            paymentBranch: null,
            paymentType: null,
            paymentTypeName: '',
            paymentMethod: '',
            receiverId: '',
            receiverName: '',
            paymentReceivedBy: null,
            paymentChequeNumber: '',
            paymentExpiryDate: '',
            paymentBankId: null,
            paymentBank: null,

            // ✅ flags reset
            paymentMethodIsCardNumber: false,
            paymentMethodIsCardName: false,
            paymentMethodIsBankName: false,
            paymentMethodIsReferenceNumber: false,
            paymentMethodIsChequeNumber: false,
            paymentMethodIsExpiryDate: false,
            paymentMethodIsTransactionNumber: false,
            paymentContactId: this.salesSettlementParams.value.soSettlementCustomerId,
            paymentContactName: '',
            paymentContactNumber: ''
        });
                this.tableData = [];
            }
        });
    }

    removePaymentRow(i: any) {
        this.tableData.splice(i, 1);
        this.salesettlementPayments.removeAt(i);
    }

        checkamountWithAdvance(){
        console.log("-----paymentForm-----",this.paymentForm.value.paymentAmount);
        console.log("--------------tableData------------",this.tableData);
        console.log("-----this.createSalesParams.value.salesorderCustomer?.customeradvanceBalance-----",this.salesSettlementParams.value.salesettlementCustomer?.customeradvanceBalance);
                    const advanceTotal = this.tableData
            .filter(p => p.paymentMethod === 'ADVANCE')
            .reduce((sum, p) => sum + (Number(p.amount) || 0), 0)+parseFloat(this.paymentForm.value.paymentAmount);

                    if(parseFloat(advanceTotal)>parseFloat(this.salesSettlementParams.value.salesettlementCustomer?.customeradvanceBalance)){
                        this.paymentForm.patchValue({
                        paymentAmount:'' 
                        })
                        this.appService.createToast('Enter a valid amount, Amount Exceds the Advance Amount', 'warning');
                        return;
                    }
    }
}
