import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ModalComponent } from 'angular-custom-modal';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { PostAuthService } from 'src/app/service/post-auth.service';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-income-report',
  templateUrl: './income-report.component.html',
  styleUrls: ['./income-report.component.css']
})

export class IncomeReportComponent implements OnInit {

  @ViewChild('paymentDetailsModal') paymentDetailsModal !: ModalComponent;
  search: string = '';
  incomeData: any[] = [];
  itemsLoad: boolean = true;
  Calendarform!: FormGroup;
  defaultDate: any;
  calendarData: FlatpickrOptions;
  companyList: any;
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  totalreceived = 0;
  salesItems: any[] = [];
  SOSummaryList: any[] = [];
  temp_SOSummaryList: any[] = [];
  salesTotalNetAmount = 0;
  salesTotalCash = 0;
  salesTotalCard = 0;
  salesTotalCheque = 0;
  salesTotalBank = 0;
  salesTotalTap = 0;
  salesTotalStripe = 0;
  salesTotalAmazon = 0;
  salesTotalContra = 0;
  salesTotalAdvance = 0;
  paymentDetails = [];
  customerList: any = [];
  branchList: any = [];
userIsExport = 0;
  cols = [
    { field: 'salesorderInvoiceNumber', title: 'INV#' },
    { field: 'salesorderrTransactionType', title: 'SALE MODE' },
    { field: 'salesorderInvoiceDate', title: 'DATE' },
    { field: 'salesorderrcustomerDisplayName', title: 'CUSTOMER' },
    { field: 'salesorderTotal', title: 'TOTAL AMT' },
    { field: 'salesorderDiscount', title: 'TOTAL DISC' },
    { field: 'salesorderNETAmount', title: 'NET AMT' },
    { field: 'salesorderVAT', title: 'VAT AMT' },
    { field: 'salesorderTotalNet', title: 'NET+VAT AMT' },
  ];

  receiptcols: any[] = [
    { field: 'paymentrecevieddate', title: 'Payment Received Date' },
    { field: 'paymentMethoed', title: 'Payment Method' },
    { field: 'cardNumber', title: 'Card No' },
    { field: 'recievedBy', title: 'Received By', cellClass: 'justify-center' },
    { field: 'amount', title: 'Amount' },
    { field: 'paymentcreatedon', title: 'Transaction Date' },
    { field: 'paymentnote', title: 'Notes' }
  ];

  filterParams = {
    companyId: '',
    branchId: '',
    StartDate: '',
    EndDate: '',
    transactionType: "-1",
    customerId: []
  };

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService
  ) {
    const today = new Date();
    const sevenDaysEarlier = new Date();
    sevenDaysEarlier.setDate(today.getDate());
    const formatDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`;
    this.Calendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.calendarData = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.DateFilter(this.defaultDate, true);
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userIsExport = Number(localStorage.getItem('userIsExport')) ||0;
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filterParams.companyId = this.selectedCompanyId;
      this.filterParams.branchId = this.selectedBranchId;
      this.getCustomerListByCompanyId();
      this.getCompanyIncomeReport();
      this.onCompanyChange(this.selectedCompanyId);
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.filterParams.companyId = this.selectedCompanyId;
      this.onCompanyChange(this.selectedCompanyId);
      this.getCustomerListByCompanyId();
      this.getCompanyIncomeReport();
    } else {
      this.getCustomerListByCompanyId();
      this.getCompanyIncomeReport();
    }
  }

  ngOnInit(): void {
    // this.getAllCompanyList();
  }

  capitalize(userName: string): string {
    return userName.charAt(0).toUpperCase() + userName.slice(1);
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filterParams['StartDate'] = startDate;
      this.filterParams['EndDate'] = endDate;
    } else if (startDate) {
      this.filterParams['StartDate'] = startDate;
      this.filterParams['EndDate'] = startDate;
    }
  }

  onCompanyChange(companyID: any) {
    this.branchList = [];
    this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
      if (rData.status == "Success" && rData.data?.length > 0) {
        this.branchList = [
          { branchId: 0, branchName: 'All Branches' },
          ...rData.data
        ];
        if (this.userRoleLevel === 5) {
          this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
          this.filterParams.branchId = this.selectedBranchId;
        } else {
          this.selectedBranchId = this.branchList[0].branchId;
          this.filterParams.branchId = this.selectedBranchId;
        }
      } else {
        // this.appService.createToast('No Branch is created for the selected company', 'warning');
        // this.filteredsalesInvoiceListParams.branchId = '';
        // this.branchList = [];
      }
    });
  }

  tabClick(index: any) {
    console.log("-------iiinnndexxxnnnnn-------",index);
    this.itemsLoad = true;
    if (index == 0) {
      this.salesItems = [];
      this.SOSummaryList = [];
      this.temp_SOSummaryList = [];
      this.salesTotalNetAmount = 0;
      this.salesTotalCash = 0;
      this.salesTotalCard = 0;
      this.salesTotalCheque = 0;
      this.salesTotalBank = 0;
      this.salesTotalTap = 0;
      this.service.getTotalSalesByCompanyId(this.filterParams).subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.temp_SOSummaryList = this.SOSummaryList = rData.data.salesOrders.map((salesOrder: any) => {
            const { salesorderTotal, salesorderVAT, salesorderDiscount, salesMarginAmount, salescreatedBy, salesorderCustomer, salesPaymentsDetails } = salesOrder;
            // Convert discount safely
            const discount = salesorderDiscount ? parseFloat(salesorderDiscount) : 0;
            // Calculate net total only once
            const totalNet = parseFloat(salesorderTotal) + parseFloat(salesorderVAT) - discount;
            this.salesTotalNetAmount += totalNet;
            const paymentTotals: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
            let receivedDate = null;
            let type = 0;
            for (const payment of salesPaymentsDetails) {
              const methodId = payment.paymentType?.paymentMethodId as number;
              if (methodId && paymentTotals.hasOwnProperty(methodId)) {
                paymentTotals[methodId] += payment.paymentAmount || 0;
                receivedDate = payment.paymentCreatedOn;
              }
            }
            if (salesPaymentsDetails.length > 0) {
              const leastPaymentDate = salesPaymentsDetails.map((p: { paymentCreatedOn: string | number | Date; }) => new Date(p.paymentCreatedOn)) // Convert to Date objects
                .reduce((minDate: number, currentDate: number) => currentDate < minDate ? currentDate : minDate)
                .toISOString().split("T")[0];
              console.log("------salesOrder?.salesorderApprovedeDate-------",salesOrder?.salesorderApprovedeDate);
              if (salesOrder.salesorderType == 0 && salesOrder?.salesorderApprovedeDate?.split("T")[0] != leastPaymentDate) {
                type = 2;
              }
            }

            this.salesTotalCash += paymentTotals[1];
            this.salesTotalCard += paymentTotals[2];
            this.salesTotalCheque += paymentTotals[3];
            this.salesTotalBank += paymentTotals[4];
            this.salesTotalTap += paymentTotals[5];
            this.salesTotalStripe += paymentTotals[6];
            this.salesTotalAmazon += paymentTotals[7];
            this.salesTotalContra += paymentTotals[8];
            this.salesTotalAdvance += paymentTotals[9];
            return {
              ...salesOrder,
              salesOrderId: salesOrder.salesorderId,
              salesorderrcustomerDisplayName: salesorderCustomer.customerType === 1
                ? this.capitalize(salesorderCustomer.customerCompanyName)
                : this.capitalize(salesorderCustomer.customerContactName),
              salesorderCustomerId: salesorderCustomer.customerId,
              salesorderrTransactionType: type == 2 ? 2 : salesOrder.salesorderType,
              salesorderInvoiceDate: salesOrder.salesorderApprovedeDate,
              salesorderNumber: salesOrder.salesorderNumber || '-',
              salesorderInvoiceNumber: salesOrder.salesorderInvoiceNumber || '-',
              salesorderTotal: parseFloat(salesorderTotal).toFixed(2),
              salesorderVAT: parseFloat(salesorderVAT).toFixed(2),
              salesorderDiscount: discount.toFixed(2),
              salesorderNETAmount: (parseFloat(salesorderTotal) - discount).toFixed(2),
              salesorderTotalNet: totalNet.toFixed(2),
              receivedDate: receivedDate,
              salesGpPercent: ((parseFloat(salesMarginAmount) / (parseFloat(salesorderTotal) - discount)) * 100).toFixed(2),
              type: false,
              salesCreatedBy: salescreatedBy.userName,
              receivedByCash: paymentTotals[1] || "",
              receivedByCard: paymentTotals[2] || "",
              receivedByCheque: paymentTotals[3] || "",
              receivedByBank: paymentTotals[4] || "",
              receivedByTap: paymentTotals[5] || "",
              receivedByStripe: paymentTotals[6] || "",
              receivedByAmazon: paymentTotals[7] || "",
              receivedByContra: paymentTotals[8] || "",
              receivedByAdvance: paymentTotals[9] || "",
            };
          });
          if (rData.data.salesSettlement) {
            rData.data.salesSettlement.map((settlement: any) => {
              const totalByPaymentMethod = settlement.salesettlementPayments.reduce((acc: { [x: string]: any; }, payment: { paymentType: { paymentMethodId: any; }; paymentAmount: any; }) => {
                const methodId = payment.paymentType?.paymentMethodId;
            // const { salesorderTotal, salesorderVAT, salesorderDiscount, salesMarginAmount, salescreatedBy, salesorderCustomer, salesPaymentsDetails } = settlement;

                if (methodId !== undefined) {
                  acc[methodId] = (acc[methodId] || 0) + payment.paymentAmount;
                }
                return acc;
              }, {});
            const paymentTotals1: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
              // const paymentTotals1: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
            // for (const payment of salesPaymentsDetails) {
            //   const methodId = payment.paymentType?.paymentMethodId as number;
            //   if (methodId && paymentTotals.hasOwnProperty(methodId)) {
            //     paymentTotals[methodId] += payment.paymentAmount || 0;
            //     receivedDate = payment.paymentCreatedOn;
            //   }
            // }
            this.salesTotalCash += paymentTotals1[1];
            this.salesTotalCard += paymentTotals1[2];
            this.salesTotalCheque += paymentTotals1[3];
            this.salesTotalBank += paymentTotals1[4];
            this.salesTotalTap += paymentTotals1[5];
            this.salesTotalStripe += paymentTotals1[6];
            this.salesTotalAmazon += paymentTotals1[7];
            this.salesTotalContra += paymentTotals1[8];
            this.salesTotalAdvance += paymentTotals1[9];
            
            console.log("----this.salesTotalAdvance------",this.salesTotalAdvance)
              let receivedDate = null;
              for (const payment of settlement.salesettlementPayments) {
                const methodId = payment.paymentType?.paymentMethodId as number; // Explicitly cast to number
                if (methodId && paymentTotals1.hasOwnProperty(methodId)) {
                  paymentTotals1[methodId] += payment.paymentAmount || 0;
                  receivedDate = payment.paymentCreatedOn;
                }
              }
              let temp = {
                type: 0,
                salesorderInvoiceNumber: "SOS-" + settlement.salesettlementId,
                salesorderrTransactionType: 1,
                salesorderInvoiceDate: settlement.salesettlementCreatedOn,
                salesorderrcustomerDisplayName: settlement.salesettlementCustomer.customerType === 1
                  ? this.capitalize(settlement.salesettlementCustomer.customerCompanyName)
                  : this.capitalize(settlement.salesettlementCustomer.customerContactName),
                salesorderCustomerId: settlement.salesettlementCustomer.customerId,
                salesorderTotalNet: settlement.salesettlementPaidAmount,
                receivedDate: receivedDate,
                receivedByCash: paymentTotals1[1] || "",
                receivedByCard: paymentTotals1[2] || "",
                receivedByCheque: paymentTotals1[3] || "",
                receivedByBank: paymentTotals1[4] || "",
                receivedByTap: paymentTotals1[5] || "",
                receivedByStripe: paymentTotals1[6] || "",
                receivedByAmazon: paymentTotals1[7] || "",
                receivedByContra: paymentTotals1[8] || "",
                receivedByAdvance: paymentTotals1[9] || "",
                salesPaymentsDetails: settlement.salesettlementPayments
              }
              this.SOSummaryList.push(temp);
            });
          }
          rData.data.salesReturns.map((eachreturn: any) => {

            const paymentTotals: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
          // const paymentTotals: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
            let receivedDate = null;
            let type = 0;
            for (const payment of eachreturn.salesReturnPaymentsDetails) {
              const methodId = payment.paymentType?.paymentMethodId as number;
              if (methodId && paymentTotals.hasOwnProperty(methodId)) {
                paymentTotals[methodId] += payment.paymentAmount || 0;
                receivedDate = payment.paymentCreatedOn;
              }
            }
            this.salesTotalCash += (-1)*paymentTotals[1];
            this.salesTotalCard += (-1)*paymentTotals[2];
            this.salesTotalCheque += (-1)*paymentTotals[3];
            this.salesTotalBank += (-1)*paymentTotals[4];
            this.salesTotalTap += (-1)*paymentTotals[5];
            this.salesTotalStripe += (-1)*paymentTotals[6];
            this.salesTotalAmazon += (-1)*paymentTotals[7];
            this.salesTotalContra += (-1)*paymentTotals[8];
            this.salesTotalAdvance += (-1)*paymentTotals[9];
            let temp = {
              type: 1,
              salesReturnInvoiceNumber: eachreturn.salesReturnInvoiceNumber,
              salesorderrTransactionType: 3,
              salesorderInvoiceDate: eachreturn.salesReturnApprovedDate,
              salesorderCustomerId: eachreturn.salesReturnSalesOrder.salesorderCustomer.customerId,
              salesorderrcustomerDisplayName: eachreturn.salesReturnSalesOrder.salesorderCustomer.customerType === 1
                ? this.capitalize(eachreturn.salesReturnSalesOrder.salesorderCustomer.customerCompanyName)
                : this.capitalize(eachreturn.salesReturnSalesOrder.salesorderCustomer.customerContactName),
              salesorderTotalNet: (-1 * (parseFloat(eachreturn.salesReturnTotal) + parseFloat(eachreturn.salesReturnVAT))).toFixed(2),
              receivedDate: eachreturn.salesReturnApprovedDate,
              // receivedByCash: (-1 * (parseFloat(eachreturn.salesReturnTotal) + parseFloat(eachreturn.salesReturnVAT))).toFixed(2),
              receivedByCash: -paymentTotals[1] || "",
              receivedByCard: -paymentTotals[2] || "",
              receivedByCheque: -paymentTotals[3] || "",
              receivedByBank: -paymentTotals[4] || "",
              receivedByTap: -paymentTotals[5] || "",
              receivedByStripe: -paymentTotals[6] || "",
              receivedByAmazon: -paymentTotals[7] || "",
              receivedByContra: -paymentTotals[8] || "",
              receivedByAdvance: -paymentTotals[9] || "",
              salesPaymentsDetails: eachreturn.salesReturnPaymentsDetails
            }
            this.SOSummaryList.push(temp);
          });
          this.temp_SOSummaryList = this.SOSummaryList;
          this.itemsLoad = false;
          this.calculateTotal();
        } else {
          this.itemsLoad = false;
        }
      });
    } else if (index == "Bank Transfer") {
      this.SOSummaryList = this.temp_SOSummaryList.filter(item => item.receivedByBank !== "");
      this.itemsLoad = false;
    } else if (index == "Card") {
      this.SOSummaryList = this.temp_SOSummaryList.filter(item => item.receivedByCard !== "");
      this.itemsLoad = false;
    } else if (index == "Cash") {
      this.SOSummaryList = this.temp_SOSummaryList.filter(item => item.receivedByCash !== "");
      this.itemsLoad = false;
    } else if (index == "TAP") {
      this.SOSummaryList = this.temp_SOSummaryList.filter(item => item.receivedByTap !== "");
      this.itemsLoad = false;
    } else if (index == "Cheque") {
      this.SOSummaryList = this.temp_SOSummaryList.filter(item => item.receivedByCheque !== "");
      this.itemsLoad = false;
    } else if (index == "Advance") {
      this.SOSummaryList = this.temp_SOSummaryList.filter(item => item.receivedByAdvance !== "");
      this.itemsLoad = false;
    } else if (index == "Contra Entry") {
      this.SOSummaryList = this.temp_SOSummaryList.filter(item => item.receivedByContra !== "");
      this.itemsLoad = false;
    } else if (index == "Stripe") {
      this.SOSummaryList = this.temp_SOSummaryList.filter(item => item.receivedByStripe !== "");
      this.itemsLoad = false;
    } else if (index == "Amazon") {
      this.SOSummaryList = this.temp_SOSummaryList.filter(item => item.receivedByAmazon !== "");
      this.itemsLoad = false;
    }
    this.calculateTotal();
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        if (this.userRoleLevel == 5) {
          this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
          this.filterParams.companyId = this.selectedCompanyId;
        } else {
          this.selectedCompanyId = this.companyList[0].companyId;
          this.filterParams.companyId = this.companyList[0].companyId;
        }
        this.getCustomerListByCompanyId();
        this.getCompanyIncomeReport();
      }
    });
  }

  getCustomerListByCompanyId() {
    this.service.getCustomerListByCompanyId({ 'companyId': this.filterParams.companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.customerList = rData.data.map((customer: any) => {
          return {
            ...customer,
            customerDisplayName: customer.customerType == 1
              ? this.capitalize(customer.customerCompanyName)
              : this.capitalize(customer.customerContactName),
          }
        });
      }
    });
  }

  calculateTotal() {
    this.salesTotalNetAmount = 0;
    this.salesTotalCash = 0;
    this.salesTotalCard = 0;
    this.salesTotalCheque = 0;
    this.salesTotalBank = 0;
    this.salesTotalTap = 0;
    this.SOSummaryList.map((salesOrder: any) => {
      const { salesorderTotalNet, salesorderVAT, salesorderDiscount, salesMarginAmount, salescreatedBy, salesorderCustomer, salesPaymentsDetails } = salesOrder;
      const discount = salesorderDiscount ? parseFloat(salesorderDiscount) : 0;
      this.salesTotalNetAmount = this.salesTotalNetAmount + parseFloat(salesorderTotalNet);
      const paymentTotals: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      if (salesPaymentsDetails) {
        for (const payment of salesPaymentsDetails) {
          const methodId = payment.paymentType?.paymentMethodId as number;
          if (methodId && paymentTotals.hasOwnProperty(methodId)) {
            paymentTotals[methodId] += payment.paymentAmount || 0;
          }
        }
      }
      if(salesOrder.salesorderrTransactionType!=3){
        this.salesTotalCash += paymentTotals[1];
        this.salesTotalCard += paymentTotals[2];
        this.salesTotalCheque += paymentTotals[3];
        this.salesTotalBank += paymentTotals[4];
        this.salesTotalTap += paymentTotals[5];
      }else{
            this.salesTotalCash += (-1)*paymentTotals[1];
            this.salesTotalCard += (-1)*paymentTotals[2];
            this.salesTotalCheque += (-1)*paymentTotals[3];
            this.salesTotalBank += (-1)*paymentTotals[4];
            this.salesTotalTap += (-1)*paymentTotals[5];
      }
      // if (salesOrder.salesorderrTransactionType == 3) {
      //   this.salesTotalCash = this.salesTotalCash + parseFloat(salesorderTotalNet);
      // }
    });
  }

  getCompanyIncomeReport() {
    this.SOSummaryList = [];
    this.filterParams.transactionType = "-1";
    this.service.getCompanyIncomeReport(this.filterParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.itemsLoad = false;
        this.incomeData = rData.data;
        this.totalreceived = rData.data.reduce((acc: number, control: { paymentAmount: string; }) => {
          return acc + parseFloat(control.paymentAmount);
        }, 0);
        this.tabClick(0);
      } else {
        this.incomeData = [];
        this.itemsLoad = false;
        this.totalreceived =0.00;
              this.salesItems = [];
      this.SOSummaryList = [];
      this.temp_SOSummaryList = [];
      this.salesTotalNetAmount = 0;
      this.salesTotalCash = 0;
      this.salesTotalCard = 0;
      this.salesTotalCheque = 0;
      this.salesTotalBank = 0;
      this.salesTotalTap = 0;
      }
    });
  }

  // onTransactionChange() {
  //   this.itemsLoad = true;
  //   console.log("this.temp_SOSummaryList",this.temp_SOSummaryList);
  //   this.onCustomerChange();
  //   // if(this.filterParams.transactionType=="1"){
  //   //   this.DateFilter(this.defaultDate, true);
  //   //   this.getCompanyIncomeReport();
  //   // }else if(this.filterParams.transactionType=="2"){
  //   //   this.itemsLoad = false;
  //   // }else{
  //   //   this.itemsLoad = false;
  //   // }
  //   if (this.filterParams.transactionType != "-1") {
  //     this.SOSummaryList = this.temp_SOSummaryList.filter(item => item.salesorderrTransactionType == this.filterParams.transactionType);
  //     this.calculateTotal();
  //     this.itemsLoad = false;
  //   } else {
  //     this.SOSummaryList = this.temp_SOSummaryList;
  //     this.calculateTotal();
  //     this.onCustomerChange();
  //     this.itemsLoad = false;
  //   }
  // }

  // onCustomerChange(){
  //   console.log("here",this.filterParams.customerId);
  //   this.itemsLoad = true;
  //   if((this.filterParams.customerId)&&(this.filterParams.customerId.length)>0){
  //     const customerIds = (this.filterParams.customerId as { customerId: number }[]).map(obj => obj.customerId);
  //     this.SOSummaryList = this.temp_SOSummaryList.filter(item =>
  //       customerIds.includes(item.salesorderCustomerId)
  //     );
  //   }else{
  //     this.SOSummaryList = this.temp_SOSummaryList;
  //   }
  //   if (this.filterParams.transactionType != "-1") {
  //     this.SOSummaryList = this.SOSummaryList.filter(item => item.salesorderrTransactionType == this.filterParams.transactionType);
  //     this.calculateTotal();
  //   }
  //   this.itemsLoad = false;
  // }

  filterValues() {
    this.itemsLoad = true;
    this.SOSummaryList = this.temp_SOSummaryList;
    if ((this.filterParams.customerId) && (this.filterParams.customerId.length) > 0) {
      const customerIds = (this.filterParams.customerId as { customerId: number }[]).map(obj => obj.customerId);
      this.SOSummaryList = this.temp_SOSummaryList.filter(item =>
        customerIds.includes(item.salesorderCustomerId)
      );
      this.calculateTotal();
    }
    if (this.filterParams.transactionType != "-1") {
      this.SOSummaryList = this.SOSummaryList.filter(item => item.salesorderrTransactionType == this.filterParams.transactionType);
      this.calculateTotal();
    }
    this.itemsLoad = false;
  }

  viewPaymentDetails(eachData: any) {
    this.paymentDetails = eachData.salesPaymentsDetails.map((reciept: any) => {
      return {
        ...reciept,
        paymentcreatedon: this.formatDate(reciept.paymentCreatedOn),
        paymentnote: reciept.paymentNote ? reciept.paymentNote : '-',
        paymentMethoed: this.toUpperCase(reciept.paymentType.paymentMethodName),
        paymentrecevieddate: reciept.paymentDate ? this.formatDate(reciept.paymentDate) : '-',
        recievedBy: (reciept.paymentReceivedBy) ? this.toUpperCase(reciept.paymentReceivedBy.userName) : '-',
        bankName: reciept.paymentBankName ? this.toUpperCase(reciept.paymentBankName) : '-',
        cardNumber: reciept.paymentCardNumber ? this.toUpperCase(reciept.paymentCardNumber) : '-',
        cardName: reciept.paymentCardName ? this.toUpperCase(reciept.paymentCardName) : '-',
        chequeNumber: reciept.paymentChequeNumber ? this.toUpperCase(reciept.paymentChequeNumber) : '-',
        transactionNumber: reciept.paymentTransactionNumber ? this.toUpperCase(reciept.paymentTransactionNumber) : '-',
        referenceNumber: reciept.paymentReferenceNumber ? reciept.paymentReferenceNumber : '-',
        chequeDate: reciept.paymentExpiryDate ? this.formatDate(reciept.paymentExpiryDate) : '-',
        amount: (reciept.paymentAmount).toFixed(2),
      };
    });
    this.paymentDetailsModal.open();
  }

  exportToExcel() {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Receipt List');
    worksheet.mergeCells('A1:A2');
    worksheet.getCell('A1').value = 'Transaction Date';
    worksheet.mergeCells('B1:B2');
    worksheet.getCell('B1').value = 'Inv No#';
    worksheet.mergeCells('C1:C2');
    worksheet.getCell('C1').value = 'Voucher Type';
    worksheet.mergeCells('D1:D2');
    worksheet.getCell('D1').value = 'Inv Date';
    worksheet.mergeCells('E1:E2');
    worksheet.getCell('E1').value = 'Customer';
    worksheet.mergeCells('F1:F2');
    worksheet.getCell('F1').value = 'Total Amt';
    worksheet.mergeCells('G1:J1');
    worksheet.getCell('G1').value = 'Cash';
    worksheet.mergeCells('K1:N1');
    worksheet.getCell('K1').value = 'Card';
    worksheet.mergeCells('O1:R1');
    worksheet.getCell('O1').value = 'Cheque';
    worksheet.mergeCells('S1:V1');
    worksheet.getCell('S1').value = 'Bank Transfer';
    worksheet.mergeCells('W1:Z1');
    worksheet.getCell('W1').value = 'Tap';
    const headerRow2 = worksheet.getRow(2);
    [
      'Amount', 'Rcvd By', 'Rcvd Date', 'Notes',
      'Amount', 'Rcvd By', 'Rcvd Date', 'Notes',
      'Amount', 'Rcvd By', 'Rcvd Date', 'Notes',
      'Amount', 'Rcvd By', 'Rcvd Date', 'Notes',
      'Amount', 'Rcvd By', 'Rcvd Date', 'Notes',
    ].forEach((text, index) => {
      headerRow2.getCell(index + 7).value = text;
    });
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(2).font = { bold: true };
    worksheet.getRow(1).alignment = { horizontal: 'center' };
    worksheet.getRow(2).alignment = { horizontal: 'center' };
    worksheet.columns = Array.from({ length: 26 }, () => ({ width: 25 }));
    let currentRow = 3;
    this.SOSummaryList.forEach(row => {
      const formatDate = (dateStr: string): string =>
        dateStr ? new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
      const formatPaymentDate = (dateStr: string): string => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return `${String(date.getDate()).padStart(2, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${date.getFullYear()}`;
      };
      const getDetails = (methodId: number) => {
        const payments = row.salesPaymentsDetails?.filter((p: any) => p.paymentType?.paymentMethodId === methodId) || [];
        const grouped: string[][] = payments.map((p: any) => [
          p.paymentAmount?.toFixed(2) || '',
          p.paymentReceivedBy?.userName || '',
          formatPaymentDate(p.paymentDate),
          p.paymentNote || ''
        ]);
        const joinWithSeparator = (index: number) =>
          grouped.map(g => g[index]).join('\n---------------------------------\n');
        return [
          joinWithSeparator(0),
          joinWithSeparator(1),
          joinWithSeparator(2),
          joinWithSeparator(3),
        ];
      };
      const getTapDetails = () => {
        const payments = row.salesPaymentsDetails?.filter((p: any) => ![1, 2, 3, 4].includes(p.paymentType?.paymentMethodId)) || [];
        const amounts: string[] = [], receivedBys: string[] = [], dates: string[] = [], notes: string[] = [];

        payments.forEach((p: { paymentAmount: number; paymentReceivedBy: { userName: any; }; paymentDate: string; paymentNote: any; }) => {
          amounts.push(p.paymentAmount?.toFixed(2) || '');
          receivedBys.push(p.paymentReceivedBy?.userName || '');
          dates.push(formatPaymentDate(p.paymentDate));
          notes.push(p.paymentNote || '');
        });
        return [
          amounts.join('\n'),
          receivedBys.join('\n'),
          dates.join('\n'),
          notes.join('\n')
        ];
      };
      const cash = getDetails(1);
      const card = getDetails(2);
      const cheque = getDetails(3);
      const bank = getDetails(4);
      const tap = getTapDetails();
      const data = [
        formatDate(row.receivedDate),
        row.salesorderInvoiceNumber || '',
        (() => {
          switch (row.salesorderrTransactionType) {
            case 0: return 'CASH SETTLEMENT';
            case 1: return 'CREDIT SETTLEMENT';
            case 2: return 'NON-CREDIT SETTLEMENT';
            case 3: return 'CASH RETURN';
            default: return 'UNKNOWN';
          }
        })(),
        formatDate(row.salesorderInvoiceDate),
        row.salesorderrcustomerDisplayName || '',
        Number(row.salesorderTotalNet || 0).toFixed(2),
        ...cash,
        ...card,
        ...cheque,
        ...bank,
        ...tap
      ];
      const newRow = worksheet.addRow(data);
      for (let i = 1; i <= data.length; i++) {
        newRow.getCell(i).alignment = {
          horizontal: 'center',
          vertical: 'middle',
          wrapText: true
        };
      }
      if (row.type) {
        newRow.getCell(3).font = { color: { argb: 'FF0000' }, bold: true };
      }
      currentRow++;
    });
    workbook.xlsx.writeBuffer().then((data) => {
      const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, 'income_report.xlsx');
    });
  }
}
