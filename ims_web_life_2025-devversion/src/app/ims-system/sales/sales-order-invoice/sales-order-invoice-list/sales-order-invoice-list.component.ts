import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FlatpickrOptions } from 'ng2-flatpickr';
import Swal from 'sweetalert2';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';

@Component({
  selector: 'app-sales-order-invoice-list',
  templateUrl: './sales-order-invoice-list.component.html',
  styleUrls: ['./sales-order-invoice-list.component.css']
})
export class SalesOrderInvoiceListComponent implements OnInit {

  @ViewChild('PickListModal') PickListModal !: ModalComponent;
  salesInvoiceList: any[] = [];
  salesInvoicePickList: any[] = [];
  itemsLoad: boolean = true;
  companyList: any = [];
  salesorderCalendarform!: FormGroup;
  salesorderCalendar: FlatpickrOptions;
  defaultDate: any = ''
  search = '';
  salesmanList: any[] = [];
  userRoleLevel: number = 1;
  selectedCompanyName: any;
  selectedSaleMan: any;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  isAllExcelDownload: boolean = false;
  isAllPrintDownload: boolean = false;
  salesOrderIdForPrint: any;
  branchList: any = [];
  customerList: any[] = [];
  totalRows: number = 0;
  printSubmit: boolean = false;
  userIsExport = 0;

  cols: any[] = [
    { field: 'salesorderInvoiceNumber', title: 'Invoice Number' },
    { field: 'customerName', title: 'Customer' },
    { field: 'salesorderInvoiceDate', title: 'Invoice Date' },
    { field: 'customerCreditType', title: 'Sale Type' },
    { field: 'salesCreatedBy', title: 'Created By' },
    { field: 'salesTotal', title: 'Total' },
    { field: 'gpAmount', title: 'GP Amt' },
    { field: 'gpPercent', title: 'GP %' },
    { field: 'salesStatus', title: 'Status', template: 'salesStatus', headerClass: 'justify-start' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  pickListCols: any[] = [
    { field: 'picklistInvoiceNumber', title: 'Invoice Number' },
    { field: 'picklistInvoiceName', title: 'Invoice Name' },
    { field: 'picklistBrand', title: 'Brand' },
    { field: 'picklistType', title: 'Type' },
    { field: 'picklistQuantity', title: 'Quantity' },
    { field: 'picklistLocation', title: 'Bin Location' },
  ];

  salesorderStatusParams = [
    { 'salesorderStatusID': 2, 'salesorderStatus': 'Approved' },
    { 'salesorderStatusID': 3, 'salesorderStatus': 'Rejected' },
    { 'salesorderStatusID': 4, 'salesorderStatus': 'Invoiced' },
    { 'salesorderStatusID': 5, 'salesorderStatus': 'Completed' },
    { 'salesorderStatusID': 1, 'salesorderStatus': 'Pending Approval' },
    { 'salesorderStatusID': 9, 'salesorderStatus': 'Partially Settled' },
    { 'salesorderStatusID': 8, 'salesorderStatus': 'Settled' },
    { 'salesorderStatusID': 10, 'salesorderStatus': 'Payment Pending' },
  ];

  filteredsalesInvoiceListParams = {
    'companyId': '',
    'branchId': '',
    'customerId': null,
    'customerType': '',
    'salesorderStartDate': '',
    'salesorderEndDate': '',
    'salesorderInvoiceNumber': '',
    'customerName': '',
    'salesManId': '',
    'salesorderStatus': '',
    'page': 1,
    'size': 20
  }

  constructor(
    private router: Router,
    private service: PostAuthService,
    public fb: FormBuilder,
    private appService: AppService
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
    this.salesorderCalendarform = this.fb.group({
      date3: [`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`],
    });
    this.salesorderCalendar = {
      defaultDate: this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    const userRoleData = localStorage.getItem('userRole') || '';
    this.userIsExport = Number(localStorage.getItem('userIsExport')) ||0;
    const userRole = userRoleData ? JSON.parse(atob(atob(userRoleData))) : {};
    this.userRoleLevel = userRole.roleLevelFlag || null;
    const hasPreviousFilter = !!sessionStorage.getItem('filteredsalesInvoiceListParams');
    if (this.userRoleLevel === 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filteredsalesInvoiceListParams.companyId = this.selectedCompanyId;
      this.filteredsalesInvoiceListParams.branchId = this.selectedBranchId;
      this.getDatasForPurchase(this.selectedCompanyId);
      hasPreviousFilter ? this.retrieve_previousFilter(true) : this.DateFilter(this.defaultDate, true);
      this.getAllSalesList();
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.filteredsalesInvoiceListParams.companyId = this.selectedCompanyId.toString();
      this.onCompanyChange(this.selectedCompanyId);
      this.getDatasForPurchase(this.selectedCompanyId);
      this.DateFilter(this.defaultDate, true)
      this.getAllSalesList();
    } else {
      hasPreviousFilter ? this.retrieve_previousFilter() : "";
    }
  }

  hasPermission(featureId: number, action: string): boolean {
    if (this.userRoleLevel === 1) {
      return true;
    }
    const userPermissions = JSON.parse(localStorage.getItem('userPermissions') || '{}');
    if (!userPermissions[featureId]) return false;
    return userPermissions[featureId][action] === true;
  }

  ngOnInit(): void {
    const userRoleRaw = localStorage.getItem('userRole') || '';
    let userRole: any = {};
    try {
      userRole = JSON.parse(atob(atob(userRoleRaw)));
      this.userRoleLevel = userRole.roleLevelFlag;
    } catch (e) {
      this.userRoleLevel = 0;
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
      this.filteredsalesInvoiceListParams['salesorderStartDate'] = startDate;
      this.filteredsalesInvoiceListParams['salesorderEndDate'] = endDate;
    } else if (startDate) {
      this.filteredsalesInvoiceListParams['salesorderStartDate'] = startDate;
      this.filteredsalesInvoiceListParams['salesorderEndDate'] = startDate;
    }
    if (type) this.getAllSalesList(true);
  }

  changeServer(data: any) {
    this.filteredsalesInvoiceListParams.page = data.current_page;
    this.filteredsalesInvoiceListParams.size = data.pagesize;
    this.getAllSalesList();
  }

  getAllCompanyList(prvFilterValues = false) {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        this.selectedCompanyName = rData.data[0].companyName;
        this.selectedCompanyId = rData.data[0].companyId;
        this.filteredsalesInvoiceListParams['companyId'] = this.companyList[0]['companyId'];
        this.onCompanyChange(this.filteredsalesInvoiceListParams['companyId']);
        if (!prvFilterValues) this.DateFilter(this.defaultDate, true)
      }
    });
  }

  // onCompanyChange(companyID: any) {
  //   this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
  //     if (rData.status == "Success") {
  //       this.branchList = rData.data;
  //     }
  //   });
  //   this.getCustomer(this.selectedCompanyId);
  // }

  onCompanyChange(companyID: any) {
    this.filteredsalesInvoiceListParams.branchId = '';
    this.filteredsalesInvoiceListParams.companyId = companyID;
    this.branchList = [];
    this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
      if (rData.status == "Success" && rData.data?.length > 0) {
        this.branchList = [
          { branchId: 0, branchName: 'All Branches' },
          ...rData.data
        ];
        if (this.userRoleLevel === 5) {
          this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
          this.filteredsalesInvoiceListParams.branchId = this.selectedBranchId;
        } else {
          this.selectedBranchId = this.branchList[0].branchId;
          this.filteredsalesInvoiceListParams.branchId = this.selectedBranchId;
        }
      } else {
        this.appService.createToast('No Branch is created for the selected company', 'warning');
        this.filteredsalesInvoiceListParams.branchId = '';
        this.branchList = [];
      }
    });
    this.getCustomer(companyID);
  }

  onBranchChange($event: any) {
    this.filteredsalesInvoiceListParams.branchId = $event;
  }

  getCustomer(company_id: any) {
    this.service
      .getCustomerListByCompanyId({ companyId: this.selectedCompanyId })
      .subscribe((rData) => {
        if (rData.status == "Success") {
          this.customerList = rData.data
            .filter((customer: any) => customer.customerStatusFlag === false)
            .map((customer: any) => {
              const customerName =
                customer.customerType === 1
                  ? this.toUpperCase(customer.customerCompanyName)
                  : this.toUpperCase(customer.customerContactName);

              return {
                ...customer,
                customerId: customer.customerId,
                customerName: `${customerName}`,
                // customerCountryCode:customer.customerCountryCode,
                // customerContactNumber:customer.customerContactNumber
              };
            });
        }
      });
  }

  getDatasForPurchase(companyId: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.salesmanList = rData.data.userList;
        this.selectedSaleMan = rData.data.userName
      }
    });
  }

  onUserChange(userID: any) {
    const selectedUser = this.salesmanList.find((user: { userId: any; }) => user.userId === userID);
    if (selectedUser) {
      this.selectedSaleMan = selectedUser.userName;
    }
  }

  getAllSalesList(intialize = false) {
    this.itemsLoad = true
    this.service.getAllFilteredSalesOrderInvoicedList(this.filteredsalesInvoiceListParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.totalRows = rData.data.totalElements;
        this.salesInvoiceList = rData.data.content.map((sales: any) => {
          return {
            ...sales,
            isPrint: false,
            isDownload: false,
            customerName: sales.salesorderCustomer.customerType == 2 ? this.toCamelCase(sales.salesorderCustomer.customerContactName) : this.toCamelCase(sales.salesorderCustomer.customerCompanyName),
            salesorderInvoiceDate: this.formatDate(sales.salesorderApprovedeDate),
            salesTotal: ((sales.salesorderTotal + sales.salesorderVAT) - (sales.salesorderDiscount)).toFixed(2),
            paymentBalance: ((sales.salesorderTotal + sales.salesorderVAT) - (sales.salesorderDiscount)).toFixed(2),
            customerCreditType: sales.salesorderType == 0 ? false : true,
            salesStatus: sales.salesorderStatus,
            salesCreatedBy: sales.salescreatedBy.userName ? this.toUpperCase(sales.salescreatedBy.userName) : '-',
            gpAmount: (sales.salesMarginAmount && sales.salesorderStatus !== 3 && sales.salesorderStatus !== 1) ?
              parseFloat(sales.salesMarginAmount).toFixed(2)
              : '0.00',
            gpPercent: (sales.salesMarginAmount && sales.salesorderStatus !== 3 && sales.salesorderStatus !== 1) ?
              ((parseFloat(sales.salesMarginAmount) /
                (parseFloat(sales.salesorderTotal) - (sales.salesorderDiscount ? parseFloat(sales.salesorderDiscount) : 0))) * 100
              ).toFixed(2) + ' %'
              : '0.00 %',
          };
        });
        if (!intialize) sessionStorage.setItem('filteredsalesInvoiceListParams', JSON.stringify(this.filteredsalesInvoiceListParams));
      }
      this.itemsLoad = false
    });
  }

  viewSalesOrderInvoice(invoiceId: any) {
    const encryptedSalesInvoiceId = CryptoJS.AES.encrypt(String(invoiceId.salesorderId), environment.secret_key).toString();
    this.router.navigate(['/access-module/sales/sales-order-invoice-list/sales-order-invoice-view'], { queryParams: { salesInvoiceId: encryptedSalesInvoiceId } });
  }

  exportToExcel() {
    this.isAllExcelDownload = true
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Sales Order Invoice Report');
    worksheet.columns = [
      { header: 'Invoice Number', key: 'salesorderInvoiceNumber', width: 25 },
      { header: 'Customer', key: 'customerName', width: 35 },
      { header: 'Invoice Date', key: 'salesorderInvoiceDate', width: 25 },
      { header: 'Sale Type', key: 'customerCreditType', width: 25 },
      { header: 'Created By', key: 'salesCreatedBy', width: 25 },
      { header: 'Total', key: 'salesTotal', width: 25 },
      { header: 'Status', key: 'salesStatus', width: 25 },
    ];
    const headerRow = worksheet.getRow(1);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
    });
    const getStatusText = (status: number): string => {
      switch (status) {
        case 0: return "Draft";
        case 1: return "Pending Approval";
        case 2: return "Approved";
        case 3: return "Rejected";
        case 4: return "Invoiced";
        case 5: return "Completed";
        case 6: return "Re-Reviewing";
        case 8: return "Settled";
        case 9: return "Partially Settled";
        case 10: return "Payment Pending";
        default: return "Unknown";
      }
    };
    this.salesInvoiceList.forEach(row => {
      let customerCreditType = row.customerCreditType == 0 ? "Cash" : "Credit";
      let salesStatusText = getStatusText(row.salesStatus);
      const newRow = worksheet.addRow({
        ...row,
        salesorderInvoiceDate: row.salesorderInvoiceDate,
        customerCreditType: customerCreditType,
        salesStatus: salesStatusText,
      });
      if (row.type) {
        newRow.getCell(3).font = { color: { argb: 'FF0000' }, bold: true };
      }
    });
    workbook.xlsx.writeBuffer().then((data) => {
      this.isAllExcelDownload = false;
      const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, 'sales_order_invoice_report.xlsx');
    });
  }

  printList(): void {
    this.isAllPrintDownload = true;
    const printSettings = {
      companyId: this.filteredsalesInvoiceListParams.companyId,
      branchId: this.filteredsalesInvoiceListParams.branchId,
      companyName: this.selectedCompanyName,
      salesorderStartDate: this.filteredsalesInvoiceListParams.salesorderStartDate,
      salesorderEndDate: this.filteredsalesInvoiceListParams.salesorderEndDate,
      customerName: this.filteredsalesInvoiceListParams.customerName,
      salesorderStatus: this.filteredsalesInvoiceListParams.salesorderStatus,
      salesManId: this.filteredsalesInvoiceListParams.salesManId,
      salesManName: this.selectedSaleMan,
      customerType: this.filteredsalesInvoiceListParams.customerType,
      salesorderInvoiceNumber: this.filteredsalesInvoiceListParams.salesorderInvoiceNumber,
      page: this.filteredsalesInvoiceListParams.page,
      size: this.filteredsalesInvoiceListParams.size,
    };
    this.service.salesInvoiceListPrint(printSettings).subscribe((blob) => {
      const url = window.URL.createObjectURL(blob);
      const startDate = this.formatDate(this.filteredsalesInvoiceListParams.salesorderStartDate);
      const endDate = this.formatDate(this.filteredsalesInvoiceListParams.salesorderEndDate);
      const fileName = `INV-${startDate}-${endDate}.pdf`;
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        this.isAllPrintDownload = false;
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
  }

  printView(value: any): void {
    value.isPrint = true;
    const printSettings = {
      companyId: this.filteredsalesInvoiceListParams.companyId,
      orderId: value.salesorderId,
      printType: 0,
      isitemNumberFlag: false,
      isbrandFlag: false,
      isitemTypeFlag: false,
    };
    this.service.saleInvoicePrint(printSettings).subscribe((response: any) => {
      const blob = response.body || response;
      const contentDisposition = response.headers?.get('Content-Disposition') || '';
      let fileName = value.salesorderInvoiceNumber
        ? `INV-${value.salesorderInvoiceNumber.toUpperCase()}.pdf`
        : `INV-${value.salesorderInvoiceNumber.toUpperCase()}.pdf`;
      const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
      if (fileNameMatch && fileNameMatch[1]) {
        fileName = fileNameMatch[1];
      }
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        value.isPrint = false;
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
  }

  downloadView(value: any): void {
    value.isDownload = true
    const printSettings = {
      companyId: this.filteredsalesInvoiceListParams.companyId,
      orderId: value.salesorderId,
      printType: 1,
      isitemNumberFlag: false,
      isbrandFlag: false,
      isitemTypeFlag: false,
    };
    this.service.saleInvoicePrint(printSettings).subscribe((blob) => {
      value.isDownload = false
      const fileName = `INV-${value.salesorderInvoiceNumber.toUpperCase()}.pdf`;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }

  handleFilterSalesRequest(eventData: any): void {
    if (eventData) {
      this.filteredsalesInvoiceListParams = {
        'companyId': eventData.companyId ? eventData.companyId : this.companyList[0]['companyId'],
        'customerId': eventData.customerId,
        'customerType': eventData.customerType,
        'salesorderStartDate': eventData.salesorderStartDate,
        'salesorderEndDate': eventData.salesorderEndDate,
        'salesorderInvoiceNumber': eventData.salesorderInvoiceNumber,
        'customerName': eventData.customerName,
        'salesManId': eventData.salesManId,
        'salesorderStatus': eventData.salesorderStatus,
        'branchId': eventData.branchId,
        'page': 1,
        'size': 20
      }
      this.getAllSalesList()
    }
  }

  retrieve_previousFilter(branch_user = false) {
    const storedParams = sessionStorage.getItem('filteredsalesInvoiceListParams');
    if (storedParams) {
      Swal.fire({
        icon: 'warning',
        title: 'Update to earliest filters?',
        text: "This action will update to earliest filters. Do you want to proceed?",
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
          if (!branch_user) this.getAllCompanyList(true)
          const filteredsalesInvoiceListParams = JSON.parse(storedParams);
          this.filteredsalesInvoiceListParams = {
            'companyId': filteredsalesInvoiceListParams.companyId,
            'customerType': filteredsalesInvoiceListParams.customerType,
            'salesorderStartDate': filteredsalesInvoiceListParams.salesorderStartDate,
            'salesorderEndDate': filteredsalesInvoiceListParams.salesorderEndDate,
            'salesorderInvoiceNumber': filteredsalesInvoiceListParams.salesorderInvoiceNumber,
            'customerName': filteredsalesInvoiceListParams.customerName,
            'customerId': filteredsalesInvoiceListParams.customerId,
            'salesManId': filteredsalesInvoiceListParams.salesManId,
            'salesorderStatus': filteredsalesInvoiceListParams.salesorderStatus,
            'branchId': filteredsalesInvoiceListParams.branchId,
            'page': 1,
            'size': 20
          }
          this.getAllSalesList();
        } else {
          sessionStorage.removeItem('filteredsalesInvoiceListParams');
          branch_user ? this.DateFilter(this.defaultDate, true) : "";
        }
      });
    }
  }

  togglepicklist(invoice: any) {
    this.salesOrderIdForPrint = invoice.salesorderId;
    this.service.getAllSalesDetailsById({ salesorderId: invoice.salesorderId }).subscribe((rData: any) => {
      if (rData.status === "Success" && rData.data && Array.isArray(rData.data.salesItems)) {
        this.salesInvoicePickList = rData.data.salesItems.map((salesItem: any) => ({
          picklistInvoiceNumber: salesItem.salesitemitemmaster?.itemMaster?.itemasterNumber || "",
          picklistInvoiceName: salesItem.salesitemitemmaster?.itemMaster?.itemasterName || "",
          picklistBrand: salesItem.salesitemitemmaster?.itemMaster?.itemasterBrandId?.brandName || "",
          picklistType: salesItem.attributeList[0]?.itemattributeValueId?.attributevalueContent || "",
          picklistQuantity: salesItem.salesitemQuantity || "",
          picklistLocation: (salesItem.salesitemitemmaster?.iteminventoryIsle?.branchBinconfigIsleName || "") +
            " - " +
            (salesItem.salesitemitemmaster?.iteminventoryRack || ""),
        }));
      } else {
        console.error("Unexpected data format", rData);
      }
    });
    this.PickListModal.open();
  }

  printPickList() {
    this.printSubmit = true;
    const printSettings = {
      companyId: this.filteredsalesInvoiceListParams.companyId,
      orderId: this.salesOrderIdForPrint,
    };
    this.service.saleInvoicePicklistPrint(printSettings).subscribe((blob) => {
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      this.printSubmit = false
      if (pdfWindow) {
        pdfWindow.onload = () => {
          pdfWindow.print();
        };
      }
    }, (error) => {
      console.error('Print failed:', error);
      this.printSubmit = false;
    });
  }
}