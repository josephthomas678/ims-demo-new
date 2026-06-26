import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { Store } from '@ngrx/store';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AppService } from 'src/app/service/app.service';
import { ModalComponent } from 'angular-custom-modal';

@Component({
  selector: 'app-admin-approvals-list',
  templateUrl: './admin-approvals-list.component.html',
  styleUrls: ['./admin-approvals-list.component.css']
})
export class AdminApprovalsListComponent implements OnInit {

  @ViewChild('PreviousHistoryModal') PreviousHistoryModal!: ModalComponent;
  sorhistoryrangeCalendarform!: FormGroup;
  sorhistoryrangeCalendar: FlatpickrOptions;
  sohistoryrangeCalendarform!: FormGroup;
  sohistoryrangeCalendar: FlatpickrOptions;
  pohistoryrangeCalendarform!: FormGroup;
  pohistoryrangeCalendar: FlatpickrOptions;
  cshistoryrangeCalendarform!: FormGroup;
  cshistoryrangeCalendar: FlatpickrOptions
  porangeCalendarform!: FormGroup;
  porangeCalendar: FlatpickrOptions;
  csrangeCalendarform!: FormGroup;
  csrangeCalendar: FlatpickrOptions;
  sorangeCalendarform!: FormGroup;
  sorangeCalendar: FlatpickrOptions;
  sorrangeCalendarform!: FormGroup;
  sorrangeCalendar: FlatpickrOptions;
  csrrangeCalendarform!: FormGroup;
  csrrangeCalendar: FlatpickrOptions;
  csrhrangeCalendarform!: FormGroup;
  csrhrangeCalendar: FlatpickrOptions;
  approvalList: any[] = [];
  filteredapprovalList: any[] = [];
  approvalHistoryList: any[] = [];
  filteredapprovalHistoryList: any[] = [];
  csapprovalList: any[] = [];
  filteredcsapprovalList: any[] = [];
  csapprovalHistoryList: any[] = [];
  filteredcsapprovalHistoryList: any[] = [];
  soapprovalList: any[] = [];
  sorapprovalList: any[] = [];
  filteredsoapprovalList: any[] = [];
  filteredsorapprovalList: any[] = [];
  soapprovalHistoryList: any[] = [];
  filteredsoapprovalHistoryList: any[] = [];
  sorapprovalHistoryList: any[] = [];
  filteredsorapprovalHistoryList: any[] = [];
  csreturnapprovalList: any[] = [];
  csreturnapprovalHistoryList: any[] = [];
  purchasependingListLength: any;
  salesorderpendingListLength: any;
  costsheetpendingListLength: any;
  costsheetreturnpendingListLength: any;
  salesreturnpendingListLength: any;
  riskListLength: any;
  companyList: any;
  branchList: any;
  adminTab: string = 'po_approval';
  poSubtab: string = 'poongoing';
  csSubtab: string = 'csongoing';
  csrSubtab: string = 'csrongoing';
  soSubtab: string = 'soongoing';
  sorSubtab: string = 'sorongoing';
  itemsLoad: boolean = false;
  pricestandardData: any;
  // defaultFilterDate: any;
  defaultDate: any = '';
  totalRowspoPendingApprovals: number = 0;
  totalRowspoHistoryApprovals: number = 0;
  totalRowscsPendingApprovals: number = 0;
  totalRowscsHistoryApprovals: number = 0;
  totalRowscsReturnPendingApprovals: number = 0;
  totalRowscsReturnHistoryApprovals: number = 0;
  totalRowssalesPendingApprovals: number = 0;
  totalRowssalesHistoryApprovals: number = 0;
  totalRowssalesReturnPendingApprovals: number = 0;
  totalRowssalesReturnHistoryApprovals: number = 0;
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
totalRows: number = 0;
riskItemList: any[] = [];
      purchaseTotal: any;
        selectedRowIndex: number = 0;
    poHistory: boolean = false;
    totalRowsPO: number = 0;
    totalRowsSO: number = 0;
        selectedItemWrapper: any;
    purchasePagination = { page: 1, size: 10 };
    salesPagination = { page: 1, size: 10 };
        averagePrice = 0.0;
    partnumber: string = '';
    brandname: string = '';
    typename: string = '';
     selectedItem: any;
    isHistoryLoading: boolean = true;
    salesTotal: any;
    salesMarginData: any = [];
        salesMargin: any = '0';
    presentStock = 0;
    newStock = 0;
    presentAvgcost = 0.0;
    newAvgcost = 0.0;
    presentRSP = 0.0;
    newRSP = '0.0';
    tab: string = 'purchase';
        filteredParams = {
        page: 1,
        size: 10,
    };
        purchaseHistoryList: any[] = [];
    salesHistoryList: any[] = [];
  filteredPOApprovalListParams = {
    'companyId': '',
    'branchId': '',
    'purchaseorderStatus': null,
    'purchaseorderStartDate': '',
    'purchaseorderEndDate': '',
    'supplierName': '',
    'page': 1,
    'size': 20
  }

  filteredPOHistoryApprovalListParams = {
    'companyId': '',
    'branchId': '',
    'purchaseorderStatus': null,
    'purchaseorderStartDate': '',
    'purchaseorderEndDate': '',
    'supplierName': '',
    'page': 1,
    'size': 20
  }

  filteredCSApprovalListParams = {
    'companyId': '',
    'branchId': '',
    'costsheetStatus': null,
    'costsheetStartDate': '',
    'costsheetEndDate': '',
    'supplierName': '',
    'page': 1,
    'size': 20
  }

  filteredCSHistoryApprovalListParams = {
    'companyId': '',
    'branchId': '',
    'costsheetStatus': null,
    'costsheetStartDate': '',
    'costsheetEndDate': '',
    'supplierName': '',
    'page': 1,
    'size': 20
  }

  filteredCSReturnApprovalListParams = {
    'companyId': '',
    'branchId': '',
    'costsheetStatus': null,
    'costsheetStartDate': '',
    'costsheetEndDate': '',
    'supplierName': '',
    'page': 1,
    'size': 20
  }

  filteredCSReturnHistoryApprovalListParams = {
    'companyId': '',
    'branchId': '',
    'costsheetStatus': null,
    'costsheetStartDate': '',
    'costsheetEndDate': '',
    'supplierName': '',
    'page': 1,
    'size': 20
  }

  filteredSOApprovalListParams = {
    'companyId': '',
    'branchId': '',
    'salesorderStartDate': '',
    'salesorderEndDate': '',
    'customerName': '',
    'page': 1,
    'size': 20
  }

  filteredSOHistoryApprovalListParams = {
    'companyId': '',
    'branchId': '',
    'salesorderStartDate': '',
    'salesorderEndDate': '',
    'customerName': '',
    'page': 1,
    'size': 20
  }

  filteredSORApprovalListParams = {
    'companyId': '',
    'branchId': '',
    'salesorderStartDate': '',
    'salesorderEndDate': '',
    'customerName': '',
    'page': 1,
    'size': 20
  }

  filteredSORHistoryApprovalListParams = {
    'companyId': '',
    'branchId': '',
    'salesorderStartDate': '',
    'salesorderEndDate': '',
    'customerName': '',
    'page': 1,
    'size': 20
  }
    filteredriskItemParams = {
      'companyId': '',
      'page': 1,
      'size': 10,
      'startDate':'',
      'endDate':'',
      'partNumber':'',
      'settingsSalesMonthCount':3,
      'selectedBrandId':null,
      'selectedTypeId':null,
      'sortField':'imAverageprice',
      'sortOrder':'desc'
    }
riskcols = [
 { field: 'itemInfo', title: 'Item', sort: true },
 { field: 'totalStock', title: 'Current Stock', sort: true },
 { field: 'imAverageprice', title: 'Average Cost', sort: true },
 { field: 'imLastPoDate', title: 'Last Purchase Date', sort: true },
 { field: 'imLastPoQuantity', title: 'Last Purchased Qty', sort: true },
 { field: 'noOfDays', title: 'Ordered On', sort: true },
 { field: 'view', title: 'View', template: 'viewTemplate' },
 { field: 'itemasterIsRiskComment', title: 'Comment', template: 'itemasterIsRiskComment' },
 { field: 'action', title: 'Action', template: 'actionTemplate' }
];
  approvalStatusParams = [
    { 'approvalStatusID': 1, 'approvalStatus': 'Pending Approval' },
    { 'approvalStatusID': 2, 'approvalStatus': 'Approved' },
    { 'approvalStatusID': 3, 'approvalStatus': 'Rejected' },
    { 'approvalStatusID': 4, 'approvalStatus': 'Re-reviewing' },
  ];

  purchaseorderStatusParams = [
    { 'purchaseorderStatusID': 1, 'purchaseorderStatus': 'Pending' },
    { 'purchaseorderStatusID': 2, 'purchaseorderStatus': 'Approved' },
    { 'purchaseorderStatusID': 3, 'purchaseorderStatus': 'Rejected' },
    { 'purchaseorderStatusID': 4, 'purchaseorderStatus': 'Confirmed' },
    { 'purchaseorderStatusID': 5, 'purchaseorderStatus': 'Convert to cost sheet' },
    { 'purchaseorderStatusID': 6, 'purchaseorderStatus': 'Completed' },
    { 'purchaseorderStatusID': 7, 'purchaseorderStatus': 'Re-reviewing' },
  ];

  costsheetStatusParams = [
    { 'costsheetStatusID': 0, 'costsheetStatus': 'Pending' },
    { 'costsheetStatusID': 1, 'costsheetStatus': 'Pending Approval' },
    { 'costsheetStatusID': 2, 'costsheetStatus': 'Finalized' },
    { 'costsheetStatusID': 3, 'costsheetStatus': 'Rejected' },
    { 'costsheetStatusID': 4, 'costsheetStatus': 'Return Initiated' },
    { 'costsheetStatusID': 5, 'costsheetStatus': 'Draft' },
    { 'costsheetStatusID': 6, 'costsheetStatus': 'Returned' },
    { 'costsheetStatusID': 7, 'costsheetStatus': 'Re-reviewing' },
  ];

  costsheethistoryStatusParams = [
    { 'costsheetStatusID': 1, 'costsheetStatus': 'Pending' },
    { 'costsheetStatusID': 2, 'costsheetStatus': 'Approved' },
    { 'costsheetStatusID': 3, 'costsheetStatus': 'Rejected' },
    { 'costsheetStatusID': 4, 'costsheetStatus': 'Confirmed' },
    { 'costsheetStatusID': 5, 'costsheetStatus': 'Convert to cost sheet' },
    { 'costsheetStatusID': 6, 'costsheetStatus': 'Completed' },
  ];

  approvalcsStatusParams = [
    { 'approvalcsStatusID': 1, 'approvalcsStatus': 'Pending Approval' },
    { 'approvalcsStatusID': 2, 'approvalcsStatus': 'Approved' },
    { 'approvalcsStatusID': 3, 'approvalcsStatus': 'Rejected' },
  ];

  cols = [
    { field: 'purchaseorderNumber', title: 'PO Number' },
    { field: 'supplierDisplayName', title: 'Vendor' },
    { field: 'supplierCompany', title: 'Company' },
    { field: 'supplierBranch', title: 'Branch' },
    { field: 'purchaseorderDate', title: 'Date' },
    { field: 'approvalpoCreatedByDetails', title: 'Approval Request By', template: 'approvalpoCreatedByDetails', headerClass: 'justify-start' },
    { field: 'approvalpoCreatedOn', title: 'Approval Request Date', template: 'approvalpoCreatedOn', headerClass: 'justify-start' },
    { field: 'purchaseorderTotal', title: 'Total', template: 'purchaseorderTotal' },
    { field: 'purchaseorderStatus', title: 'PO Status', template: 'purchaseorderStatus', headerClass: 'justify-start' },
    { field: 'approvalStatus', title: 'Approval Status', template: 'approvalStatus', headerClass: 'justify-start' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  hiscols = [
    { field: 'purchaseorderNumber', title: 'PO Number' },
    { field: 'supplierDisplayName', title: 'Vendor Name' },
    { field: 'supplierCompany', title: 'Company' },
    { field: 'supplierBranch', title: 'Branch' },
    { field: 'purchaseorderDate', title: 'Date' },
    { field: 'approvalpoCreatedByDetails', title: 'Approval Request By', template: 'approvalpoCreatedByDetails', headerClass: 'justify-start' },
    { field: 'purchaseorderTotal', title: 'Total' },
    { field: 'purchaseorderStatus', title: 'PO Status', template: 'purchaseorderStatus', headerClass: 'justify-start' },
    { field: 'approvalStatus', title: 'Approval Status', template: 'approvalStatus', headerClass: 'justify-start' },
  ];

  sheetcols = [
    { field: 'costsheetNumber', title: 'Costsheet Number' },
    { field: 'supplierDisplayName', title: 'Vendor Name' },
    { field: 'supplierBranch', title: 'Branch' },
    { field: 'costsheetDate', title: 'Invoice Date' },
    { field: 'approvalcsCreatedByDetails', title: 'Approval Requested By' },
    { field: 'approvalcsCreatedOn', title: 'Approval Request Date' },
    { field: 'costsheetTotal', title: 'Total', template: 'purchaseorderTotal' },
    { field: 'costsheetStatus', title: 'Cost Sheet Status', template: 'purchaseorderStatus', headerClass: 'justify-start' },
    { field: 'approvalcsStatus', title: 'Approval Status', template: 'approvalStatus', headerClass: 'justify-start' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  hissheetcols = [
    { field: 'purchaseorderNumber', title: 'PO No' },
    { field: 'costsheetNumber', title: 'CS No' },
    { field: 'supplierDisplayName', title: 'Vendor Name' },
    { field: 'supplierCompany', title: 'Company' },
    { field: 'supplierBranch', title: 'Branch' },
    { field: 'approvalcsCreatedByDetails', title: 'Approval Requested By' },
    { field: 'costsheetDate', title: 'Invoice Date' },
    { field: 'costsheetTotal', title: 'Total' },
    { field: 'costsheetStatus', title: 'CS Status', template: 'purchaseorderStatus', headerClass: 'justify-start' },
    { field: 'approvalcsStatus', title: 'Approval Status', template: 'approvalStatus', headerClass: 'justify-start' },
  ];

  csreturncols = [
    { field: 'purchaseorderNumber', title: 'Purchase Number' },
    { field: 'supplierDisplayName', title: 'Vendor Name' },
    { field: 'supplierCompany', title: 'Company' },
    { field: 'supplierBranch', title: 'Branch' },
    { field: 'costsheetDate', title: 'Invoice Date' },
    { field: 'costsheetReturnCreatedOn', title: 'Approval Request Date' },
    { field: 'costsheetReturnCreatedByDetails', title: 'Approval Requested By' },
    { field: 'costsheetTotal', title: 'Total' },
    { field: 'costsheetStatus', title: 'Cost Sheet Status', template: 'purchaseorderStatus', headerClass: 'justify-start' },
    { field: 'approvalcsStatus', title: 'Approval Status', template: 'approvalStatus', headerClass: 'justify-start' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  csreturnhiscols = [
    { field: 'purchaseorderNumber', title: 'PO Number' },
    { field: 'costsheetNumber', title: 'Cost Sheet Number' },
    { field: 'supplierDisplayName', title: 'Vendor Name' },
    { field: 'supplierBranch', title: 'Branch' },
    { field: 'costsheetDate', title: 'Invoice Date' },
    { field: 'costsheetReturnCreatedByDetails', title: 'Approval Requested By' },
    { field: 'costsheetTotal', title: 'Total' },
    { field: 'costsheetStatus', title: 'Cost Sheet Status', template: 'purchaseorderStatus', headerClass: 'justify-start' },
    { field: 'approvalcsStatus', title: 'Return Status', template: 'approvalStatus', headerClass: 'justify-start' },
  ];

  socols = [
    { field: 'salesorderInvoiceNumber', title: 'SO Number' },
    { field: 'salesCompany', title: 'Company' },
    { field: 'customerDisplayName', title: 'Customer Name' },
    { field: 'salesorderInvoiceDate', title: 'Sales Date' },
    { field: 'salesorderTotal', title: 'Total' },
    { field: 'approvalsalesCreatedByDetails', title: 'Requested By' },
    { field: 'approvalsalesStatus', title: 'Approval Status', template: 'approvalStatus', headerClass: 'justify-start' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  sorcols = [
    { field: 'salesorderInvoiceNumber', title: 'Sales Invoice Number' },
    { field: 'salesCompany', title: 'Company' },
    { field: 'customerDisplayName', title: 'Customer Name' },
    { field: 'salesorderInvoiceDate', title: 'Sales Date' },
    { field: 'salesorderTotal', title: 'Total' },
    { field: 'salescreatedBy', title: 'Requested By' },
    { field: 'approvalsalesStatus', title: 'Return Status', template: 'approvalStatus', headerClass: 'justify-start' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  hissocols = [
    { field: 'salesorderInvoiceNumber', title: 'Sales Order Number' },
    { field: 'salesCompany', title: 'Company' },
    { field: 'customerDisplayName', title: 'Customer Name' },
    { field: 'salesorderInvoiceDate', title: 'Sales Date' },
    { field: 'salesorderTotal', title: 'Total' },
    { field: 'approvalsalesCreatedByDetails', title: 'Requested By' },
    { field: 'approvalsalesStatus', title: 'Return Status', template: 'approvalStatus', headerClass: 'justify-start' },
  ];

  hissorcols = [
    { field: 'salesorderInvoiceNumber', title: 'Sales Invoice Number' },
    { field: 'salesCompany', title: 'Company' },
    { field: 'customerDisplayName', title: 'Customer Name' },
    { field: 'salesorderInvoiceDate', title: 'Sales Date' },
    { field: 'salesorderTotal', title: 'Total' },
    { field: 'salescreatedBy', title: 'Requested By' },
    { field: 'approvalsalesStatus', title: 'Approval Status', template: 'approvalStatus', headerClass: 'justify-start' },
  ];
    purchaseHistorycols: any[] = [
        { field: 'costsheetNumber', title: 'Cost-Sheet No' },
        { field: 'supplierName', title: 'Vendor Name' },
        { field: 'referenceNo', title: 'Reference No.' },
        { field: 'costsheetUpdatedOn', title: 'Stock Date' },
        { field: 'Qty', title: 'Qty', headerClass: 'rightHead', sort: false },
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
    search: string = '';
  constructor(
    private router: Router,
    private service: PostAuthService,
    public storeData: Store<any>,
    public fb: FormBuilder,
    private route: ActivatedRoute,
    private appService: AppService
  ) {
    const today = new Date();
    const sevenDaysEarlier = new Date();
    sevenDaysEarlier.setDate(today.getDate());
    this.defaultDate = "";
    this.porangeCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.pohistoryrangeCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.csrangeCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.cshistoryrangeCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.csrrangeCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.csrhrangeCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.sorangeCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.sohistoryrangeCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.sorrangeCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.sorhistoryrangeCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.porangeCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.pohistoryrangeCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.csrangeCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.cshistoryrangeCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.csrrangeCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.csrhrangeCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.sorangeCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.sohistoryrangeCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.sorhistoryrangeCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.sorrangeCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.DateFilter(this.defaultDate, 'intialize', true)
    this.PODateFilter(this.defaultDate, true)
    this.POHistoryDateFilter(this.defaultDate, true);
    this.CSDateFilter(this.defaultDate, true)
    this.CSHistoryDateFilter(this.defaultDate, true);
    this.CSRDateFilter(this.defaultDate, true)
    this.CSRHistoryDateFilter(this.defaultDate, true);
    this.SODateFilter(this.defaultDate, true)
    this.SOHistoryDateFilter(this.defaultDate, true);
    this.SORDateFilter(this.defaultDate, true)
    this.SORHistoryDateFilter(this.defaultDate, true);
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filteredPOApprovalListParams.companyId = this.selectedCompanyId;
      this.filteredPOApprovalListParams.branchId = this.selectedBranchId;
      this.filteredriskItemParams.companyId = this.selectedCompanyId;
      this.getDatasForPurchase(this.selectedCompanyId);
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
      this.filteredPOApprovalListParams.companyId = this.selectedCompanyId.toString();
      this.filteredPOHistoryApprovalListParams.companyId = this.selectedCompanyId.toString();
      this.filteredCSApprovalListParams.companyId = this.selectedCompanyId.toString();
      this.filteredCSHistoryApprovalListParams.companyId = this.selectedCompanyId.toString();
      this.filteredCSReturnApprovalListParams.companyId = this.selectedCompanyId.toString();
      this.filteredCSReturnHistoryApprovalListParams.companyId = this.selectedCompanyId.toString();
      this.filteredSOApprovalListParams.companyId = this.selectedCompanyId.toString();
      this.filteredSOHistoryApprovalListParams.companyId = this.selectedCompanyId.toString();
      this.filteredSORApprovalListParams.companyId = this.selectedCompanyId.toString();
      this.filteredSORHistoryApprovalListParams.companyId = this.selectedCompanyId.toString();
      this.filteredriskItemParams.companyId = this.selectedCompanyId;
      this.getDatasForPurchase(this.selectedCompanyId);
      this.onCompanyChange(this.selectedCompanyId);
    } else {
      this.getAllCompanyList();
      this.getDatasForPurchase(-1);
      this.onCompanyChange(this.selectedCompanyId);
    }
  }

  ngOnInit(): void {
    // this.getAllCompanyList();
    this.route.params.subscribe(params => {
      this.adminTab = params['id'] == "0" ? "po_approval" : params['id'] == "1" ? "cs_approval" : params['id'] == "2" ? "csr_approval" : params['id'] == "3" ? "so_approval" : "sor_approval";
      this.changeTab(this.adminTab);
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

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  capitalize(userName: string): string {
    return userName.charAt(0).toUpperCase() + userName.slice(1);
  }

  getDatasForPurchase(companyId: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.pricestandardData = rData.data.pricestandardData;
      }
    });
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        const firstCompanyId = this.companyList[0].companyId;
        this.filteredPOApprovalListParams.companyId = firstCompanyId;
        this.filteredPOHistoryApprovalListParams.companyId = firstCompanyId;
        this.filteredCSApprovalListParams.companyId = firstCompanyId;
        this.filteredCSHistoryApprovalListParams.companyId = firstCompanyId;
        this.filteredCSReturnApprovalListParams.companyId = firstCompanyId;
        this.filteredCSReturnHistoryApprovalListParams.companyId = firstCompanyId;
        this.filteredSOApprovalListParams.companyId = firstCompanyId;
        this.filteredSOHistoryApprovalListParams.companyId = firstCompanyId;
        this.filteredSORApprovalListParams.companyId = firstCompanyId;
        this.filteredSORHistoryApprovalListParams.companyId = firstCompanyId;
        this.onCompanyChange(firstCompanyId);
      }
    });
  }

  onCompanyChange(companyID: any) {
    this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
      if (rData.status == "Success" && rData.data?.length > 0) {
        this.branchList = [
          { branchId: 0, branchName: 'All Branches' },
          ...rData.data
        ];
        if (this.userRoleLevel === 5) {
          this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
          this.filteredPOApprovalListParams.branchId = this.selectedBranchId;
          this.filteredPOHistoryApprovalListParams.branchId = this.selectedBranchId;
          this.filteredCSApprovalListParams.branchId = this.selectedBranchId;
          this.filteredCSHistoryApprovalListParams.branchId = this.selectedBranchId;
          this.filteredCSReturnApprovalListParams.branchId = this.selectedBranchId;
          this.filteredCSReturnHistoryApprovalListParams.branchId = this.selectedBranchId;
          this.filteredSOApprovalListParams.branchId = this.selectedBranchId;
          this.filteredSOHistoryApprovalListParams.branchId = this.selectedBranchId;
          this.filteredSORApprovalListParams.branchId = this.selectedBranchId;
          this.filteredSORHistoryApprovalListParams.branchId = this.selectedBranchId;
        } else {
          this.selectedBranchId = this.branchList[0].branchId;
          this.filteredPOApprovalListParams.branchId = this.selectedBranchId;
          this.filteredPOHistoryApprovalListParams.branchId = this.selectedBranchId;
          this.filteredCSApprovalListParams.branchId = this.selectedBranchId;
          this.filteredCSHistoryApprovalListParams.branchId = this.selectedBranchId;
          this.filteredCSReturnApprovalListParams.branchId = this.selectedBranchId;
          this.filteredCSReturnHistoryApprovalListParams.branchId = this.selectedBranchId;
          this.filteredSOApprovalListParams.branchId = this.selectedBranchId;
          this.filteredSOHistoryApprovalListParams.branchId = this.selectedBranchId;
          this.filteredSORApprovalListParams.branchId = this.selectedBranchId;
          this.filteredSORHistoryApprovalListParams.branchId = this.selectedBranchId;
        }

      } else {
        this.appService.createToast('No Branch is created for the selected company', 'warning');
        this.filteredPOApprovalListParams.branchId = '';
        this.filteredPOHistoryApprovalListParams.branchId = '';
        this.filteredCSApprovalListParams.branchId = '';
        this.filteredCSHistoryApprovalListParams.branchId = '';
        this.branchList = [];
      }
    });
  }

  onBranchChangePO($event: any) {
    this.filteredPOApprovalListParams.branchId = $event;
  }

  onBranchChangePOHistory($event: any) {
    this.filteredPOHistoryApprovalListParams.branchId = $event;
  }

  onBranchChangeCSPending($event: any) {
    this.filteredCSApprovalListParams.branchId = $event;
  }

  onBranchChangeCSHistory($event: any) {
    this.filteredCSHistoryApprovalListParams.branchId = $event;
  }

  onBranchChangeCSR($event: any) {
    this.filteredCSReturnApprovalListParams.branchId = $event;
  }

  onBranchChangeCSRH($event: any) {
    this.filteredCSReturnHistoryApprovalListParams.branchId = $event;
  }

  onBranchChangeSO($event: any) {
    this.filteredSOApprovalListParams.branchId = $event;
  }

  onBranchChangeSOH($event: any) {
    this.filteredSOHistoryApprovalListParams.branchId = $event;
  }

  onBranchChangeSOR($event: any) {
    this.filteredSORApprovalListParams.branchId = $event;
  }

  onBranchChangeSORH($event: any) {
    this.filteredSORHistoryApprovalListParams.branchId = $event;
  }

  changeTab(tabName: any) {
    this.adminTab = tabName;
    if (tabName == 'po_approval') {
      this.itemsLoad = true;
      this.service.getAllPOApprovalList(this.filteredPOApprovalListParams).subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.totalRowspoPendingApprovals = rData.data.poPendingApprovals.totalElements;
          this.itemsLoad = false;
          this.purchasependingListLength = rData.data.poPendingCount;
          this.salesreturnpendingListLength = rData.data.salesReturnPendingCount;
          this.costsheetreturnpendingListLength = rData.data.csReturnPendingCount;
          this.salesorderpendingListLength = rData.data.salesPendingCount;
          this.costsheetpendingListLength = rData.data.csPendingCount;
          this.filteredapprovalList = this.approvalList = rData.data.poPendingApprovals.content.map((purchase: any) => {
            return {
              ...purchase,
              supplierBranch: this.toCamelCase(purchase.approvalapproval_puchaseId.purchaseorderBranch.branchName),
              supplierCompany: this.toCamelCase(purchase.approvalapproval_puchaseId.purchaseorderCompany.companyName),
              supplierDisplayName: this.toCamelCase(purchase.approvalapproval_puchaseId.purchaseorderSupplier.supplierDisplayName),
              purchaseorderNumber: this.toUpperCase(purchase.approvalapproval_puchaseId.purchaseorderNumber),
              purchaseorderDate: this.formatDate(purchase.approvalapproval_puchaseId.purchaseorderDate),
              approvalpoCreatedOn: this.formatDate(purchase.approvalpoCreatedOn),
              purchaseorderTotal: (((purchase.approvalapproval_puchaseId.purchaseorderTotal +
                purchase.approvalapproval_puchaseId.purchaseorderVAT) -
                purchase.approvalapproval_puchaseId.purchaseorderDiscount) -
                purchase.approvalapproval_puchaseId.purchaseorderRoundoff),
              purchaseorderStatus: purchase.approvalapproval_puchaseId.purchaseorderStatus,
              billStatus: purchase.purchaseorderStatus == '0' ? "Created" : "Billed",
              approvalStatus: purchase.approvalpoStatus,
              approvalpoCreatedByDetails: purchase.approvalpoCreatedByDetails ? this.toCamelCase(purchase.approvalpoCreatedByDetails) : '-'
            };
          });
        } else {
          this.itemsLoad = false;
        }
      });
    } else if (tabName == 'cs_approval') {
      this.itemsLoad = true
      this.service.getAllcostsheetApprovalList(this.filteredCSApprovalListParams).subscribe(
        (rData: any) => {
          if (rData.status == "Success") {
            this.itemsLoad = false;
            this.totalRowscsPendingApprovals = rData.data.csPendingApprovals.totalElements;
            this.costsheetpendingListLength = rData.data.csPendingCount;
            this.filteredcsapprovalList = this.csapprovalList = rData.data.csPendingApprovals.content.map((csheet: any) => {
              const cstotal = csheet.approvalapproval_costsheetId.costsheetTotal;
              const expenseTotal = csheet.approvalapproval_costsheetId.costsheetExpenses
                .reduce((total: number, expense: any) => total + expense.csexpenseCost, 0);
              const csdiscount = csheet.approvalapproval_costsheetId.costsheetDiscount;
              const totalCostsheet = ((cstotal + expenseTotal + csheet.approvalapproval_costsheetId.costsheetVAT) - csdiscount + csheet.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderRoundoff);
              return {
                ...csheet,
                supplierBranch: this.toCamelCase(csheet.approvalapproval_costsheetId.costsheetBranch.branchName),
                supplierCompany: csheet.approvalapproval_costsheetId.purchaseorderCompany ? this.toCamelCase(csheet.approvalapproval_costsheetId.purchaseorderCompany.companyName) : '',
                supplierDisplayName: this.toCamelCase(csheet.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName),
                purchaseorderNumber: this.toUpperCase(csheet.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderNumber),
                costsheetNumber: this.toUpperCase(csheet.approvalapproval_costsheetId.costsheetNumber),
                costsheetDate: this.formatDate(csheet.approvalapproval_costsheetId.costsheetSupplierInvoiceDate),
                approvalcsCreatedOn: this.formatDate(csheet.approvalcsCreatedOn),
                costsheetTotal: totalCostsheet.toFixed(2),
                costsheetStatus: csheet.approvalapproval_costsheetId.costsheetStatus,
                approvalcsStatus: csheet.approvalcsStatus,
                approvalcsCreatedByDetails: csheet.approvalcsCreatedByDetails ? this.toCamelCase(csheet.approvalcsCreatedByDetails) : '-'
              };
            });
          } else {
            this.itemsLoad = false
          }
        },
      );
    } else if (tabName == 'csr_approval') {
      this.itemsLoad = true;
      this.service.getcostsheetReturnApprovalList(this.filteredCSReturnApprovalListParams).subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.itemsLoad = false;
          this.totalRowscsReturnPendingApprovals = rData.data.csReturnPendingApprovals.totalElements;
          this.costsheetreturnpendingListLength = rData.data.csReturnPendingApprovals.length;
          this.csreturnapprovalList = rData.data.csReturnPendingApprovals.content.map((csheet: any) => {
            const totalCostsheet = (csheet.costsheetReturnTotal + csheet.costsheetReturnVAT).toFixed(2);
            return {
              ...csheet,
              supplierBranch: this.toCamelCase(csheet.costsheetReturnBranch.branchName),
              supplierCompany: csheet.costsheetReturnBranch ? this.toCamelCase(csheet.costsheetReturnBranch.branchCompany.companyName) : '-',
              supplierDisplayName: this.toCamelCase(csheet.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName),
              purchaseorderNumber: this.toUpperCase(csheet.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderNumber),
              costsheetDate: this.formatDate(csheet.costsheetReturnCostSheet.costsheetSupplierInvoiceDate),
              costsheetReturnCreatedOn: this.formatDate(csheet.costsheetReturnCreatedOn),
              costsheetTotal: totalCostsheet,
              costsheetStatus: csheet.costsheetReturnCostSheet.costsheetStatus,
              approvalcsStatus: csheet.costsheetReturnStatus,
              costsheetReturnCreatedByDetails: csheet.costsheetReturnCreatedByDetails ? this.toCamelCase(csheet.costsheetReturnCreatedByDetails) : '-'
            };
          });
          this.itemsLoad = false;
        } else {
          this.itemsLoad = false;
        }
      });
    } else if (tabName == 'so_approval') {
      this.itemsLoad = true;
      this.service.getAllsalesApprovalList(this.filteredSOApprovalListParams).subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.itemsLoad = false
          this.totalRowssalesPendingApprovals = rData.data.salesPendingApprovals.totalElements;
          this.salesorderpendingListLength = rData.data.salesPendingCount;
          this.filteredsoapprovalList = this.soapprovalList = rData.data.salesPendingApprovals.content.map((salessheet: any) => {
            const cstotal = salessheet.approvalsales_salesId.salesorderTotal
            const csdiscount = salessheet.approvalsales_salesId.salesorderDiscount;
            const totalCostsheet = (cstotal + salessheet.approvalsales_salesId.salesorderVAT) - (csdiscount);
            return {
              ...salessheet,
              salesCompany: salessheet.approvalsalesCompany ? this.toCamelCase(salessheet.approvalsalesCompany.companyName) : '-',
              customerDisplayName: salessheet.approvalsales_salesId.salesorderCustomer.customerCompanyName ? this.toCamelCase(salessheet.approvalsales_salesId.salesorderCustomer.customerCompanyName) : this.toCamelCase(salessheet.approvalsales_salesId.salesorderCustomer.customerContactName),
              salesorderInvoiceNumber: this.toUpperCase(salessheet.approvalsales_salesId.salesorderNumber),
              salesorderInvoiceDate: this.formatDate(salessheet.approvalsales_salesId.salesorderInvoiceDate),
              salesorderTotal: totalCostsheet.toFixed(2),
              salesorderStatus: salessheet.approvalsales_salesId.salesorderStatus,
              approvalsalesStatus: salessheet.approvalsalesStatus,
              approvalsalesCreatedByDetails: salessheet.approvalsalesCreatedByDetails ? this.toCamelCase(salessheet.approvalsalesCreatedByDetails) : '-'
            };
          });
          this.itemsLoad = false;
        } else {
          this.itemsLoad = false;
        }
      });
    } else if (tabName == 'sor_approval') {
      this.service.getAllsalesReturnApprovalList(this.filteredSORApprovalListParams).subscribe((rData: any) => {
        this.itemsLoad = true
        if (rData.status == "Success") {
          this.itemsLoad = false
          this.totalRowssalesReturnPendingApprovals = rData.data.salesReturnPendingApprovals.totalElements;
          this.salesreturnpendingListLength = rData.data.salesReturnPendingCount;
          this.filteredsorapprovalList = this.sorapprovalList = rData.data.salesReturnPendingApprovals.content.map((salessheet: any) => {
            const cstotal = salessheet.salesReturnTotal;
            const totalCostsheet = (cstotal + salessheet.salesReturnVAT);
            return {
              ...salessheet,
              supplierBranch: this.toCamelCase(salessheet.salesReturnBranch.branchName),
              salesCompany: salessheet.salesReturnSalesOrder.salesorderCompany ? this.toCamelCase(salessheet.salesReturnSalesOrder.salesorderCompany.companyName) : this.toCamelCase(salessheet.salesReturnSalesOrder.salesorderCompany.companyName),
              customerDisplayName: salessheet.salesReturnSalesOrder.salesorderCustomer.customerCompanyName ? this.toCamelCase(salessheet.salesReturnSalesOrder.salesorderCustomer.customerCompanyName) : this.toCamelCase(salessheet.salesReturnSalesOrder.salesorderCustomer.customerContactName),
              salesorderInvoiceNumber: this.toUpperCase(salessheet.salesReturnSalesOrder.salesorderInvoiceNumber),
              salesorderInvoiceDate: this.formatDate(salessheet.salesReturnDate),
              salesorderTotal: totalCostsheet.toFixed(2),
              salesorderStatus: salessheet.salesReturnSalesOrder.salesorderStatus,
              approvalsalesStatus: salessheet.salesReturnStatus,
              salescreatedBy: salessheet.salescreatedBy ? this.toCamelCase(salessheet.salescreatedBy.userName) : '-'
            };
          });
          this.itemsLoad = false;
        } else {
          this.itemsLoad = false;
        }
      });
    }else if(tabName == 'risk_approval'){
      this.itemsLoad = true;
            this.service.getPendingFilteredRiskItemList(this.filteredriskItemParams).subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.totalRows = rData.data.totalElements;
          this.riskItemList = rData.data.content;
          this.totalRows = rData.data.totalElements;
          

  // IMPORTANT: convert 0-based to 1-based
  this.filteredriskItemParams.page = rData.data.number + 1;
  // this.riskItemList = rData.data.content;
          this.riskItemList = rData.data.content.map((item: any) => {
            return {
              ...item,
              imLastPoDate:this.formatDate(item?.imLastPoDate),
              noOfDays: this.calculateDays(item?.imLastPoDate),
              action:item?.imId,
              itemasterIsRiskFlag: item?.itemasterIsRiskFlag,
              imAverageprice:item?.imAverageprice.toFixed(2),
            };
      });
      this.itemsLoad = false;
        }
      });
    }
  }

  calculateDays(date: string) {
    if (!date) return '';

    const lastDate = new Date(date);
    const today = new Date();

    // remove time portion
    lastDate.setHours(0,0,0,0);
    today.setHours(0,0,0,0);

    const diffTime = today.getTime() - lastDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return '1 Day Ago';

    return `${diffDays} Days Ago`;
}
  changeServerPO(data: any) {
    this.filteredPOApprovalListParams.page = data.current_page;
    this.filteredPOApprovalListParams.size = data.pagesize;
    this.changeTab(this.adminTab);
  }

  changeServerPOHistory(data: any) {
    this.filteredPOHistoryApprovalListParams.page = data.current_page;
    this.filteredPOHistoryApprovalListParams.size = data.pagesize;
    this.changeTab(this.adminTab);
  }

  changeServerCS(data: any) {
    this.filteredCSApprovalListParams.page = data.current_page;
    this.filteredCSApprovalListParams.size = data.pagesize;
    this.changeTab(this.adminTab);
  }

  changeServerCSHistory(data: any) {
    this.filteredCSHistoryApprovalListParams.page = data.current_page;
    this.filteredCSHistoryApprovalListParams.size = data.pagesize;
    this.changeTab(this.adminTab);
  }

  changeServerCSReturn(data: any) {
    this.filteredCSReturnApprovalListParams.page = data.current_page;
    this.filteredCSReturnApprovalListParams.size = data.pagesize;
    this.changeTab(this.adminTab);
  }

  changeServerCSReturnHistory(data: any) {
    this.filteredCSReturnHistoryApprovalListParams.page = data.current_page;
    this.filteredCSReturnHistoryApprovalListParams.size = data.pagesize;
    this.changeTab(this.adminTab);
  }

  changeServerSO(data: any) {
    this.filteredSOApprovalListParams.page = data.current_page;
    this.filteredSOApprovalListParams.size = data.pagesize;
    this.changeTab(this.adminTab);
  }

  changeServerSOHistory(data: any) {
    this.filteredSOHistoryApprovalListParams.page = data.current_page;
    this.filteredSOHistoryApprovalListParams.size = data.pagesize;
    this.changeTab(this.adminTab);
  }

  changeServerSOReturn(data: any) {
    this.filteredSORApprovalListParams.page = data.current_page;
    this.filteredSORApprovalListParams.size = data.pagesize;
    this.changeTab(this.adminTab);
  }

  changeServerSOReturnHistory(data: any) {
    this.filteredSORHistoryApprovalListParams.page = data.current_page;
    this.filteredSORHistoryApprovalListParams.size = data.pagesize;
    this.changeTab(this.adminTab);
  }



  DateFilter(event: any, type: string, intialize = false) {
    const value = intialize ? event : event.target.value;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    switch (type) {
      case 'porangeCalendarform':
        if (startDate && endDate) {
          this.filteredPOApprovalListParams['purchaseorderStartDate'] = startDate;
          this.filteredPOApprovalListParams['purchaseorderEndDate'] = endDate;
        } else if (startDate && !endDate) {
          this.filteredPOApprovalListParams['purchaseorderStartDate'] = startDate;
          this.filteredPOApprovalListParams['purchaseorderEndDate'] = startDate;
        }
        break;
      case 'pohistoryrangeCalendarform':
        if (startDate & endDate) {
          this.filteredPOHistoryApprovalListParams['purchaseorderStartDate'] = startDate;
          this.filteredPOHistoryApprovalListParams['purchaseorderEndDate'] = endDate;
        } else if (startDate) {
          this.filteredPOHistoryApprovalListParams['purchaseorderStartDate'] = startDate;
          this.filteredPOHistoryApprovalListParams['purchaseorderEndDate'] = startDate;
        }
        break;
      case 'csrangeCalendarform':
        if (startDate && endDate) {
          this.filteredCSApprovalListParams['costsheetStartDate'] = startDate;
          this.filteredCSApprovalListParams['costsheetEndDate'] = endDate;
        } else if (startDate && !endDate) {
          this.filteredCSApprovalListParams['costsheetStartDate'] = startDate;
          this.filteredCSApprovalListParams['costsheetEndDate'] = startDate;
        }
        break;
      case 'cshistoryrangeCalendarform':
        if (startDate & endDate) {
          this.filteredCSHistoryApprovalListParams['costsheetStartDate'] = startDate;
          this.filteredCSHistoryApprovalListParams['costsheetEndDate'] = endDate;
        } else if (startDate) {
          this.filteredCSHistoryApprovalListParams['costsheetStartDate'] = startDate;
          this.filteredCSHistoryApprovalListParams['costsheetEndDate'] = startDate;
        }
        break;
      case 'csrrangeCalendarform':
        if (startDate && endDate) {
          let date = new Date(endDate);
          date.setDate(date.getDate() + 1);
          let updatedDateStr = date.toISOString().split('T')[0];
          this.filteredCSReturnApprovalListParams['costsheetStartDate'] = startDate;
          this.filteredCSReturnApprovalListParams['costsheetEndDate'] = updatedDateStr;
        } else if (startDate && !endDate) {
          let date = new Date(startDate);
          date.setDate(date.getDate() + 1);
          let updatedDateStr = date.toISOString().split('T')[0];
          this.filteredCSReturnApprovalListParams['costsheetStartDate'] = startDate;
          this.filteredCSReturnApprovalListParams['costsheetEndDate'] = updatedDateStr;
        }
        break;
      case 'csrhrangeCalendarform':
        if (startDate && endDate) {
          let date = new Date(endDate);
          date.setDate(date.getDate() + 1);
          let updatedDateStr = date.toISOString().split('T')[0];
          this.filteredCSReturnHistoryApprovalListParams['costsheetStartDate'] = startDate;
          this.filteredCSReturnHistoryApprovalListParams['costsheetEndDate'] = updatedDateStr;
        } else if (startDate) {
          let date = new Date(startDate);
          date.setDate(date.getDate() + 1);
          let updatedDateStr = date.toISOString().split('T')[0];
          this.filteredCSReturnHistoryApprovalListParams['costsheetStartDate'] = startDate;
          this.filteredCSReturnHistoryApprovalListParams['costsheetEndDate'] = updatedDateStr;
        }
        break;
      case 'sorangeCalendarform':
        if (startDate && endDate) {
          this.filteredSOApprovalListParams['salesorderStartDate'] = startDate;
          this.filteredSOApprovalListParams['salesorderEndDate'] = endDate;
        } else if (startDate && !endDate) {
          this.filteredSOApprovalListParams['salesorderStartDate'] = startDate;
          this.filteredSOApprovalListParams['salesorderEndDate'] = startDate;
        }
        break;
      case 'sohistoryrangeCalendarform':
        if (startDate && endDate) {
          this.filteredSOHistoryApprovalListParams['salesorderStartDate'] = startDate;
          this.filteredSOHistoryApprovalListParams['salesorderEndDate'] = endDate;
        } else if (startDate) {
          this.filteredSOHistoryApprovalListParams['salesorderStartDate'] = startDate;
          this.filteredSOHistoryApprovalListParams['salesorderEndDate'] = startDate;
        }
        break;
      case 'sorrangeCalendarform':
        {
          if (startDate && endDate) {
            let date = new Date(endDate);
            date.setDate(date.getDate() + 1);
            let updatedDateStr = date.toISOString().split('T')[0];
            this.filteredSORApprovalListParams['salesorderStartDate'] = startDate;
            this.filteredSORApprovalListParams['salesorderEndDate'] = updatedDateStr;
          } else if (startDate && !endDate) {
            let date = new Date(startDate);
            date.setDate(date.getDate() + 1);
            let updatedDateStr = date.toISOString().split('T')[0];
            this.filteredSORApprovalListParams['salesorderStartDate'] = startDate;
            this.filteredSORApprovalListParams['salesorderEndDate'] = updatedDateStr;
          }
        }
        break;
      case 'sorhistoryrangeCalendarform':
        if (startDate && endDate) {
          this.filteredSORHistoryApprovalListParams['salesorderStartDate'] = startDate;
          this.filteredSORHistoryApprovalListParams['salesorderEndDate'] = endDate;
        } else if (startDate) {
          this.filteredSORHistoryApprovalListParams['salesorderStartDate'] = startDate;
          this.filteredSORHistoryApprovalListParams['salesorderEndDate'] = startDate;
        }
        break;
      case 'intialize':
        this.filteredPOApprovalListParams['purchaseorderStartDate'] =
          this.filteredPOHistoryApprovalListParams['purchaseorderStartDate'] =
          this.filteredCSApprovalListParams['costsheetStartDate'] =
          this.filteredCSHistoryApprovalListParams['costsheetStartDate'] =
          this.filteredCSReturnApprovalListParams['costsheetStartDate'] =
          this.filteredCSReturnHistoryApprovalListParams['costsheetStartDate'] =
          this.filteredSOApprovalListParams['salesorderStartDate'] =
          this.filteredSOHistoryApprovalListParams['salesorderStartDate'] =
          this.filteredSORApprovalListParams['salesorderStartDate'] =
          this.filteredSORHistoryApprovalListParams['salesorderStartDate'] =
          startDate;
        this.filteredPOApprovalListParams['purchaseorderEndDate'] =
          this.filteredPOHistoryApprovalListParams['purchaseorderEndDate'] =
          this.filteredCSApprovalListParams['costsheetEndDate'] =
          this.filteredCSHistoryApprovalListParams['costsheetEndDate'] =
          this.filteredCSReturnApprovalListParams['costsheetEndDate'] =
          this.filteredCSReturnHistoryApprovalListParams['costsheetEndDate'] =
          this.filteredSOApprovalListParams['salesorderEndDate'] =
          this.filteredSOHistoryApprovalListParams['salesorderEndDate'] =
          this.filteredSORApprovalListParams['salesorderEndDate'] =
          this.filteredSORHistoryApprovalListParams['salesorderEndDate'] = endDate;
    }
  }

  PODateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      let date = new Date(endDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredPOApprovalListParams['purchaseorderStartDate'] = startDate;
      this.filteredPOApprovalListParams['purchaseorderEndDate'] = updatedDateStr;
    } else if (startDate) {
      let date = new Date(startDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredPOApprovalListParams['purchaseorderStartDate'] = startDate;
      this.filteredPOApprovalListParams['purchaseorderEndDate'] = updatedDateStr;
    }
  }

  CSDateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      let date = new Date(endDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredCSApprovalListParams['costsheetStartDate'] = startDate;
      this.filteredCSApprovalListParams['costsheetEndDate'] = updatedDateStr;
    } else if (startDate) {
      let date = new Date(startDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredCSApprovalListParams['costsheetStartDate'] = startDate;
      this.filteredCSApprovalListParams['costsheetEndDate'] = updatedDateStr;
    }
  }

  CSRDateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      let date = new Date(endDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredCSReturnApprovalListParams['costsheetStartDate'] = startDate;
      this.filteredCSReturnApprovalListParams['costsheetEndDate'] = updatedDateStr;
    } else if (startDate) {
      let date = new Date(startDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredCSReturnApprovalListParams['costsheetStartDate'] = startDate;
      this.filteredCSReturnApprovalListParams['costsheetEndDate'] = updatedDateStr;
    }
  }

  SODateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      let date = new Date(endDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredSOApprovalListParams['salesorderStartDate'] = startDate;
      this.filteredSOApprovalListParams['salesorderEndDate'] = updatedDateStr;
    } else if (startDate) {
      let date = new Date(startDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredSOApprovalListParams['salesorderStartDate'] = startDate;
      this.filteredSOApprovalListParams['salesorderEndDate'] = updatedDateStr;
    }
  }

  SORDateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      let date = new Date(endDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredSORApprovalListParams['salesorderStartDate'] = startDate;
      this.filteredSORApprovalListParams['salesorderEndDate'] = updatedDateStr;
    } else if (startDate) {
      let date = new Date(startDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredSORApprovalListParams['salesorderStartDate'] = startDate;
      this.filteredSORApprovalListParams['salesorderEndDate'] = updatedDateStr;
    }
  }

  POHistoryDateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      let date = new Date(endDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredPOHistoryApprovalListParams['purchaseorderStartDate'] = startDate;
      this.filteredPOHistoryApprovalListParams['purchaseorderEndDate'] = updatedDateStr;
    } else if (startDate) {
      let date = new Date(startDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredPOHistoryApprovalListParams['purchaseorderStartDate'] = startDate;
      this.filteredPOHistoryApprovalListParams['purchaseorderEndDate'] = updatedDateStr;
    }
  }

  CSHistoryDateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      let date = new Date(endDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredCSHistoryApprovalListParams['costsheetStartDate'] = startDate;
      this.filteredCSHistoryApprovalListParams['costsheetEndDate'] = updatedDateStr;
    } else if (startDate) {
      let date = new Date(startDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredCSHistoryApprovalListParams['costsheetStartDate'] = startDate;
      this.filteredCSHistoryApprovalListParams['costsheetEndDate'] = updatedDateStr;
    }
  }

  CSRHistoryDateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      let date = new Date(endDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredCSReturnHistoryApprovalListParams['costsheetStartDate'] = startDate;
      this.filteredCSReturnHistoryApprovalListParams['costsheetEndDate'] = updatedDateStr;
    } else if (startDate) {
      let date = new Date(startDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredCSReturnHistoryApprovalListParams['costsheetStartDate'] = startDate;
      this.filteredCSReturnHistoryApprovalListParams['costsheetEndDate'] = updatedDateStr;
    }
  }

  SOHistoryDateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      let date = new Date(endDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredSOHistoryApprovalListParams['salesorderStartDate'] = startDate;
      this.filteredSOHistoryApprovalListParams['salesorderEndDate'] = updatedDateStr;
    } else if (startDate) {
      let date = new Date(startDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredSOHistoryApprovalListParams['salesorderStartDate'] = startDate;
      this.filteredSOHistoryApprovalListParams['salesorderEndDate'] = updatedDateStr;
    }
  }

  SORHistoryDateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      let date = new Date(endDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredSORHistoryApprovalListParams['salesorderStartDate'] = startDate;
      this.filteredSORHistoryApprovalListParams['salesorderEndDate'] = updatedDateStr;
    } else if (startDate) {
      let date = new Date(startDate);
      date.setDate(date.getDate() + 1);
      let updatedDateStr = date.toISOString().split('T')[0];
      this.filteredSORHistoryApprovalListParams['salesorderStartDate'] = startDate;
      this.filteredSORHistoryApprovalListParams['salesorderEndDate'] = updatedDateStr;
    }
  }


  changeSubTab(subTabName: string, intialize = false) {
    this.itemsLoad = true
    const purchaseorderStartDate = intialize ? '' : this.filteredPOHistoryApprovalListParams['purchaseorderStartDate'];
    const purchaseorderEndDate = intialize ? '' : this.filteredPOHistoryApprovalListParams['purchaseorderEndDate'];
    if ((
      (purchaseorderStartDate == '' || purchaseorderStartDate == null) || (purchaseorderEndDate == '' || purchaseorderEndDate == null)
    )) this.POHistoryDateFilter(this.defaultDate, true)
    switch (subTabName) {
      case 'pohistory':
        this.service.getPurchaseApprovalHistoryList(this.filteredPOHistoryApprovalListParams).subscribe((rData: any) => {
          if (rData.status == "Success") {
            this.itemsLoad = false;
            this.totalRowspoHistoryApprovals = rData.data.poHistoryApprovals.totalElements;
            this.filteredapprovalHistoryList = this.approvalHistoryList = rData.data.poHistoryApprovals.content.map((purchase: any) => {
              return {
                ...purchase,
                supplierBranch: purchase.approvalapproval_puchaseId.purchaseorderBranch.branchName,
                supplierCompany: purchase.approvalapproval_puchaseId.purchaseorderCompany.companyName,
                purchaseorderNumber: this.toUpperCase(purchase.approvalapproval_puchaseId.purchaseorderNumber),
                billStatus: purchase.purchaseorderStatus == '0' ? "Created" : "Billed",
                approvalStatus: purchase.approvalpoStatus,
                approvalpoCreatedByDetails: purchase.approvalpoCreatedByDetails ? this.toUpperCase(purchase.approvalpoCreatedByDetails) : '-',
                supplierDisplayName: this.toCamelCase(purchase.approvalapproval_puchaseId.purchaseorderSupplier.supplierDisplayName),
                purchaseorderDate: this.formatDate(purchase.approvalapproval_puchaseId.purchaseorderDate),
              };
            });
            this.itemsLoad = false;
          } else {
            this.itemsLoad = false;
          }
        });
        break;
      case 'cshistory':
        this.service.getCostsheetApprovalHistoryList(this.filteredCSHistoryApprovalListParams).subscribe(
          (rData: any) => {
            this.itemsLoad = true;
            if (rData.status === "Success") {
              this.itemsLoad = false;
              this.totalRowscsHistoryApprovals = rData.data.csHistoryApprovals.totalElements;
              this.filteredcsapprovalHistoryList = this.csapprovalHistoryList = rData.data.csHistoryApprovals.content.map((csheet: any) => {
                const cstotal = csheet.approvalapproval_costsheetId.costsheetTotal;
                const expenseTotal = csheet.approvalapproval_costsheetId.costsheetExpenses
                  .reduce((total: number, expense: any) => total + expense.csexpenseCost, 0);
                const csdiscount = csheet.approvalapproval_costsheetId.costsheetDiscount;
                const totalCostsheet = (cstotal + expenseTotal + csheet.approvalapproval_costsheetId.costsheetVAT) - csdiscount - csheet.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderRoundoff;
                return {
                  ...csheet,
                  supplierCompany: this.toCamelCase(csheet.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderBranch.branchCompany.companyName),
                  supplierBranch: this.toCamelCase(csheet.approvalapproval_costsheetId.costsheetBranch.branchName),
                  supplierDisplayName: this.toCamelCase(csheet.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName),
                  purchaseorderNumber: this.toUpperCase(csheet.approvalapproval_costsheetId.costsheetPurchaseOrder.purchaseorderNumber),
                  costsheetNumber: this.toUpperCase(csheet.approvalapproval_costsheetId.costsheetNumber),
                  costsheetDate: this.formatDate(csheet.approvalapproval_costsheetId.costsheetSupplierInvoiceDate),
                  costsheetTotal: totalCostsheet.toFixed(2),
                  costsheetStatus: csheet.approvalapproval_costsheetId.costsheetStatus,
                  approvalcsStatus: csheet.approvalcsStatus,
                  approvalcsCreatedByDetails: csheet.approvalcsCreatedByDetails ? this.toCamelCase(csheet.approvalcsCreatedByDetails) : '-'
                };
              });
            } else {
              this.itemsLoad = false;
            }
          }
        );
        break;
      case 'csrhistory':
        this.service.getcostsheetReturnHistoryApprovalList(this.filteredCSReturnHistoryApprovalListParams).subscribe((rData: any) => {
          this.itemsLoad = true;
          if (rData.status == "Success") {
            this.itemsLoad = false;
            this.totalRowscsReturnHistoryApprovals = rData.data.csReturnHistoryApprovals.totalElements;
            this.csreturnapprovalHistoryList = rData.data.csReturnHistoryApprovals.content.map((csheet: any) => {
              const totalCostsheet = (csheet.costsheetReturnTotal + csheet.costsheetReturnVAT).toFixed(2);
              return {
                ...csheet,
                supplierBranch: this.toCamelCase(csheet.costsheetReturnBranch.branchName),
                supplierDisplayName: this.toCamelCase(csheet.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName),
                costsheetNumber: this.toUpperCase(csheet.costsheetReturnCostSheet.costsheetNumber),
                purchaseorderNumber: this.toUpperCase(csheet.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderNumber),
                costsheetDate: this.formatDate(csheet.costsheetReturnCostSheet.costsheetSupplierInvoiceDate),
                costsheetTotal: totalCostsheet,
                costsheetStatus: csheet.costsheetReturnCostSheet.costsheetStatus,
                approvalcsStatus: csheet.costsheetReturnStatus,
                costsheetReturnCreatedByDetails: csheet.costsheetReturnCreatedByDetails ? this.toCamelCase(csheet.costsheetReturnCreatedByDetails) : '-'
              };
            });
            this.itemsLoad = false;
          } else {
            this.itemsLoad = false;
          }
        });
        break;
      case 'sohistory':
        this.itemsLoad = true;
        this.service.getSalesOrderHistoryApprovalList(this.filteredSOHistoryApprovalListParams).subscribe((rData: any) => {
          if (rData.status == "Success") {
            this.itemsLoad = false
            this.totalRowssalesHistoryApprovals = rData.data.salesHistoryApprovals.totalElements;
            this.filteredsoapprovalHistoryList = this.soapprovalHistoryList = rData.data.salesHistoryApprovals.content.map((salessheet: any) => {
              const cstotal = salessheet.approvalsales_salesId.salesorderTotal
              const csdiscount = salessheet.approvalsales_salesId.salesorderDiscount;
              const totalCostsheet = (cstotal + salessheet.approvalsales_salesId.salesorderVAT) - (csdiscount);
              return {
                ...salessheet,
                salesCompany: salessheet?.approvalsalesCompany?.companyName,
                customerDisplayName: salessheet.approvalsales_salesId.salesorderCustomer.customerCompanyName ? this.capitalize(salessheet.approvalsales_salesId.salesorderCustomer.customerCompanyName) : this.capitalize(salessheet.approvalsales_salesId.salesorderCustomer.customerContactName),
                salesorderInvoiceNumber: this.toUpperCase(salessheet.approvalsales_salesId.salesorderNumber),
                salesorderInvoiceDate: this.formatDate(salessheet.approvalsales_salesId.salesorderInvoiceDate),
                salesorderTotal: totalCostsheet.toFixed(2),
                salesorderStatus: salessheet.approvalsales_salesId.salesorderStatus,
                approvalsalesStatus: salessheet.approvalsalesStatus,
                approvalsalesCreatedByDetails: salessheet.approvalsalesCreatedByDetails ? this.toUpperCase(salessheet.approvalsalesCreatedByDetails) : '-'
              };
            });
            this.itemsLoad = false;
          } else {
            this.itemsLoad = false;
          }
        });
        break;
      case 'sorhistory':
        this.service.getsalesReturnApprovalHistoryList(this.filteredSORHistoryApprovalListParams).subscribe((rData: any) => {
          this.itemsLoad = true
          if (rData.status == "Success") {
            this.itemsLoad = false;
            this.totalRowssalesReturnHistoryApprovals = rData.data.salesReturnHistoryApprovals.totalElements;
            this.filteredsorapprovalHistoryList = this.sorapprovalHistoryList = rData.data.salesReturnHistoryApprovals.content.map((salessheet: any) => {
              const cstotal = salessheet.salesReturnTotal;
              const totalCostsheet = (cstotal + salessheet.salesReturnVAT);
              return {
                ...salessheet,
                supplierBranch: this.toCamelCase(salessheet.salesReturnBranch.branchName),
                salesCompany: this.toCamelCase(salessheet.salesReturnSalesOrder.salesorderCompany.companyName),
                customerDisplayName: salessheet.salesReturnSalesOrder.salesorderCustomer.customerCompanyName ? this.toCamelCase(salessheet.salesReturnSalesOrder.salesorderCustomer.customerCompanyName) : this.toCamelCase(salessheet.salesReturnSalesOrder.salesorderCustomer.customerContactName),
                salesorderInvoiceNumber: this.toUpperCase(salessheet.salesReturnSalesOrder.salesorderNumber),
                salesorderInvoiceDate: this.formatDate(salessheet.salesReturnDate),
                salesorderTotal: totalCostsheet.toFixed(2),
                salesorderStatus: salessheet.salesReturnSalesOrder.salesorderStatus,
                approvalsalesStatus: salessheet.salesReturnStatus,
                salescreatedBy: salessheet.salescreatedBy ? this.toCamelCase(salessheet.salescreatedBy.userName) : '-'
              };
            });
            this.itemsLoad = false;
          } else {
            this.itemsLoad = false;
          }
        });
        break;
      default:
        this.itemsLoad = false;
        break;
    }
  }

  changeServer(event: any) {

    console.log("Table Event:", event);

    // Pagination
    if (event.current_page) {
      this.filteredriskItemParams.page = event.current_page;
    }

    if (event.pagesize) {
      this.filteredriskItemParams.size = event.pagesize;
    }
      this.filteredriskItemParams.sortField = event.sort_column;
      this.filteredriskItemParams.sortOrder = event.sort_direction;
    this.changeTab('risk_approval');
}
getClassInfo(cls: string) {

  if (!cls) return { icon: '', label: 'Unclassified', color: 'bg-gray-200 text-gray-600' };

  if (cls === 'DEAD')
    return { icon: '🔴', label: 'High Risk Stock', color: 'bg-red-100 text-red-700' };

  if (cls === 'NEW')
    return { icon: '🟣', label: 'New Stock', color: 'bg-purple-100 text-purple-700' };

  const green  = ['AF','BF','CF'];
  const blue   = ['AN','BN','CN'];
  const yellow = ['AS','BS','CS'];

  if (green.includes(cls))
    return { icon: '🟢', label: 'Fast Moving', color: 'bg-green-100 text-green-700' };

  if (blue.includes(cls))
    return { icon: '🔵', label: 'Normal Moving', color: 'bg-blue-100 text-blue-700' };

  if (yellow.includes(cls))
    return { icon: '🟡', label: 'Slow Moving', color: 'bg-yellow-100 text-yellow-700' };

  return { icon: '', label: 'Unclassified', color: 'bg-gray-200 text-gray-600' };
}
  copyFilters(subTabName: string) {
    if (subTabName === "pohistory") {
      this.filteredPOHistoryApprovalListParams = {
        'companyId': this.filteredPOApprovalListParams['companyId'] ?? '',
        'branchId': this.filteredPOApprovalListParams['branchId'] ?? '',
        'purchaseorderStatus': this.filteredPOApprovalListParams['purchaseorderStatus'] ?? null,
        'purchaseorderStartDate': this.filteredPOApprovalListParams['purchaseorderStartDate'] ?? '',
        'purchaseorderEndDate': this.filteredPOApprovalListParams['purchaseorderEndDate'] ?? '',
        'supplierName': this.filteredPOApprovalListParams['supplierName'] ?? '',
        'page': this.filteredPOApprovalListParams['page'] ?? 0,
        'size': this.filteredPOApprovalListParams['size'] ?? 20
      }
      this.changeSubTab(subTabName)
    } else if (subTabName === "cshistory") {
      this.filteredCSHistoryApprovalListParams = {
        'companyId': this.filteredCSApprovalListParams['companyId'] ?? '',
        'branchId': this.filteredCSApprovalListParams['branchId'] ?? '',
        'costsheetStatus': this.filteredCSApprovalListParams['costsheetStatus'] ?? null,
        'costsheetStartDate': this.filteredCSApprovalListParams['costsheetStartDate'] ?? '',
        'costsheetEndDate': this.filteredCSApprovalListParams['costsheetEndDate'] ?? '',
        'supplierName': this.filteredCSApprovalListParams['supplierName'] ?? '',
        'page': this.filteredCSApprovalListParams['page'] ?? 0,
        'size': this.filteredCSApprovalListParams['size'] ?? 20
      }
      this.changeSubTab(subTabName)
    } else if (subTabName === "csrhistory") {
      this.filteredCSReturnHistoryApprovalListParams = {
        'companyId': this.filteredCSReturnApprovalListParams['companyId'] ?? '',
        'branchId': this.filteredCSReturnApprovalListParams['branchId'] ?? '',
        'costsheetStatus': this.filteredCSReturnApprovalListParams['costsheetStatus'] ?? null,
        'costsheetStartDate': this.filteredCSReturnApprovalListParams['costsheetStartDate'] ?? '',
        'costsheetEndDate': this.filteredCSReturnApprovalListParams['costsheetEndDate'] ?? '',
        'supplierName': this.filteredCSReturnApprovalListParams['supplierName'] ?? '',
        'page': this.filteredCSReturnApprovalListParams['page'] ?? 0,
        'size': this.filteredCSReturnApprovalListParams['size'] ?? 20
      }
      this.changeSubTab(subTabName)
    } else if (subTabName === "sohistory") {
      this.filteredSOHistoryApprovalListParams = {
        'companyId': this.filteredSOApprovalListParams['companyId'] ?? '',
        'branchId': this.filteredSOApprovalListParams['branchId'] ?? '',
        'salesorderStartDate': this.filteredSOApprovalListParams['salesorderStartDate'] ?? '',
        'salesorderEndDate': this.filteredSOApprovalListParams['salesorderEndDate'] ?? '',
        'customerName': this.filteredSOApprovalListParams['customerName'] ?? '',
        'page': this.filteredSOApprovalListParams['page'] ?? 0,
        'size': this.filteredSOApprovalListParams['size'] ?? 20
      }
      this.changeSubTab(subTabName)
    } else if (subTabName === "sorhistory") {
      this.filteredSORHistoryApprovalListParams = {
        'companyId': this.filteredSORApprovalListParams['companyId'] ?? '',
        'branchId': this.filteredSORApprovalListParams['branchId'] ?? '',
        'salesorderStartDate': this.filteredSORApprovalListParams['salesorderStartDate'] ?? '',
        'salesorderEndDate': this.filteredSORApprovalListParams['salesorderEndDate'] ?? '',
        'customerName': this.filteredSORApprovalListParams['customerName'] ?? '',
        'page': this.filteredSORApprovalListParams['page'] ?? 0,
        'size': this.filteredSORApprovalListParams['size'] ?? 20
      }
      this.changeSubTab(subTabName)
    }
    // this.filteredAllapprovalHistoryListParams = {
    //   'companyId': this.filteredapprovalListParams['companyId'] ?? null,
    //   'branchId': this.filteredapprovalListParams['branchId'] ?? null,
    //   'purchaseorderStatus': this.filteredapprovalListParams['purchaseorderStatus'] ?? null,
    //   'supplierName': this.filteredapprovalListParams['supplierName'] ?? '',
    //   'purchaseorderStartDate': this.filteredapprovalListParams['purchaseorderStartDate'] ?? '',
    //   'purchaseorderEndDate': this.filteredapprovalListParams['purchaseorderEndDate'] ?? '',
    //   'costsheetStatus': this.filteredapprovalListParams['costsheetStatus'] ?? null,
    //   'customerName': this.filteredapprovalListParams['customerName'] ?? null,
    //   'page': this.filteredapprovalListParams['page'] ?? 0,
    //   'size': this.filteredapprovalListParams['size'] ?? 20
    // }
    // this.changeSubTab(subTabName)
  }

    togglePurchasePreviousHistoryModal(item: any, index: number, preserveTab: boolean = false): void {
      this.loadHistory(item, 'purchase', preserveTab);
    }

        private loadHistory(item: any, type: 'purchase' | 'sales', preserveTab: boolean = false): void {
            if (!preserveTab) this.PreviousHistoryModal.open();
            this.averagePrice = item?.imAverageprice;
            this.isHistoryLoading = true;
            this.poHistory = true;
            this.service.getItem_transaction_details_by_masterId({
                itemMasterId: item?.imId,
                companyId: this.filteredriskItemParams.companyId,
                page: this.filteredParams.page - 1,
                size: this.filteredParams.size,
            }).subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    this.poHistory = false;
                    const purchaseHistory = rData.data.purchaseHistory;
                    const purchaseReturnHistory = rData.data.purchaseReturnHistory;
                    this.totalRowsPO = purchaseHistory.totalElements;
                    this.purchaseTotal = rData.data.totalPurchaseCostSumPO;
                    this.purchaseHistoryList = purchaseHistory.content.map((item: any) => ({
                        ...item,
                        supplierName: item.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierDisplayName || 'Unknown Supplier',
                        costsheetNumber: this.capitalize(item.costsheetInvoiceNumber),
                        costsheetUpdatedOn: this.formatDate(item.costsheetApprovedDate),
                        Qty: item.costsheetItems[0].costsheetItemQuantity,
                        type: 0,
                        referenceNo: item.costsheetSupplierInvoiceNumber
                    }));
                    purchaseReturnHistory.content.forEach((item: any) => {
                        this.purchaseHistoryList.push({
                            ...item,
                            supplierName: item.costsheetReturnCostSheet?.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierDisplayName || 'Unknown Supplier',
                            costsheetNumber: this.capitalize(item.costsheetReturnInvoiceNumber),
                            costsheetUpdatedOn: this.formatDate(item.costsheetReturnDate),
                            Qty: -item.costsheetReturnItems[0].csReturnItemQuantity,
                            type: 1,
                            referenceNo: item.costsheetReturnCostSheet?.costsheetInvoiceNumber
                        });
                    });
                    const saleHistory = rData.data.saleHistory;
                    this.totalRowsSO = saleHistory.totalElements;
                    this.salesTotal = rData.data.totalUnitCostSumSO;
                    this.salesHistoryList = saleHistory.content.map((item: any) => ({
                        ...item,
                        customerName: item.salesorderCustomer.customerContactName
                            ? item.salesorderCustomer.customerContactName
                            : item.salesorderCustomer.customerCompanyName,
                        salesorderInvoiceDate: this.formatDate(item.salesorderInvoiceDate),
                    }));
                    this.updateStockAndPrice(item, rData);
                    this.isHistoryLoading = false;
                    
                } else {
                    this.isHistoryLoading = false;
                    this.appService.createToast(`Can't fetch ${type} details`, 'danger');
                }
            });
        }
      private updateStockAndPrice(item: any, rData: any): void {
        if (item?.imAverageprice) {
            const filteredRow = this.salesMarginData.find(
                (row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                    row.marginType === 1 &&
                    item?.imAverageprice >= row.marginLimitStart &&
                    item?.imAverageprice <= row.marginLimitEnd
            );
            this.salesMargin = filteredRow ? filteredRow.marginSales : '0';
        }
        this.partnumber = item?.imNumber;
        this.brandname = item?.imBrandName;
        this.presentStock = rData.data.totalStock;
        this.newStock = rData.data.totalStock;
        const avg = Number(item?.imAverageprice || 0);
        this.presentAvgcost = Number(avg.toFixed(2));
        this.newAvgcost = Number(avg.toFixed(2));
        this.presentRSP = parseFloat((
            (parseFloat(item?.imAverageprice) * parseFloat(this.salesMargin)) +
            parseFloat(item?.imAverageprice)
        ).toFixed(2));
        this.newRSP = (this.newAvgcost * parseFloat(this.salesMargin) + this.newAvgcost).toFixed(2);
        this.typename = item?.imTypeName;
    }
  navigateToPurchaseOrderApproval(value: any) {
    this.router.navigate(['/access-module/settings/admin-approvals/admin-approvals-list/po-approval'], { queryParams: { param: btoa(btoa(value)) } });
  }

  navigateToSalesOrderApproval(value: any) {
    this.router.navigate(['/access-module/settings/admin-approvals/admin-approvals-list/sales-approval'], { queryParams: { param: btoa(btoa(value)) } });
  }

  navigateToSalesOrderReturnApproval(value: any) {
    this.router.navigate(['/access-module/settings/admin-approvals/sales-return-approval'], { queryParams: { param: btoa(btoa(value)) } });
  }

  navigateToCostSheetApproval(value: any) {
    this.router.navigate(['/access-module/settings/admin-approvals/admin-approvals-list/cs-approval'], { queryParams: { param: btoa(btoa(value)) } });
  }

  navigateToCostSheetReturnApproval(value: any) {
    this.router.navigate(['/access-module/settings/admin-approvals/cs-return-approval'], { queryParams: { param: btoa(btoa(value)) } });
  }

  onAccept(row: any, index: number) {
  console.log('Accepted:', row);
            this.service.updatePendingDailyRiskpurchaseItemStatus({
                itemasterId: row?.imId,
                status: 2
            }).subscribe((rData: any) => {
              if (rData.status === 'Success') {
                this.appService.createToast('Item has been successfully hidden from Risk Items', 'success');
                this.changeTab('risk_approval');
                }
            });
  // Example:
  row.status = 'ACCEPTED';

}

onReject(row: any, index: number) {
  console.log('Rejected:', row);
            this.service.updatePendingDailyRiskpurchaseItemStatus({
                itemasterId: row?.imId,
                status: 0
            }).subscribe((rData: any) => {
              if (rData.status === 'Success') {
                this.appService.createToast('Item  hidden  request has been  Rejected successfully', 'success');
                this.changeTab('risk_approval');
                }
            });
  // Example:
  row.status = 'REJECTED';
}
}
