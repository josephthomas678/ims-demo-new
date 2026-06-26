import { NgModule } from '@angular/core';
import { BrowserModule, Title } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';


//Routes
import { routes } from './app.route';

import { AppComponent } from './app.component';

// service
import { AppService } from './service/app.service';

// store
import { StoreModule } from '@ngrx/store';
import { indexReducer } from './store/index.reducer';

// i18n
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

// headlessui
import { MenuModule } from 'headlessui-angular';

// perfect-scrollbar
import { NgScrollbarModule } from 'ngx-scrollbar';

//dateRange Flat picker

import { Ng2FlatpickrModule } from 'ng2-flatpickr';

// dashboard
import { IndexComponent } from './index';

// Layouts
import { AppLayout } from './layouts/app-layout';
import { AuthLayout } from './layouts/auth-layout';

//directives
import { TrimInputDirective } from './directives/trim-input/trim-input.directive';

import { HeaderComponent } from './layouts/header';
import { FooterComponent } from './layouts/footer';
import { SidebarComponent } from './layouts/sidebar';
import { ThemeCustomizerComponent } from './layouts/theme-customizer';
import { IconModule } from './shared/icon/icon.module';
import { StaffLoginComponent } from './pre-auth/staff-login/staff-login.component';
import { SupplierCreateComponent } from './ims-system/purchase/supplier/supplier-create/supplier-create.component';
import { CustomerCreateComponent } from './ims-system/sales/customer/customer-create/customer-create.component';

import { NgxTippyModule } from 'ngx-tippy-wrapper';
import { NgSelectModule } from '@ng-select/ng-select';
import { DataTableModule } from '@bhplugin/ng-datatable';
import { NgApexchartsModule } from 'ng-apexcharts';

import { SupplierListComponent } from './ims-system/purchase/supplier/supplier-list/supplier-list.component';
import { SupplierList2Component } from './ims-system/purchase/supplier/supplier-list2/supplier-list2/supplier-list2.component';
import { ItemSettingsComponent } from './ims-system/settings/item settings/item-settings/item-settings.component';
import { SupplierList2tempComponent } from './ims-system/purchase/supplier/supplier-list2temp/supplier-list2temp/supplier-list2temp.component';
import { GeneralSettingsComponent } from './ims-system/settings/general settings/general-settings.component';
import { SupplierEditComponent } from './ims-system/purchase/supplier/supplier-edit/supplier-edit.component';
import { UserListComponent } from './ims-system/settings/users/user-list/user-list.component';
import { ModalModule } from 'angular-custom-modal';
import { OrganizationSettingsComponent } from './ims-system/settings/organization/organization-settings/organization-settings.component';
import { CompanyEditComponent } from './ims-system/settings/organization/company-settings/company-edit/company-edit.component';
import { CompanyCreateComponent } from './ims-system/settings/organization/company-settings/company-create/company-create.component';
import { BranchEditComponent } from './ims-system/settings/organization/branch-settings/branch-edit/branch-edit.component';
import { BranchCreateComponent } from './ims-system/settings/organization/branch-settings/branch-create/branch-create.component';
import { CompanyViewComponent } from './ims-system/settings/organization/company-settings/company-view/company-view.component';
import { SupplierDetailsComponent } from './ims-system/purchase/supplier/supplier-view/supplier-details/supplier-details.component';
import { SupplierPaymentsettingsComponent } from './ims-system/purchase/supplier/supplier-view/supplier-payment-settings/supplier-paymentsettings.component';
import { SupplierAddresssettingsComponent } from './ims-system/purchase/supplier/supplier-view/supplier-address-settings/supplier-addresssettings.component';
import { SupplierTransactionsComponent } from './ims-system/purchase/supplier/supplier-view/supplier-transactions/supplier-transactions.component';
import { UserrolelistComponent } from './ims-system/settings/user-role/user-role-list/userrolelist.component';
import { ItemsettingsbrandComponent } from './ims-system/settings/item settings/item-settings-view/item-settings-brand/itemsettingsbrand.component';
import { ItemsettingstypeComponent } from './ims-system/settings/item settings/item-settings-view/item-settings-type/itemsettingstype.component';
import { ItemsettingscategoryComponent } from './ims-system/settings/item settings/item-settings-view/item-settings-category/itemsettingscategory.component';
import { ItemsettingssubcategoryComponent } from './ims-system/settings/item settings/item-settings-view/item-settings-subcategory/itemsettingssubcategory.component';
import { ItemsettingsunitComponent } from './ims-system/settings/item settings/item-settings-view/item-settings-unit/itemsettingsunit.component';
import { ItemsettingscolorComponent } from './ims-system/settings/item settings/item-settings-view/item-settings-color/itemsettingscolor.component';
import { BranchviewComponent } from './ims-system/settings/organization/branch-settings/branch-view/branchview.component';
import { MasterDashComponent } from './ims-system/master-dash/master-dash.component';
import { OrganizationCreateComponent } from './ims-system/settings/organization/organization-create/organization-create.component';
import { CompanyOnboardingComponent } from './ims-system/settings/organization/company-onboarding/company-onboarding.component';
import { BranchOnboardingComponent } from './ims-system/settings/organization/branch-onboarding/branch-onboarding.component';
import { TextMaskModule } from 'angular2-text-mask';
import { UserrolecreateComponent } from './ims-system/settings/user-role/user-role-create/userrolecreate.component';
import { UserroleupdateComponent } from './ims-system/settings/user-role/user-role-update/userroleupdate.component';
import { ItemmasterlistComponent } from './ims-system/inventory/itemmasterlist/itemmasterlist.component';
import { ItemMasterCreateComponent } from './ims-system/inventory/item-master-create/item-master-create.component';
import { ItemMasterUpdateComponent } from './ims-system/inventory/item-master-update/item-master-update.component';
import { UserCreateComponent } from './ims-system/settings/users/user-create/user-create.component';
import { PurchaseorderListComponent } from './ims-system/purchase/purchase-order/purchase-order-list/purchaseorder-list.component';
import { PurchaseorderCreateComponent } from './ims-system/purchase/purchase-order/purchase-order-create/purchaseorder-create.component';
import { CustomerListComponent } from './ims-system/sales/customer/customer-list/customer-list.component';
import { CustomerAddresssettingComponent } from './ims-system/sales/customer/customer-view/customer-addresssetting/customer-addresssetting.component';
import { CustomerPaymentsettingComponent } from './ims-system/sales/customer/customer-view/customer-paymentsettings/customer-paymentsetting.component';
import { CustomerOrderhistoryComponent } from './ims-system/sales/customer/customer-view/customer-orderhistory/customer-orderhistory.component';
import { CustomerPaymenthistoryComponent } from './ims-system/sales/customer/customer-view/customer-paymenthistory/customer-paymenthistory.component';
import { SalesOrderlistComponent } from './ims-system/sales/sales-order/sales-order-list/sales-orderlist.component';
import { SalesOrdercreateComponent } from './ims-system/sales/sales-order/sales-order-create/sales-ordercreate.component';
import { NgxNumberSpinnerModule } from 'ngx-number-spinner';
import { CustomerUpdateComponent } from './ims-system/sales/customer/customer-update/customer-update.component';
import { CostSheetListComponent } from './ims-system/purchase/cost-sheet/cost-sheet-list/cost-sheet-list.component';
import { CostSheetCreateComponent } from './ims-system/purchase/cost-sheet/cost-sheet-create/cost-sheet-create.component';
import { UserUpdateComponent } from './ims-system/settings/users/user-update/user-update.component';
import { PurchaseapprovalComponent } from './ims-system/settings/admin-approvals/purchaseapproval/purchaseapproval.component';
import { SalesOrderInvoiceComponent } from './ims-system/sales/sales-order-invoice/sales-order-invoice-view/sales-order-invoice.component';
import { SalesOrderInvoiceListComponent } from './ims-system/sales/sales-order-invoice/sales-order-invoice-list/sales-order-invoice-list.component';
import { SalesQuotationListComponent } from './ims-system/sales/sales-quotation/sales-quotation-list/sales-quotation-list.component';
import { SalesQuotationCreateComponent } from './ims-system/sales/sales-quotation/sales-quotation-create/sales-quotation-create.component';
import { AutocompleteLibModule } from 'angular-ng-autocomplete';
import { AdminApprovalsListComponent } from './ims-system/settings/admin-approvals/admin-approvals-list/admin-approvals-list.component';
import { CostSheetEditComponent } from './ims-system/purchase/cost-sheet/cost-sheet-edit/cost-sheet-edit.component';
import { CostSheetReturnComponent } from './ims-system/purchase/cost-sheet/cost-sheet-return/cost-sheet-return.component';
import { CostSheetReturnListComponent } from './ims-system/purchase/cost-sheet/cost-sheet-return-list/cost-sheet-return-list.component';
import { SalesQuotationUpdateComponent } from './ims-system/sales/sales-quotation/sales-quotation-update/sales-quotation-update.component';
import { SalesQuotationVersionComponent } from './ims-system/sales/sales-quotation/sales-quotation-version/sales-quotation-version.component';
import { PoCreateNewComponent } from './ims-system/purchase/po-new/po-create-new/po-create-new.component';
import { CostsheetapprovalListComponent } from './ims-system/settings/admin-approvals/costsheetapproval-list/costsheetapproval-list.component';
import { CostsheetapprovalComponent } from './ims-system/settings/admin-approvals/costsheetapproval/costsheetapproval.component';
import { ItemSettingsItemListComponent } from './ims-system/settings/item settings/item-settings-view/item-settings-item/item-settings-item-list/item-settings-item-list.component';
import { ItemSettingsItemCreateComponent } from './ims-system/settings/item settings/item-settings-view/item-settings-item/item-settings-item-create/item-settings-item-create.component';
import { ItemSettingsItemEditComponent } from './ims-system/settings/item settings/item-settings-view/item-settings-item/item-settings-item-edit/item-settings-item-edit.component';
import { ItemMasterNewListComponent } from './ims-system/inventory/item-master-new-list/item-master-new-list.component';
import { ItemMasterNewCreateComponent } from './ims-system/inventory/item-master-new-create/item-master-new-create.component';
import { ItemQueryListComponent } from './ims-system/inventory/item-query-list/item-query-list.component';
import { SalesOrderReceiptListComponent } from './ims-system/sales/sales-order-receipt/sales-order-receipt-list/sales-order-receipt-list.component';
import { SalesOrderReceiptViewComponent } from './ims-system/sales/sales-order-receipt/sales-order-receipt-view/sales-order-receipt-view.component';
import { EmailQuoteComponent } from './ims-system/sales/email-quote/email-quote.component';
import { QuillModule } from 'ngx-quill';
import { SalesapprovalComponent } from './ims-system/settings/admin-approvals/salesapproval/salesapproval.component';
import { SalesQuotationCreateNewComponent } from './ims-system/sales/sales-quotation/sales-quotation-create-new/sales-quotation-create-new.component';
import { SalesOrderReturnListComponent } from './ims-system/sales/sales-order-return-list/sales-order-return-list.component';
import { SalesOrderReturnComponent } from './ims-system/sales/sales-order-return/sales-order-return.component';
import { CostsheetReturnApprovalComponent } from './ims-system/settings/admin-approvals/costsheet-return-approval/costsheet-return-approval.component';
import { SalesOrderSettlementFinalComponent } from './ims-system/accounts/sales-order-settlement-final/sales-order-settlement-final.component';
import { SalesReturnApprovalComponent } from './ims-system/settings/admin-approvals/sales-return-approval/sales-return-approval.component';
import { SalesOrderSettlementListComponent } from './ims-system/accounts/sales-order-settlement/sales-order-settlement-list/sales-order-settlement-list.component';
import { SalesOrderSettlementCreateComponent } from './ims-system/accounts/sales-order-settlement/sales-order-settlement-create/sales-order-settlement-create.component';
import { PurchaseOrderSettlementCreateComponent } from './ims-system/accounts/purchase-order-settlement/purchase-order-settlement-create/purchase-order-settlement-create.component';
import { PurchaseOrderSettlementListComponent } from './ims-system/accounts/purchase-order-settlement/purchase-order-settlement-list/purchase-order-settlement-list.component';
import { PurchaseOrderSettlementViewComponent } from './ims-system/accounts/purchase-order-settlement/purchase-order-settlement-view/purchase-order-settlement-view.component';
import { SalesOrderSettlementViewComponent } from './ims-system/accounts/sales-order-settlement/sales-order-settlement-view/sales-order-settlement-view.component';
import { CostSheetReturnViewComponent } from './ims-system/purchase/cost-sheet/cost-sheet-return-view/cost-sheet-return-view.component';
import { SalesReturnViewComponent } from './ims-system/sales/sales-return-view/sales-return-view.component';
import { ItemBinAllocationComponent } from './ims-system/inventory/item-bin-allocation/item-bin-allocation.component';
import { PurchaseSummaryComponent } from './ims-system/purchase/purchase-summary/purchase-summary.component';
import { SalesSummaryComponent } from './ims-system/sales/sales-summary/sales-summary.component';
import { PurchaseRequestComponent } from './ims-system/sales/purchase-request/purchase-request.component';
import { PurchaseRequestCreateComponent } from './ims-system/sales/purchase-request/purchase-request-create/purchase-request-create.component';
import { SupplierContactsComponent } from './ims-system/purchase/supplier/supplier-view/supplier-contacts/supplier-contacts.component';
import { CustomerStatementComponent } from './ims-system/accounts/customer-statement/customer-statement.component';
import { PurchaseRequestListComponent } from './ims-system/sales/purchase-request/purchase-request-list/purchase-request-list.component';
import { LastYearMonthsPipe } from './pipe/last-year-months.pipe';
import { SalesOrderCreateQuotationComponent } from './ims-system/sales/sales-order/sales-order-create-quotation/sales-order-create-quotation.component';
import { HasPermissionDirective } from './directives/has-feature.directive';
import { HasAnyPermissionDirective } from './directives/has-any-permission.directive';
import { SalesOrderlistFilterComponent } from './ims-system/sales/sales-order/sales-order-list/sales-orderlist-filter/sales-orderlist-filter.component';
import { SalesOrderInvoiceFilterComponent } from './ims-system/sales/sales-order-invoice/sales-order-invoice-list/sales-order-invoice-filter/sales-order-invoice-filter.component';
import { PurchaseRequestListFilterComponent } from './ims-system/sales/purchase-request/purchase-request-list-filter/purchase-request-list-filter.component';
import { PurchaseOrderListFilterComponent } from './ims-system/purchase/purchase-order/purchase-order-list/purchase-order-list-filter/purchase-order-list-filter.component';
import { CostSheetListFilterComponent } from './ims-system/purchase/cost-sheet/cost-sheet-list/cost-sheet-list-filter/cost-sheet-list-filter.component';
import { CostSheetReturnListFilterComponent } from './ims-system/purchase/cost-sheet/cost-sheet-return-list/cost-sheet-return-list-filter/cost-sheet-return-list-filter.component';
import { UserPurchaseRequestListFilterComponent } from './ims-system/sales/purchase-request/purchase-request-list/user-purchase-request-list-filter/user-purchase-request-list-filter.component';
import { ItemMasterNewListFilterComponent } from './ims-system/inventory/item-master-new-list/item-master-new-list-filter/item-master-new-list-filter.component';
import { ItemQueryListFilterComponent } from './ims-system/inventory/item-query-list/item-query-list-filter/item-query-list-filter.component';
import { SalesOrderReturnListFilterComponent } from './ims-system/sales/sales-order-return-list/sales-order-return-list-filter/sales-order-return-list-filter.component';
import { IncomeReportComponent } from './ims-system/accounts/income-report/income-report.component';
import { SalesSummaryFilterComponent } from './ims-system/sales/sales-summary/sales-summary-filter/sales-summary-filter.component';
import { PurchaseSummaryFilterComponent } from './ims-system/purchase/purchase-summary/purchase-summary-filter/purchase-summary-filter.component';
import { EmailPoComponent } from './ims-system/purchase/email-po/email-po.component';
import { PoEmailTemplateComponent } from './ims-system/settings/email-template/po-email-template/po-email-template.component';
import { SqEmailTemplateComponent } from './ims-system/settings/email-template/sq-email-template/sq-email-template.component';
import { CreditOutstandingComponent } from './ims-system/accounts/credit-outstanding/credit-outstanding.component';
import { SupplierOutstandingComponent } from './ims-system/accounts/supplier-outstanding/supplier-outstanding.component';
import { EmailTemplateComponent } from './ims-system/settings/email-template/email-template/email-template.component';
import { EmailCustomerComponent } from './ims-system/accounts/email-customer/email-customer.component';
import { IncentiveCreateComponent } from './ims-system/settings/incentive/incentive-create/incentive-create.component';
import { NgxGaugeModule } from 'ngx-gauge';
import { IncentiveSettingsComponent } from './ims-system/settings/incentive/incentive-settings/incentive-settings.component';
import { MonthlyIncentivesComponent } from './ims-system/settings/incentive/monthly-incentives/monthly-incentives.component';
import { SalesQuotationListFilterComponent } from './ims-system/sales/sales-quotation/sales-quotation-list/sales-quotation-list-filter/sales-quotation-list-filter.component';
import { BranchtransferRequestComponent } from './ims-system/branch-transfer/branchtransfer-request/branchtransfer-request.component';
import { AdminDashComponent } from './ims-system/master-dash/admin-dash/admin-dash.component';
import { SalesDashComponent } from './ims-system/master-dash/sales-dash/sales-dash.component';
import { PurchaseDashComponent } from './ims-system/master-dash/purchase-dash/purchase-dash.component';
import { AccountsDashComponent } from './ims-system/master-dash/accounts-dash/accounts-dash.component';
import { BranchtransferRequestListComponent } from './ims-system/branch-transfer/branchtransfer-request-list/branchtransfer-request-list.component';
import { BranchtransferRequestRespondViewComponent } from './ims-system/branch-transfer/branchtransfer-request-respond-view/branchtransfer-request-respond-view.component';
import { DailyStockStatusModuleComponent } from './ims-system/reports/daily-stock-status-module/daily-stock-status-module.component';
import { StockReportModuleComponent } from './ims-system/reports/stock-report-module/stock-report-module.component';
import { PartsAgeReportComponent } from './ims-system/reports/parts-age-report/parts-age-report.component';
import { BranchtransferReceiveComponent } from './ims-system/branch-transfer/branchtransfer-receive/branchtransfer-receive.component';
import { MarketingDashComponent } from './ims-system/master-dash/marketing-dash/marketing-dash.component';
import { TopTilesComponent } from './ims-system/master-dash/dash-utils/top-tiles/top-tiles.component';
import { StockCardComponent } from './ims-system/master-dash/dash-utils/stock-card/stock-card.component';
import { SalesCardComponent } from './ims-system/master-dash/dash-utils/sales-card/sales-card.component';
import { SalesGraphComponent } from './ims-system/master-dash/dash-utils/sales-graph/sales-graph.component';
import { CashcreditGraphComponent } from './ims-system/master-dash/dash-utils/cashcredit-graph/cashcredit-graph.component';
import { SalesmanCardComponent } from './ims-system/master-dash/dash-utils/salesman-card/salesman-card.component';
import { TopCustomersComponent } from './ims-system/master-dash/dash-utils/top-customers/top-customers.component';
import { BranchIncentiveComponent } from './ims-system/master-dash/dash-utils/branch-incentive/branch-incentive.component';
import { StockCheckModuleComponent } from './ims-system/inventory/stock-check-module/stock-check-module.component';
import { CountOneModuleComponent } from './ims-system/inventory/stock-check-module/count-one-module/count-one-module.component';
import { CountTwoModuleComponent } from './ims-system/inventory/stock-check-module/count-two-module/count-two-module.component';
import { CountThreeModuleComponent } from './ims-system/inventory/stock-check-module/count-three-module/count-three-module.component';
import { StockTakingVariationComponent } from './ims-system/inventory/stock-taking-variation/stock-taking-variation.component';
import { CashpaymentCardComponent } from './ims-system/master-dash/dash-utils/cashpayment-card/cashpayment-card.component';
import { SalesdraftCardComponent } from './ims-system/master-dash/dash-utils/salesdraft-card/salesdraft-card.component';
import { BranchtransferCardComponent } from './ims-system/master-dash/dash-utils/branchtransfer-card/branchtransfer-card.component';
import { CountingScreenModuleComponent } from './ims-system/inventory/stock-check-module/counting-screen-module/counting-screen-module.component';
import { CountingListModuleComponent } from './ims-system/inventory/stock-check-module/counting-list-module/counting-list-module.component';
import { DateDifferencePipe } from './pipe/date-difference.pipe';
import { SalesTransactionsComponent } from './ims-system/reports/sales-transactions/sales-transactions.component';
import { StockCheckListModuleComponent } from './ims-system/inventory/stock-check-module/stock-check-list-module/stock-check-list-module.component';
import { ChequeDetailsComponent } from './ims-system/accounts/cheque-details/cheque-details.component';
import { FastMovingPartsReportsComponent } from './ims-system/reports/fast-moving-parts-reports/fast-moving-parts-reports.component';
import { ReorderItemsReportComponent } from './ims-system/reports/reorder-items-report/reorder-items-report.component';
import { BranchtransferCreateComponent } from './ims-system/branch-transfer/branchtransfer-create/branchtransfer-create.component';

import { FullCalendarModule } from '@fullcalendar/angular';
import { IncentiveMonthCalenderComponent } from './ims-system/settings/incentive/incentive-month-calender/incentive-month-calender.component';
import { SalesSummaryReportComponent } from './ims-system/reports/sales-summary-report/sales-summary-report.component';
import { SalesDataReportComponent } from './ims-system/reports/sales-data-report/sales-data-report.component';
import { StockAdjustmentComponent } from './ims-system/settings/item settings/stock-adjustment/stock-adjustment.component';
import { ItemSearchAdvancedFilterComponent } from './ims-system/inventory/item-search-advanced-filter/item-search-advanced-filter.component';
import { DeliveryComponent } from './ims-system/sales/delivery/delivery.component';
import { MyDeliveryComponent } from './ims-system/delivery/my-delivery/my-delivery.component';
import { HistoryComponent } from './ims-system/delivery/history/history.component';
import { CookieService } from 'ngx-cookie-service';
import { MinimalLayoutComponent } from './layouts/minimal-layout/minimal-layout.component';
import { PurchaseDataComponent } from './ims-system/purchase/purchase-data/purchase-data.component';
import { HourlySalesReportComponent } from './ims-system/reports/hourly-sales-report/hourly-sales-report.component';
import { Incentivev2CreateComponent } from './ims-system/settings/incentive/incentivev2-create/incentivev2-create.component';
import { MyDeliveryHistoryComponent } from './ims-system/delivery/my-delivery-history/my-delivery-history.component';
import { Incentivev2EditComponent } from './ims-system/settings/incentive/incentivev2-edit/incentivev2-edit.component';
import { PurchaseTransactionsComponent } from './ims-system/reports/purchase-transactions/purchase-transactions.component';
import { ItemSpecialPriceListComponent } from './ims-system/inventory/item-special-price-list/item-special-price-list.component';
import { MonthlyIncentivesV2Component } from './ims-system/settings/incentive/monthly-incentives-v2/monthly-incentives-v2.component';
import { SaleReorderReportComponent } from './ims-system/reports/sale-reorder-report/sale-reorder-report.component';
import { SalesReorderSettingsComponent } from './ims-system/settings/sales-reorder-settings/sales-reorder-settings.component';
import { ItemInsightReportComponent } from './ims-system/reports/item-insight-report/item-insight-report.component';
import { AdminIncentiveComponent } from './ims-system/master-dash/dash-utils/admin-incentive/admin-incentive.component';
import { SalesReorderReportListComponent } from './ims-system/reports/sales-reorder-report-list/sales-reorder-report-list.component';
import { SalesReorderReportViewComponent } from './ims-system/reports/sales-reorder-report-view/sales-reorder-report-view.component';
import { TruncatePipe } from './pipe/truncate.pipe';
import { CustomerLoginComponent } from './pre-auth/staff-login/customer-login/customer-login.component';
import { CustomerDashComponent } from './ims-system/customer-portal/customer-dash/customer-dash.component';
import { CustomerInvoicesComponent } from './ims-system/customer-portal/customer-invoices/customer-invoices.component';
import { CustomerStatementListComponent } from './ims-system/customer-portal/customer-statement-list/customer-statement-list.component';
import { CustomerSalesDashComponent } from './ims-system/customer-portal/customer-dash/customer-sales-dash/customer-sales-dash.component';
import { CustTopTilesComponent } from './ims-system/customer-portal/customer-dash/cust-dash-utils/cust-top-tiles/cust-top-tiles.component';
import { CustomerInvoiceViewComponent } from './ims-system/customer-portal/customer-invoice-view/customer-invoice-view.component';
import { CustomerSalesGraphComponent } from './ims-system/customer-portal/customer-dash/cust-dash-utils/customer-sales-graph/customer-sales-graph.component';
import { UserLoginLogComponent } from './ims-system/settings/user-login-log/user-login-log.component';
import { CustomerAdvancesComponent } from './ims-system/accounts/customer-advances/customer-advances.component';
import { CustomerAdvanceHistoryComponent } from './ims-system/sales/customer/customer-view/customer-advance-history/customer-advance-history.component';
import { StockCheckViewComponent } from './ims-system/inventory/stock-taking-variation/stock-check-view/stock-check-view.component';
import { StockCheckVariationNewComponent } from './ims-system/inventory/stock-taking-variation/stock-check-variation-new/stock-check-variation-new.component';
import { BulkStockAdjustmentComponent } from './ims-system/settings/item settings/bulk-stock-adjustment/bulk-stock-adjustment.component';
import { CustomerOutstandingReportComponent } from './ims-system/accounts/customer-outstanding-report/customer-outstanding-report.component';
import { ItemHistoryReportComponent } from './ims-system/reports/item-history-report/item-history-report.component';
import { CustomerReturnInvoicesComponent } from './ims-system/customer-portal/customer-return-invoices/customer-return-invoices.component';
import { CustomerReturnInvoiceViewComponent } from './ims-system/customer-portal/customer-return-invoice-view/customer-return-invoice-view.component';
import { PosalesOverviewReportComponent } from './ims-system/accounts/posales-overview-report/posales-overview-report.component';
import { RiskPurchaseListComponent } from './ims-system/reports/risk-purchase-list/risk-purchase-list.component';
import { DailyRiskPurchaseItemsComponent } from './ims-system/reports/daily-risk-purchase-items/daily-risk-purchase-items.component';
import { DailyReorderItemsComponent } from './ims-system/reports/daily-reorder-items/daily-reorder-items.component';
import { DailyRiskItemsSettingsComponent } from './ims-system/settings/daily-risk-items-settings/daily-risk-items-settings.component';
import { ReorderItemsViewComponent } from './ims-system/reports/daily-reorder-items/reorder-items-view/reorder-items-view.component';
import { ReorderVendorViewComponent } from './ims-system/reports/daily-reorder-items/reorder-vendor-view/reorder-vendor-view.component';
import { ReorderQuotationListComponent } from './ims-system/reports/daily-reorder-items/reorder-quotation-list/reorder-quotation-list.component';
import { ReorderQuoteCompareComponent } from './ims-system/reports/daily-reorder-items/reorder-quote-compare/reorder-quote-compare.component';
import { ReorderAlternateMappingComponent } from './ims-system/reports/daily-reorder-items/reorder-alternate-mapping/reorder-alternate-mapping.component';
import { ReorderPoSummaryComponent } from './ims-system/reports/daily-reorder-items/reorder-po-summary/reorder-po-summary.component';


@NgModule({
    imports: [
        RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled', useHash: true }),
        Ng2FlatpickrModule,
        BrowserModule,
        BrowserModule,
        BrowserAnimationsModule,
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        HttpClientModule,
        MenuModule,
        DataTableModule,
        ModalModule,
        AutocompleteLibModule,
        TranslateModule.forRoot({
            loader: {
                provide: TranslateLoader,
                useFactory: httpTranslateLoader,
                deps: [HttpClient],
            },
        }),
        StoreModule.forRoot({ index: indexReducer }),
        NgScrollbarModule.withConfig({
            visibility: 'hover',
            appearance: 'standard',
        }),
        IconModule,
        NgxTippyModule,
        NgSelectModule,
        NgApexchartsModule,
        TextMaskModule,
        QuillModule.forRoot(),
        NgxNumberSpinnerModule,
        NgxGaugeModule,
        FullCalendarModule
    ],
    declarations: [
        AppComponent,
        HeaderComponent,
        FooterComponent,
        SidebarComponent,
        ThemeCustomizerComponent,
        IndexComponent,
        AppLayout,
        AuthLayout,
        StaffLoginComponent,
        SupplierCreateComponent,
        CustomerCreateComponent,
        SupplierListComponent,
        SupplierList2Component,
        ItemSettingsComponent,
        SupplierList2tempComponent,
        GeneralSettingsComponent,
        SupplierEditComponent,
        UserListComponent,
        OrganizationSettingsComponent,
        CompanyEditComponent,
        CompanyCreateComponent,
        BranchEditComponent,
        BranchCreateComponent,
        CompanyViewComponent,
        SupplierDetailsComponent,
        SupplierPaymentsettingsComponent,
        SupplierAddresssettingsComponent,
        SupplierTransactionsComponent,
        UserrolelistComponent,
        ItemsettingsbrandComponent,
        ItemsettingstypeComponent,
        ItemsettingscategoryComponent,
        ItemsettingssubcategoryComponent,
        ItemsettingsunitComponent,
        ItemsettingscolorComponent,
        BranchviewComponent,
        MasterDashComponent,
        OrganizationCreateComponent,
        CompanyOnboardingComponent,
        BranchOnboardingComponent,
        UserrolecreateComponent,
        UserroleupdateComponent,
        ItemmasterlistComponent,
        ItemMasterCreateComponent,
        ItemMasterUpdateComponent,
        UserCreateComponent,
        PurchaseorderListComponent,
        PurchaseorderCreateComponent,
        CustomerListComponent,
        CustomerAddresssettingComponent,
        CustomerPaymentsettingComponent,
        CustomerOrderhistoryComponent,
        CustomerPaymenthistoryComponent,
        SalesOrderlistComponent,
        SalesOrdercreateComponent,
        CustomerUpdateComponent,
        CostSheetListComponent,
        CostSheetCreateComponent,
        UserUpdateComponent,
        PurchaseapprovalComponent,
        SalesOrderInvoiceComponent,
        SalesOrderInvoiceListComponent,
        SalesQuotationListComponent,
        SalesQuotationCreateComponent,
        AdminApprovalsListComponent,
        CostSheetEditComponent,
        CostSheetReturnComponent,
        CostSheetReturnListComponent,
        SalesQuotationUpdateComponent,
        SalesQuotationVersionComponent,
        PoCreateNewComponent,
        CostsheetapprovalListComponent,
        CostsheetapprovalComponent,
        ItemSettingsItemListComponent,
        ItemSettingsItemCreateComponent,
        ItemSettingsItemEditComponent,
        ItemMasterNewListComponent,
        ItemMasterNewCreateComponent,
        ItemQueryListComponent,
        SalesOrderReceiptListComponent,
        SalesOrderReceiptViewComponent,
        EmailQuoteComponent,
        SalesapprovalComponent,
        SalesQuotationCreateNewComponent,
        SalesOrderReturnListComponent,
        SalesOrderReturnComponent,
        CostsheetReturnApprovalComponent,
        SalesOrderSettlementFinalComponent,
        SalesReturnApprovalComponent,
        SalesOrderSettlementListComponent,
        SalesOrderSettlementCreateComponent,
        PurchaseOrderSettlementCreateComponent,
        PurchaseOrderSettlementListComponent,
        PurchaseOrderSettlementViewComponent,
        SalesOrderSettlementViewComponent,
        CostSheetReturnViewComponent,
        SalesReturnViewComponent,
        ItemBinAllocationComponent,
        PurchaseSummaryComponent,
        SalesSummaryComponent,
        PurchaseRequestComponent,
        PurchaseRequestCreateComponent,
        SupplierContactsComponent,
        CustomerStatementComponent,
        PurchaseRequestListComponent,
        LastYearMonthsPipe,
        SalesOrderCreateQuotationComponent,
        HasPermissionDirective,
        HasAnyPermissionDirective,
        SalesOrderlistFilterComponent,
        SalesOrderInvoiceFilterComponent,
        PurchaseRequestListFilterComponent,
        PurchaseOrderListFilterComponent,
        CostSheetListFilterComponent,
        CostSheetReturnListFilterComponent,
        UserPurchaseRequestListFilterComponent,
        ItemMasterNewListFilterComponent,
        ItemQueryListFilterComponent,
        SalesOrderReturnListFilterComponent,
        IncomeReportComponent,
        SalesSummaryFilterComponent,
        PurchaseSummaryFilterComponent,
        EmailPoComponent,
        PoEmailTemplateComponent,
        SqEmailTemplateComponent,
        CreditOutstandingComponent,
        SupplierOutstandingComponent,
        EmailTemplateComponent,
        EmailCustomerComponent,
        IncentiveCreateComponent,
        IncentiveSettingsComponent,
        TrimInputDirective,
        MonthlyIncentivesComponent,
        SalesQuotationListFilterComponent,
        BranchtransferRequestComponent,
        AdminDashComponent,
        SalesDashComponent,
        PurchaseDashComponent,
        AccountsDashComponent,
        BranchtransferRequestListComponent,
        BranchtransferRequestRespondViewComponent,
        DailyStockStatusModuleComponent,
        StockReportModuleComponent,
        PartsAgeReportComponent,
        BranchtransferReceiveComponent,
        MarketingDashComponent,
        TopTilesComponent,
        StockCardComponent,
        SalesCardComponent,
        SalesGraphComponent,
        CashcreditGraphComponent,
        SalesmanCardComponent,
        TopCustomersComponent,
        BranchIncentiveComponent,
        StockCheckModuleComponent,
        CountOneModuleComponent,
        CountTwoModuleComponent,
        CountThreeModuleComponent,
        StockTakingVariationComponent,
        CashpaymentCardComponent,
        SalesdraftCardComponent,
        BranchtransferCardComponent,
        CountingScreenModuleComponent,
        CountingListModuleComponent,
        DateDifferencePipe,
        SalesTransactionsComponent,
        StockCheckListModuleComponent,
        ChequeDetailsComponent,
        FastMovingPartsReportsComponent,
        ReorderItemsReportComponent,
        BranchtransferCreateComponent,
        IncentiveMonthCalenderComponent,
        SalesSummaryReportComponent,
        SalesDataReportComponent,
        StockAdjustmentComponent,
        ItemSearchAdvancedFilterComponent,
        DeliveryComponent,
        MyDeliveryComponent,
        HistoryComponent,
        MinimalLayoutComponent,
        PurchaseDataComponent,
        HourlySalesReportComponent,
        MyDeliveryHistoryComponent,
        PurchaseTransactionsComponent,
        Incentivev2CreateComponent,
        MyDeliveryHistoryComponent,
        Incentivev2EditComponent,
        ItemSpecialPriceListComponent,
        MonthlyIncentivesV2Component,
        SaleReorderReportComponent,
        SalesReorderSettingsComponent,
        ItemInsightReportComponent,
        AdminIncentiveComponent,
        SalesReorderReportListComponent,
        SalesReorderReportViewComponent,
        TruncatePipe,
        CustomerLoginComponent,
        CustomerDashComponent,
        CustomerInvoicesComponent,
        CustomerStatementListComponent,
        CustomerSalesDashComponent,
        CustTopTilesComponent,
        CustomerInvoiceViewComponent,
        CustomerSalesGraphComponent,
        UserLoginLogComponent,
        CustomerAdvancesComponent,
        CustomerAdvanceHistoryComponent,
        StockCheckViewComponent,
        StockCheckVariationNewComponent,
        BulkStockAdjustmentComponent,
        CustomerOutstandingReportComponent,
        ItemHistoryReportComponent,
        CustomerReturnInvoicesComponent,
        CustomerReturnInvoiceViewComponent,
        PosalesOverviewReportComponent,
        RiskPurchaseListComponent,
        DailyRiskPurchaseItemsComponent,
        DailyReorderItemsComponent,
        DailyRiskItemsSettingsComponent,
        ReorderItemsViewComponent,
        ReorderVendorViewComponent,
        ReorderQuotationListComponent,
        ReorderQuoteCompareComponent,
        ReorderAlternateMappingComponent,
        ReorderPoSummaryComponent],
    providers: [AppService, Title, CookieService],
    bootstrap: [AppComponent],
})
export class AppModule { }

// AOT compilation support
export function httpTranslateLoader(http: HttpClient) {
    return new TranslateHttpLoader(http);
}
