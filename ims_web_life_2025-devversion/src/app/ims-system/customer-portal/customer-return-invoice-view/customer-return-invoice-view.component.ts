import { Component, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { CustomerPortalService } from 'src/app/service/customer-portal.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-customer-return-invoice-view',
  templateUrl: './customer-return-invoice-view.component.html',
  styleUrls: ['./customer-return-invoice-view.component.css']
})
export class CustomerReturnInvoiceViewComponent {

      @ViewChild('ItemHistoryModal') ItemHistoryModal!: ModalComponent;
      @ViewChild('ReceiptPaymentMethodModal') ReceiptPaymentMethodModal!: ModalComponent;
      salesReturnId: any;
      vat: any;
      salesReturnDetails: any = [];
      salesReturnSalesOrder: any;
      salesReturnTotalAmount: any = 0.0;
      salesReturnTotalVat: any = 0.0;
      salesNetAmount: any = 0.0;
      salesDetailsFlag: boolean = false;
      selectedItemHistory: any = [];
      selectedItemTotalVat: any = 0.0;
      selectedItemTotalAmount: any = 0.0;
      selectedItemTotalNetAmount: any = 0.0;
      salesReturnStatus: any = 0;
      salesReturnForm!: FormGroup;
      search = '';
      isPrint: boolean = false;
      shippingAddress: string = '';
      paymentMethodsList: any[] = [];
      paymentForm!: FormGroup;
      isSubmitParams = false;
      userList: any[] = [];
      bankList: any[] = [];
      minDate!: string;
      maxDate!: string;
      tableData: any[] = [];
      isload: boolean = false;
      pmethod = '';
      paymentMethod: any;
      recieptDetails: any = [];
      isDownload: boolean = false;
      companyId: string = '0';
  
      cols = [
          { field: 'salesReturnNumber', title: 'Sales Return No:' },
          { field: 'itemasterNumber', title: 'Part No:' },
          { field: 'brandName', title: 'Brand' },
          { field: 'attributevalueContent', title: 'Type' },
          { field: 'salesReturnDate', title: 'SO Date' },
          { field: 'salesItemQuantity', title: 'Sale Qty' },
          { field: 'salesItemUnitcost', title: 'Total Cost' },
          { field: 'salesnItemVAT', title: 'Total VAT' },
          { field: 'salesReturnItemQuantity', title: 'Return Qty' },
          { field: 'salesReturnItemUnitcost', title: 'Return Cost' },
          { field: 'salesReturnItemVAT', title: 'Return VAT' },
      ];
  
      paymentcols: any[] = [
          { field: 'salesSettlement', title: 'Receipt#' },
          { field: 'paymentcreatedon', title: 'Transaction Date' },
          { field: 'paymentMethoed', title: 'Payment Method' },
          { field: 'cardNumber', title: 'Card No' },
          { field: 'chequeNumber', title: 'Cheque No' },
          { field: 'chequeDate', title: 'Cheque Date' },
          { field: 'bankName', title: 'Bank Name' },
          { field: 'recievedBy', title: 'Received By', cellClass: 'justify-center' },
          { field: 'amount', title: 'Amount' },
          { field: 'paymentrecevieddate', title: 'Payment Received Date' },
          { field: 'paymentnote', title: 'Notes' },
      ];
  
      constructor(
          public fb: FormBuilder,
          private service: PostAuthService,
          private customerservice: CustomerPortalService,
          public itemasterService: ItemMasterService,
          private route: ActivatedRoute,
          private appService: AppService,
          private router: Router
      ) {
          this.paymentForm = this.fb.group({
              paymentId: [null],
              paymentCustomer: [Object, Validators.required],
              paymentSalesId: [Object, Validators.required],
              paymentTransactionNumber: [''],
              paymentCardNumber: [''],
              paymentCardName: [''],
              paymentReferenceNumber: [''],
              paymentDate: [new Date(), Validators.required],
              paymentNote: [''],
              paymentAmount: [null, [Validators.required, Validators.min(0)]],
              paymentBranch: [null, Validators.required],
              paymentType: [Object, Validators.required],
              paymentTypeName: [''],
              paymentMethod: ['', Validators.required],
              receiverId: ['', Validators.required],
              receiverName: [''],
              paymentReceivedBy: [Object],
              paymentChequeNumber: [''],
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
              paymentData: this.fb.array([]),
              discount: [0],
          });
          this.salesReturnForm = this.fb.group({
              salesReturnId: [''],
              salesReturnNumber: [''],
              salesReturnInvoiceNumber: [''],
              salesReturnSalesOrder: [Object],
              salesReturnBranch: [Object],
              salesReturnItems: this.fb.array([]),
              salesReturnDate: [''],
              salesReturnStatus: [''],
              salesReturnSettlementStatus: [''],
              salesorderType: [''],
              salesReturnApprovedBy: [Object],
              salesReturnNote: [''],
              salesReturnRejectReason: [''],
              salesReturnTotal: [''],
              salesReturnVAT: [''],
              salescreatedBy: [Object],
              salesReturnCreatedOn: [''],
              salesMarginAmount: [''],
              salesReturnApprovedDate: [''],
              salesReturnUpdatedBy: [false],
              salesReturnUpdatedOn: [''],
              salesReturndeleteFlag: [''],
              isItemNumberAllowed: [false],
              isBrandAllowed: [false],
              isItemTypeAllowed: [false],
              customerName: [''],
              customer: [Object],
              advanceFlag:[false]
          });
          this.createSalesOrderReturnRow();
      }
  
      ngOnInit(): void {
          this.route.queryParams.subscribe((params) => {
              this.salesReturnId = Number(atob(atob(params['param'])));
          });
          if (this.salesReturnId != 0) {
              this.getSalesReturnDetailsById();
          }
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
  
      preventInvalidInput(event: KeyboardEvent) {
          const invalidChars = ['e', 'E', '+', '-'];
          if (invalidChars.includes(event.key)) {
              event.preventDefault();
          }
      }
  
      get salesReturnItems(): FormArray {
          return this.salesReturnForm.get('salesReturnItems') as FormArray;
      }
  
      toggleSettingsCheckbox(controlName: string, event: Event): void {
          const isChecked = (event.target as HTMLInputElement).checked;
          this.salesReturnForm.patchValue({
              [controlName]: isChecked,
          });
      }
  
      printView(): void {
          this.isPrint = true;
          const printSettings = {
              companyId: this.companyId,
              orderId: this.salesReturnId,
              printType: 0,
              isitemNumberFlag: this.salesReturnForm.value.isItemNumberAllowed,
              isbrandFlag: this.salesReturnForm.value.isBrandAllowed,
              isitemTypeFlag: this.salesReturnForm.value.isItemTypeAllowed,
          };
          this.service.saleOrderReturnPrint(printSettings).subscribe((response: any) => {
              this.isPrint = false
              const blob = response.body || response;
              const contentDisposition = response.headers?.get('Content-Disposition') || '';
              let fileName = this.salesReturnForm.value.salesReturnInvoiceNumber
                  ? `S-RTN-${this.salesReturnForm.value.salesReturnInvoiceNumber.toUpperCase()}.pdf`
                  : `S-RTN-${this.salesReturnForm.value.salesReturnInvoiceNumber.toUpperCase()}.pdf`;
              const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
              if (fileNameMatch && fileNameMatch[1]) {
                  fileName = fileNameMatch[1];
              }
              const url = window.URL.createObjectURL(blob);
              const pdfWindow = window.open(url, '_blank');
              if (pdfWindow) {
                  this.isPrint = false;
                  pdfWindow.onload = () => {
                      pdfWindow.print();
                  };
              }
              const link = document.createElement('a');
              link.href = url;
              link.download = fileName;
              link.style.display = 'none';
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              window.URL.revokeObjectURL(url);
          });
      };
  
      downloadView(): void {
          this.isDownload = true
          const printSettings = {
              companyId: this.companyId,
              orderId: this.salesReturnId,
              printType: 1,
              isitemNumberFlag: this.salesReturnForm.value.isItemNumberAllowed,
              isbrandFlag: this.salesReturnForm.value.isBrandAllowed,
              isitemTypeFlag: this.salesReturnForm.value.isItemTypeAllowed,
          };
          this.service.saleOrderReturnPrint(printSettings).subscribe((blob) => {
              this.isDownload = false
              const fileName = `S-RTN-${this.salesReturnForm.value.salesReturnInvoiceNumber}.pdf`;
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = fileName;
              a.click();
              window.URL.revokeObjectURL(url);
          });
      }
  
      createSalesOrderReturnRow(): FormGroup {
          return this.fb.group({
              salesReturnItemId: [''],
              salesReturnDate: [''],
              salesReturnItemsId: [''],
              salesItemReturnedQuantity: [''],
              salesReturnItemQuantity: [''],
              salesReturnItemUnitcost: [''],
              salesReturnItemVAT: [''],
              salesReturnItemAveragetcost: [''],
              salesReturnItemCreatedBy: [''],
              salesReturnItemCreatedOn: [''],
              returnitemName: [''],
              salesReturnItemNameView: [''],
          });
      }
  
      getTaxingSchemeBycompanyId($event: any) {
          this.service.get_taxing_scheme_by_company({ companyId: $event }).subscribe((rData: any) => {
              if (rData.status == 'Success') {
                  this.vat = parseFloat(rData.data.taxingRate);
              }
          });
      }
  
      getSalesReturnDetailsById() {
          let data = {
              salesReturnId: this.salesReturnId,
          };
          this.customerservice.getSalesOrderReturnDetailsById(data).subscribe((rData: any) => {
              if (rData.status === 'Success') {
                  this.salesReturnForm.patchValue({
                      salesReturnId: rData.data.salesReturnId,
                      salesReturnNumber: rData.data.salesReturnNumber,
                      salesReturnInvoiceNumber: rData.data.salesReturnInvoiceNumber,
                      salesReturnSalesOrder: rData.data.salesReturnSalesOrder,
                      salesorderType: rData.data.salesReturnSalesOrder.salesorderType,
                      salesReturnBranch: rData.data.salesReturnSalesOrder.salesorderBranch,
                      salesReturnDate: rData.data.salesReturnDate,
                      salesReturnStatus: rData.data.salesReturnStatus,
                      salesReturnSettlementStatus: rData.data.salesReturnSettlementStatus,
                      salesReturnApprovedBy: rData.data.salesReturnApprovedBy,
                      salesReturnNote: rData.data.salesReturnNote,
                      salesReturnRejectReason: rData.data.salesReturnRejectReason,
                      salesReturnTotal: rData.data.salesReturnTotal,
                      salesReturnVAT: rData.data.salesReturnVAT,
                      salescreatedBy: rData.data.salescreatedBy,
                      salesReturnCreatedOn: rData.data.salesReturnCreatedOn,
                      salesMarginAmount: rData.data.salesMarginAmount,
                      salesReturnApprovedDate: rData.data.salesReturnApprovedDate,
                      salesReturnUpdatedBy: rData.data.salesReturnUpdatedBy,
                      salesReturnUpdatedOn: rData.data.salesReturnUpdatedOn,
                      salesReturndeleteFlag: rData.data.salesReturndeleteFlag,
                      customerName:
                          rData.data.salesReturnSalesOrder.salesorderCustomer.customerType == 1
                              ? rData.data.salesReturnSalesOrder.salesorderCustomer.customerCompanyName
                              : rData.data.salesReturnSalesOrder.salesorderCustomer.customerContactName,
                      customer: rData.data.salesReturnSalesOrder.salesorderCustomer,
                      advanceFlag:rData.data.advanceFlag
                  });
                  const salesReturnItemsArray = this.salesReturnForm.get('salesReturnItems') as FormArray;
                  rData.data.salesReturnItems.forEach((item: any, index: number) => {
                      salesReturnItemsArray.push(
                          this.fb.group({
                              salesReturnItemId: [item.salesReturnItemId],
                              salesReturnDate: [item.salesReturnDate],
                              salesReturnItemsId: [item.salesReturnItemsId],
                              salesItemReturnedQuantity: [item.salesItemReturnedQuantity],
                              salesReturnItemQuantity: [item.salesReturnItemQuantity],
                              salesReturnItemUnitcost: [item.salesReturnItemUnitcost],
                              salesReturnItemVAT: [item.salesReturnItemVAT],
                              salesReturnItemAveragetcost: [item.salesReturnItemAveragetcost],
                              salesReturnItemCreatedBy: [item.salesReturnItemCreatedBy],
                              salesReturnItemCreatedOn: [item.salesReturnItemCreatedOn],
                              itemasterNumber: [item.salesReturnItemsId.itemMaster.itemasterNumber],
                              brandName: [item.salesReturnItemsId.itemMaster.itemasterBrandId.brandName],
                              itemType: [item.salesReturnItemsId.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueContent],
                              amount: [item.salesReturnItemUnitcost + item.salesReturnItemVAT],
                              returnitemName: [item.salesReturnItemsId.itemMaster.itemasterName],
                              salesReturnItemNameView: [
                                  item.salesReturnItemsId.itemMaster.itemasterNumber + '-' + this.toUpperCase(item.salesReturnItemsId.itemMaster.itemasterName),
                              ],
                          })
                      );
                      this.salesReturnTotalAmount = this.salesReturnTotalAmount + item.salesReturnItemUnitcost;
                      this.salesReturnTotalVat = this.salesReturnTotalVat + item.salesReturnItemVAT;
                  });
                  this.companyId = rData.data.salesReturnSalesOrder?.salesorderCompany?.companyId;
                  this.salesReturnDetails = rData.data;
                  this.salesReturnSalesOrder = rData.data.salesReturnSalesOrder;
                  this.getTaxingSchemeBycompanyId(this.salesReturnSalesOrder.salesorderCompany.companyId);
                  this.salesReturnId = rData.data.salesReturnId;
                  // this.salesReturnItems = rData.data.salesReturnItems;
                  this.salesReturnStatus = rData.data.salesReturnStatus;
                  this.salesReturnTotalAmount = parseFloat(this.salesReturnTotalAmount).toFixed(2);
                  this.salesReturnTotalVat = parseFloat(this.salesReturnTotalVat).toFixed(2);
                  this.salesNetAmount = Number(this.salesReturnTotalAmount) + Number(this.salesReturnTotalVat);
                  this.salesNetAmount = parseFloat(this.salesNetAmount).toFixed(2);
                  this.salesDetailsFlag = true;
                  const address = this.salesReturnForm.value.customer.customerAddress.find(
                      (addr: { custAddressPrimary: string }) => addr.custAddressPrimary == '1'
                  );
                  if (address) {
                      this.shippingAddress = `
            ${address.custAddressBuildingName ? address.custAddressBuildingName + ',' : ''}
            ${address.custAddressStreetName ? address.custAddressStreetName + ',' : ''}
            ${address.custAddressLandMark ? address.custAddressLandMark + ',' : ''} 
            ${address.custAddressCity?.cityName || ' - '} ,
            ${address.custAddressCity?.cityState?.stateName || ' - '},
            ${address.custAddressCity?.cityState?.stateCountry?.countryName || ' - '}
            `.trim();
                  } else {
                      this.shippingAddress = 'Address not available';
                  }
                  if (this.salesReturnForm.value.salesReturnSettlementStatus == 1) {
                      this.getReceiptDetails();
                  }
              }
          });
      }
  
      getReceiptDetails() {
          this.service.getReceiptDetailsBysalesReturnId({ salesReturnId: this.salesReturnId }).subscribe((rData: any) => {
              if (rData.status == 'Success') {
                  this.recieptDetails = rData.data.map((receipt: any) => {
                      return {
                          ...receipt,
                          salesSettlement: "SOS-" + receipt.paymentSalesSettlementId?.salesettlementId,
                          paymentcreatedon: this.formatDate(receipt.paymentCreatedOn),
                          paymentnote: receipt.paymentNote ? receipt.paymentNote : '-',
                          paymentMethoed: this.toUpperCase(receipt.paymentType.paymentMethodName),
                          paymentrecevieddate: receipt.paymentDate ? this.formatDate(receipt.paymentDate) : '-',
                          recievedBy: receipt.paymentReceivedBy ? this.toUpperCase(receipt.paymentReceivedBy.userName) : '-',
                          bankName: receipt.paymentBank ? this.toUpperCase(receipt.paymentBank.bankName) : '-',
                          cardNumber: receipt.paymentCardNumber ? this.toUpperCase(receipt.paymentCardNumber) : '-',
                          cardName: receipt.paymentCardName ? this.toUpperCase(receipt.paymentCardName) : '-',
                          chequeNumber: receipt.paymentChequeNumber ? this.toUpperCase(receipt.paymentChequeNumber) : '-',
                          transactionNumber: receipt.paymentTransactionNumber ? this.toUpperCase(receipt.paymentTransactionNumber) : '-',
                          referenceNumber: receipt.paymentReferenceNumber ? receipt.paymentReferenceNumber : '-',
                          chequeDate: receipt.paymentExpiryDate ? this.formatDate(receipt.paymentExpiryDate) : '-',
                          amount: receipt.paymentAmount.toFixed(2),
                      };
                  });
              }
          });
      }
  
      viewItemDetail(item: any) {
          this.selectedItemHistory = [];
          let data = {
              iteminventoryId: item.value.salesReturnItemsId.iteminventoryId,
              salesorderId: this.salesReturnId,
          };
          this.service.getSalesorderItemReturnHistory(data).subscribe((rData: any) => {
              if (rData.status === 'Success') {
                  this.selectedItemHistory = rData.data.map((itemHistory: any) => {
                      this.selectedItemTotalVat = (Number(this.selectedItemTotalVat) + Number(itemHistory.salesReturnItemVAT)).toFixed(2);
                      this.selectedItemTotalAmount = (Number(this.selectedItemTotalAmount) + Number(itemHistory.salesReturnItemUnitcost)).toFixed(2);
                      return {
                          ...itemHistory,
                          salesReturnId: itemHistory.salesReturnItems.salesReturnId,
                          salesReturnNumber: this.toUpperCase(itemHistory.salesReturnItems.salesReturnNumber),
                          itemasterNumber: this.toUpperCase(itemHistory.salesReturnItemsId.itemMaster.itemasterNumber),
                          brandName: this.toUpperCase(itemHistory.salesReturnItemsId.itemMaster.itemasterBrandId.brandName),
                          attributevalueContent: this.toUpperCase(
                              itemHistory.salesReturnItemsId.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueContent
                          ),
                          salesItemQuantity: parseFloat(itemHistory.salesItemQuantity).toFixed(2),
                          salesItemUnitcost: (itemHistory.salesItemUnitcost * itemHistory.salesItemQuantity).toFixed(2),
                          salesnItemVAT: parseFloat(itemHistory.salesnItemVAT).toFixed(2),
                          salesReturnItemQuantity: itemHistory.salesReturnItemQuantity
                              ? parseFloat(itemHistory.salesReturnItemQuantity).toFixed(2)
                              : (0).toFixed(2),
                          salesReturnItemUnitcost: itemHistory.salesReturnItemUnitcost
                              ? parseFloat(itemHistory.salesReturnItemUnitcost).toFixed(2)
                              : (0).toFixed(2),
                          salesReturnItemVAT: itemHistory.salesReturnItemVAT ? parseFloat(itemHistory.salesReturnItemVAT).toFixed(2) : (0).toFixed(2),
                          salesReturnDate: this.formatDate(itemHistory.salesReturnDate),
                      };
                  });
                  this.selectedItemTotalNetAmount = (Number(this.selectedItemTotalVat) + Number(this.selectedItemTotalAmount)).toFixed(2);
                  this.ItemHistoryModal.open();
              } else {
              }
          });
      }
  
      updateSalesOrderReturn() {
          this.service.updateSalesOrderReturn(this.salesReturnForm.value).subscribe((salesData: any) => {
              if (salesData.status === 'Success') {
                  this.router.navigate(['/access-module/sales/sales-return-list']);
                  this.appService.createToast('Sales Order Return Send to Admin Approval Successfully', 'success');
              } else if (salesData.statusCode === 1008) {
                  this.appService.createToast('Enter Required field', 'error');
              }
          });
      }
  
      generateReceipt() {
          this.service.payment_method_list().subscribe((rData: any) => {
              if (rData.status == 'Success') {
                  if(this.salesReturnForm.value.advanceFlag==true){
                      this.paymentMethodsList = rData.data.slice(0, -1);
                  console.log("-this.paymentMethodsList---",this.paymentMethodsList);
                  }else{
                  this.paymentMethodsList = rData.data;
                  }
              } else {
              }
          });
          this.paymentForm.patchValue({
              paymentCustomer: this.salesReturnForm.value.customer,
              paymentSalesReturnId: this.salesReturnForm.value,
              paymentAmount: (this.salesReturnForm.value.salesReturnTotal + this.salesReturnForm.value.salesReturnVAT).toFixed(2),
              paymentBranch: this.salesReturnForm.value.salesReturnBranch,
          });
          this.ReceiptPaymentMethodModal.open();
      }
  
      onBankChange(data: any) {
          console.log(data);
          this.paymentForm.patchValue({
              paymentBank: data,
          });
      }
  
      onChangeReceiver(event: any) {
          this.paymentForm.patchValue({
              paymentReceivedBy: event,
              receiverId: event.userId,
          });
      }
  
      removePaymentRow(i: any) {
          this.tableData.splice(i, 1);
          this.paymentData.removeAt(i);
      }
  
      get totalAmount(): number {
          return this.tableData.reduce((sum, row) => sum + row.amount, 0);
      }
  
      get paymentData(): FormArray {
          return this.paymentForm.get('paymentData') as FormArray;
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
          if (this.paymentForm.get('paymentAmount')?.value) {
              let totalpaying = 0.0;
              if (this.tableData.length > 0) {
                  totalpaying = this.tableData.reduce((acc, control) => {
                      return acc + parseFloat(control.amount);
                  }, 0);
              }
              totalpaying = totalpaying + parseFloat(this.paymentForm.get('paymentAmount')?.value);
              let soTotal = ((this.salesReturnForm.value.salesReturnTotal || 0) + (this.salesReturnForm.value.salesReturnVAT || 0)).toFixed(2);
              if (totalpaying > parseFloat(soTotal)) {
                  this.appService.createToast('Enter a valid amount', 'warning');
                  return;
              } else {
                  const row = {
                      paymentMethod: this.getPaymentMethodName(this.paymentForm.get('paymentMethod')?.value),
                      receiverName: this.getReceiverName(this.paymentForm.get('receiverId')?.value),
                      bankName: this.paymentForm.get('paymentBank')?.value || null,
                      cardNumber: this.paymentForm.get('paymentCardNumber')?.value || '',
                      cardName: this.paymentForm.get('paymentCardName')?.value || '',
                      referenceNumber: this.paymentForm.get('paymentReferenceNumber')?.value || '',
                      chequeNumber: this.paymentForm.get('paymentChequeNumber')?.value || '',
                      transactionNumber: this.paymentForm.get('paymentTransactionNumber')?.value || '',
                      chequeDate: this.paymentForm.get('paymentExpiryDate')?.value || '',
                      amount: this.paymentForm.get('paymentAmount')?.value || '',
                  };
                  this.tableData.push(row);
                  const selectedMethod = this.paymentMethodsList.find((method) => method.paymentMethodId === this.paymentForm.get('paymentMethod')?.value);
                  const ReceiverDetails = this.userList.find((usr) => usr.userId === this.paymentForm.get('receiverId')?.value);
                  this.paymentData.push(
                      this.fb.group({
                          paymentSalesReturnId: this.salesReturnForm.value,
                          paymentSalesId: this.salesReturnForm.value.salesReturnSalesOrder,
                          paymentTransactionNumber: this.paymentForm.get('paymentTransactionNumber')?.value || '',
                          paymentCardNumber: this.paymentForm.get('paymentCardNumber')?.value || '',
                          paymentCardName: this.paymentForm.get('paymentCardName')?.value || '',
                          paymentReferenceNumber: this.paymentForm.get('paymentReferenceNumber')?.value || '',
                          paymentDate: this.paymentForm.get('paymentDate')?.value || new Date(),
                          paymentAmount: this.paymentForm.get('paymentAmount')?.value || '',
                          paymentCompany: this.salesReturnForm.value.salesReturnSalesOrder?.salesorderCompany,
                          paymentType: selectedMethod,
                          paymentNote: this.paymentForm.get('paymentNote')?.value || '',
                          paymentBank: this.paymentForm.get('paymentBank')?.value || null,
                          paymentChequeNumber: this.paymentForm.get('paymentChequeNumber')?.value || '',
                          paymentExpiryDate: this.paymentForm.get('paymentExpiryDate')?.value || '',
                          paymentReceivedBy: ReceiverDetails,
                          discount: 0,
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
              paymentMethodIsReferenceNumber: paymentMethod.paymentMethodIsReferenceNumber,
          });
      }
  
      onChangePaymentMethod(event: any) {
          if (event) {
              const selectedMethod = this.paymentMethodsList.find((method) => method.paymentMethodId === event);
              this.service.get_user_list().subscribe((rData: any) => {
                  if (rData.status === 'Success') {
                      this.userList = rData.data;
                      this.userList = rData.data.map((user: any) => {
                          return {
                              ...user,
                              userNameView: this.toUpperCase(user.userName),
                          };
                      });
                      const localUserId = atob(atob(atob(localStorage.getItem('userId')!)));
                      const matchingUser = this.userList.find((user) => String(user.userId) === localUserId);
                      if (matchingUser) {
                          this.paymentForm.patchValue({ receiverId: matchingUser.userId });
                      } else {
                          console.warn('Matching user not found in user list');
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
              this.toggleConditionalFields(selectedMethod);
          }
      }
  
      onSubmit() {
          this.isload = true;
          this.isSubmitParams = true;
          let totalPaidAmount = 0.0;
          const totalAmount = this.paymentData.value.reduce((acc: number, control: { paymentAmount: string }) => {
              return acc + parseFloat(control.paymentAmount);
          }, 0);
          const invoiceAmount = (parseFloat(this.salesReturnForm.value.salesReturnTotal) + parseFloat(this.salesReturnForm.value.salesReturnVAT || 0)).toFixed(2);
          if (this.paymentForm.get('discount')?.value && this.paymentForm.get('discount')?.value > 0) {
              totalPaidAmount = totalAmount + parseFloat(this.paymentForm.get('discount')?.value);
          } else {
              totalPaidAmount = totalAmount;
          }
          if (totalPaidAmount.toFixed(2) != invoiceAmount) {
              this.appService.createToast('Return amount and paying amount should be same', 'warning');
              this.isload = false;
          } else {
              // if (this.paymentForm.valid) {
              this.service.sales_Returnreceipt_creation(this.paymentData.value).subscribe((rData: any) => {
                  if (rData.status === 'Success') {
                      this.router.navigate(['/access-module/sales/sales-return-list']);
                      this.isload = false;
                      this.appService.createToast('Sales Order Return Receipt Created Successfully', 'success');
                  } else if (rData.statusCode === 1008) {
                      this.appService.createToast('Enter Required field', 'error');
                      this.isload = false;
                  } else {
                      this.appService.createToast('Something went wrong please contact Administrator', 'error');
                      this.isload = false;
                  }
              });
          }
      }
  
      getFilteredColumns(): any[] {
          if (!this.recieptDetails || this.recieptDetails.length === 0) {
              return this.paymentcols;
          }
          const hasChequePayment = this.recieptDetails.some((row: any) => row.paymentMethoed?.toLowerCase() === 'cheque');
          const hasCardPayment = this.recieptDetails.some((row: any) => row.paymentMethoed?.toLowerCase() === 'card');
          let filteredColumns = [...this.paymentcols];
          if (hasCardPayment) {
              filteredColumns = filteredColumns.filter((col) => !['chequeNumber', 'chequeDate', 'bankName'].includes(col.field));
          }
          if (hasChequePayment) {
              filteredColumns = filteredColumns.filter((col) => col.field !== 'cardNumber');
          }
          return filteredColumns;
      }

}
