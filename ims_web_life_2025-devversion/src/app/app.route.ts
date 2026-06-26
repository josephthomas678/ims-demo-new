import { Routes } from '@angular/router';

// dashboard
import { IndexComponent } from './index';
import { AppLayout } from './layouts/app-layout';
import { AuthLayout } from './layouts/auth-layout';
import { StaffLoginComponent } from './pre-auth/staff-login/staff-login.component';
import { SupplierCreateComponent } from './ims-system/purchase/supplier/supplier-create/supplier-create.component';
import { SupplierListComponent } from './ims-system/purchase/supplier/supplier-list/supplier-list.component';
import { SupplierEditComponent } from './ims-system/purchase/supplier/supplier-edit/supplier-edit.component';
import { SupplierList2Component } from './ims-system/purchase/supplier/supplier-list2/supplier-list2/supplier-list2.component';
import { ItemSettingsComponent } from './ims-system/settings/item settings/item-settings/item-settings.component';
import { SupplierList2tempComponent } from './ims-system/purchase/supplier/supplier-list2temp/supplier-list2temp/supplier-list2temp.component';
import { GeneralSettingsComponent } from './ims-system/settings/general settings/general-settings.component';
import { UserListComponent } from './ims-system/settings/users/user-list/user-list.component';
import { OrganizationSettingsComponent } from './ims-system/settings/organization/organization-settings/organization-settings.component';
import { CompanyEditComponent } from './ims-system/settings/organization/company-settings/company-edit/company-edit.component';
import { CompanyCreateComponent } from './ims-system/settings/organization/company-settings/company-create/company-create.component';
import { BranchEditComponent } from './ims-system/settings/organization/branch-settings/branch-edit/branch-edit.component';
import { BranchCreateComponent } from './ims-system/settings/organization/branch-settings/branch-create/branch-create.component';
import { UserrolelistComponent } from './ims-system/settings/user-role/user-role-list/userrolelist.component';
import { MasterDashComponent } from './ims-system/master-dash/master-dash.component';
import { OrganizationCreateComponent } from './ims-system/settings/organization/organization-create/organization-create.component';
import { AuthGuard } from './auth.guard';
import { UserrolecreateComponent } from './ims-system/settings/user-role/user-role-create/userrolecreate.component';
import { UserroleupdateComponent } from './ims-system/settings/user-role/user-role-update/userroleupdate.component';
import { ItemmasterlistComponent } from './ims-system/inventory/itemmasterlist/itemmasterlist.component';
import { ItemMasterCreateComponent } from './ims-system/inventory/item-master-create/item-master-create.component';
import { ItemMasterUpdateComponent } from './ims-system/inventory/item-master-update/item-master-update.component';
import { UserCreateComponent } from './ims-system/settings/users/user-create/user-create.component';
import { PurchaseorderListComponent } from './ims-system/purchase/purchase-order/purchase-order-list/purchaseorder-list.component';
import { PurchaseorderCreateComponent } from './ims-system/purchase/purchase-order/purchase-order-create/purchaseorder-create.component';
import { CustomerListComponent } from './ims-system/sales/customer/customer-list/customer-list.component';
import { CustomerCreateComponent } from './ims-system/sales/customer/customer-create/customer-create.component';
import { SalesOrderlistComponent } from './ims-system/sales/sales-order/sales-order-list/sales-orderlist.component';
import { SalesOrdercreateComponent } from './ims-system/sales/sales-order/sales-order-create/sales-ordercreate.component';
import { CustomerUpdateComponent } from './ims-system/sales/customer/customer-update/customer-update.component';
import { CostSheetCreateComponent } from './ims-system/purchase/cost-sheet/cost-sheet-create/cost-sheet-create.component';
import { CostSheetListComponent } from './ims-system/purchase/cost-sheet/cost-sheet-list/cost-sheet-list.component';
import { UserUpdateComponent } from './ims-system/settings/users/user-update/user-update.component';
import { PurchaseapprovalComponent } from './ims-system/settings/admin-approvals/purchaseapproval/purchaseapproval.component';
import { SalesOrderInvoiceListComponent } from './ims-system/sales/sales-order-invoice/sales-order-invoice-list/sales-order-invoice-list.component';
import { SalesOrderInvoiceComponent } from './ims-system/sales/sales-order-invoice/sales-order-invoice-view/sales-order-invoice.component';
import { SalesQuotationListComponent } from './ims-system/sales/sales-quotation/sales-quotation-list/sales-quotation-list.component';
import { SalesQuotationCreateComponent } from './ims-system/sales/sales-quotation/sales-quotation-create/sales-quotation-create.component';
import { AdminApprovalsListComponent } from './ims-system/settings/admin-approvals/admin-approvals-list/admin-approvals-list.component';
import { CostSheetEditComponent } from './ims-system/purchase/cost-sheet/cost-sheet-edit/cost-sheet-edit.component';
import { CostSheetReturnListComponent } from './ims-system/purchase/cost-sheet/cost-sheet-return-list/cost-sheet-return-list.component';
import { CostSheetReturnComponent } from './ims-system/purchase/cost-sheet/cost-sheet-return/cost-sheet-return.component';
import { SalesQuotationUpdateComponent } from './ims-system/sales/sales-quotation/sales-quotation-update/sales-quotation-update.component';
import { PoCreateNewComponent } from './ims-system/purchase/po-new/po-create-new/po-create-new.component';
import { CostsheetapprovalListComponent } from './ims-system/settings/admin-approvals/costsheetapproval-list/costsheetapproval-list.component';
import { CostsheetapprovalComponent } from './ims-system/settings/admin-approvals/costsheetapproval/costsheetapproval.component';
import { ItemSettingsItemCreateComponent } from './ims-system/settings/item settings/item-settings-view/item-settings-item/item-settings-item-create/item-settings-item-create.component';
import { ItemSettingsItemEditComponent } from './ims-system/settings/item settings/item-settings-view/item-settings-item/item-settings-item-edit/item-settings-item-edit.component';
import { ItemSettingsItemListComponent } from './ims-system/settings/item settings/item-settings-view/item-settings-item/item-settings-item-list/item-settings-item-list.component';
import { ItemMasterNewListComponent } from './ims-system/inventory/item-master-new-list/item-master-new-list.component';
import { ItemMasterNewCreateComponent } from './ims-system/inventory/item-master-new-create/item-master-new-create.component';
import { ItemQueryListComponent } from './ims-system/inventory/item-query-list/item-query-list.component';
import { SalesOrderReceiptListComponent } from './ims-system/sales/sales-order-receipt/sales-order-receipt-list/sales-order-receipt-list.component';
import { SalesOrderReceiptViewComponent } from './ims-system/sales/sales-order-receipt/sales-order-receipt-view/sales-order-receipt-view.component';
import { EmailQuoteComponent } from './ims-system/sales/email-quote/email-quote.component';
import { SalesapprovalComponent } from './ims-system/settings/admin-approvals/salesapproval/salesapproval.component';
import { SalesQuotationCreateNewComponent } from './ims-system/sales/sales-quotation/sales-quotation-create-new/sales-quotation-create-new.component';
import { SalesOrderReturnComponent } from './ims-system/sales/sales-order-return/sales-order-return.component';
import { SalesOrderReturnListComponent } from './ims-system/sales/sales-order-return-list/sales-order-return-list.component';
import { CostsheetReturnApprovalComponent } from './ims-system/settings/admin-approvals/costsheet-return-approval/costsheet-return-approval.component';
import { SalesOrderSettlementFinalComponent } from './ims-system/accounts/sales-order-settlement-final/sales-order-settlement-final.component';
import { SalesReturnApprovalComponent } from './ims-system/settings/admin-approvals/sales-return-approval/sales-return-approval.component';
import { SalesOrderSettlementListComponent } from './ims-system/accounts/sales-order-settlement/sales-order-settlement-list/sales-order-settlement-list.component';
import { SalesOrderSettlementCreateComponent } from './ims-system/accounts/sales-order-settlement/sales-order-settlement-create/sales-order-settlement-create.component';
import { PurchaseOrderSettlementListComponent } from './ims-system/accounts/purchase-order-settlement/purchase-order-settlement-list/purchase-order-settlement-list.component';
import { PurchaseOrderSettlementCreateComponent } from './ims-system/accounts/purchase-order-settlement/purchase-order-settlement-create/purchase-order-settlement-create.component';
import { PurchaseOrderSettlementViewComponent } from './ims-system/accounts/purchase-order-settlement/purchase-order-settlement-view/purchase-order-settlement-view.component';
import { SalesOrderSettlementViewComponent } from './ims-system/accounts/sales-order-settlement/sales-order-settlement-view/sales-order-settlement-view.component';
import { CostSheetReturnViewComponent } from './ims-system/purchase/cost-sheet/cost-sheet-return-view/cost-sheet-return-view.component';
import { ItemBinAllocationComponent } from './ims-system/inventory/item-bin-allocation/item-bin-allocation.component';
import { PurchaseSummaryComponent } from './ims-system/purchase/purchase-summary/purchase-summary.component';
import { SalesSummaryComponent } from './ims-system/sales/sales-summary/sales-summary.component';
import { PurchaseRequestComponent } from './ims-system/sales/purchase-request/purchase-request.component';
import { SalesReturnViewComponent } from './ims-system/sales/sales-return-view/sales-return-view.component';
import { CustomerStatementComponent } from './ims-system/accounts/customer-statement/customer-statement.component';
import { PurchaseRequestListComponent } from './ims-system/sales/purchase-request/purchase-request-list/purchase-request-list.component';
import { SalesOrderCreateQuotationComponent } from './ims-system/sales/sales-order/sales-order-create-quotation/sales-order-create-quotation.component';
import { IncomeReportComponent } from './ims-system/accounts/income-report/income-report.component';
import { EmailPoComponent } from './ims-system/purchase/email-po/email-po.component';
import { PoEmailTemplateComponent } from './ims-system/settings/email-template/po-email-template/po-email-template.component';
import { SqEmailTemplateComponent } from './ims-system/settings/email-template/sq-email-template/sq-email-template.component';
import { CreditOutstandingComponent } from './ims-system/accounts/credit-outstanding/credit-outstanding.component';
import { SupplierOutstandingComponent } from './ims-system/accounts/supplier-outstanding/supplier-outstanding.component';
import { EmailTemplateComponent } from './ims-system/settings/email-template/email-template/email-template.component';
import { IncentiveCreateComponent } from './ims-system/settings/incentive/incentive-create/incentive-create.component';
import { EmailCustomerComponent } from './ims-system/accounts/email-customer/email-customer.component';
import { IncentiveSettingsComponent } from './ims-system/settings/incentive/incentive-settings/incentive-settings.component';
import { MonthlyIncentivesComponent } from './ims-system/settings/incentive/monthly-incentives/monthly-incentives.component';
import { BranchtransferRequestComponent } from './ims-system/branch-transfer/branchtransfer-request/branchtransfer-request.component';
import { BranchtransferRequestListComponent } from './ims-system/branch-transfer/branchtransfer-request-list/branchtransfer-request-list.component';
import { BranchtransferRequestRespondViewComponent } from './ims-system/branch-transfer/branchtransfer-request-respond-view/branchtransfer-request-respond-view.component';
import { DailyStockStatusModuleComponent } from './ims-system/reports/daily-stock-status-module/daily-stock-status-module.component';
import { StockReportModuleComponent } from './ims-system/reports/stock-report-module/stock-report-module.component';
import { PartsAgeReportComponent } from './ims-system/reports/parts-age-report/parts-age-report.component';
import { BranchtransferReceiveComponent } from './ims-system/branch-transfer/branchtransfer-receive/branchtransfer-receive.component';
import { StockCheckModuleComponent } from './ims-system/inventory/stock-check-module/stock-check-module.component';
import { StockTakingVariationComponent } from './ims-system/inventory/stock-taking-variation/stock-taking-variation.component';
import { CountingListModuleComponent } from './ims-system/inventory/stock-check-module/counting-list-module/counting-list-module.component';
import { CountingScreenModuleComponent } from './ims-system/inventory/stock-check-module/counting-screen-module/counting-screen-module.component';
import { SalesTransactionsComponent } from './ims-system/reports/sales-transactions/sales-transactions.component';
import { StockCheckListModuleComponent } from './ims-system/inventory/stock-check-module/stock-check-list-module/stock-check-list-module.component';
import { ChequeDetailsComponent } from './ims-system/accounts/cheque-details/cheque-details.component';
import { FastMovingPartsReportsComponent } from './ims-system/reports/fast-moving-parts-reports/fast-moving-parts-reports.component';
import { ReorderItemsReportComponent } from './ims-system/reports/reorder-items-report/reorder-items-report.component';
import { BranchtransferCreateComponent } from './ims-system/branch-transfer/branchtransfer-create/branchtransfer-create.component';
import { IncentiveMonthCalenderComponent } from './ims-system/settings/incentive/incentive-month-calender/incentive-month-calender.component';
import { SalesSummaryReportComponent } from './ims-system/reports/sales-summary-report/sales-summary-report.component';
import { SalesDataReportComponent } from './ims-system/reports/sales-data-report/sales-data-report.component';
import { StockAdjustmentComponent } from './ims-system/settings/item settings/stock-adjustment/stock-adjustment.component';
import { ItemSearchAdvancedFilterComponent } from './ims-system/inventory/item-search-advanced-filter/item-search-advanced-filter.component';
import { DeliveryComponent } from './ims-system/sales/delivery/delivery.component';
import { MyDeliveryComponent } from './ims-system/delivery/my-delivery/my-delivery.component';
import { HistoryComponent } from './ims-system/delivery/history/history.component';
import { MinimalLayoutComponent } from './layouts/minimal-layout/minimal-layout.component';
import { PurchaseDataComponent } from './ims-system/purchase/purchase-data/purchase-data.component';
import { HourlySalesReportComponent } from './ims-system/reports/hourly-sales-report/hourly-sales-report.component';
import { Incentivev2CreateComponent } from './ims-system/settings/incentive/incentivev2-create/incentivev2-create.component';
import { Incentivev2EditComponent } from './ims-system/settings/incentive/incentivev2-edit/incentivev2-edit.component';
import { MyDeliveryHistoryComponent } from './ims-system/delivery/my-delivery-history/my-delivery-history.component';
import { PurchaseTransactionsComponent } from './ims-system/reports/purchase-transactions/purchase-transactions.component';
import { ItemSpecialPriceListComponent } from './ims-system/inventory/item-special-price-list/item-special-price-list.component';
import { MonthlyIncentivesV2Component } from './ims-system/settings/incentive/monthly-incentives-v2/monthly-incentives-v2.component';
import { SaleReorderReportComponent } from './ims-system/reports/sale-reorder-report/sale-reorder-report.component';
import { SalesReorderSettingsComponent } from './ims-system/settings/sales-reorder-settings/sales-reorder-settings.component';
import { ItemInsightReportComponent } from './ims-system/reports/item-insight-report/item-insight-report.component';
import { SalesReorderReportListComponent } from './ims-system/reports/sales-reorder-report-list/sales-reorder-report-list.component';
import { SalesReorderReportViewComponent } from './ims-system/reports/sales-reorder-report-view/sales-reorder-report-view.component';
import { CustomerLoginComponent } from './pre-auth/staff-login/customer-login/customer-login.component';
import { CustomerAuthGuard } from './customer-auth.guard';
import { CustomerDashComponent } from './ims-system/customer-portal/customer-dash/customer-dash.component';
import { CustomerInvoicesComponent } from './ims-system/customer-portal/customer-invoices/customer-invoices.component';
import { CustomerStatementListComponent } from './ims-system/customer-portal/customer-statement-list/customer-statement-list.component';
import { CustomerInvoiceViewComponent } from './ims-system/customer-portal/customer-invoice-view/customer-invoice-view.component';
import { UserLoginLogComponent } from './ims-system/settings/user-login-log/user-login-log.component';
import { CustomerAdvancesComponent } from './ims-system/accounts/customer-advances/customer-advances.component';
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

export const routes: Routes = [
    {
        path: '',
        component: AuthLayout,
        title: 'IMS - Inventory Management System',
        children: [
            { path: '', component: StaffLoginComponent },
            { path: 'login', component: StaffLoginComponent },
            { path: 'customer-portal', component: CustomerLoginComponent },
        ],
    },
    {
        path: 'vendor',
        component: AuthLayout,
        title: 'IMS - Inventory Management System',
        children: [
            { path: 'rfq/:token', component: ReorderVendorViewComponent },
        ],
    },
    {
        path: 'access-module',
        component: AppLayout,
        title: 'IMS - Inventory Management System',
        // canActivate: [AuthGuard],
        children: [
            // dashboard
            { path: '', component: IndexComponent },
            { path: 'user-dash', component: MasterDashComponent, canActivate: [AuthGuard] },
            { path: 'customer-dash', component: CustomerDashComponent, canActivate: [CustomerAuthGuard] },
            { path: 'customer-invoices', component: CustomerInvoicesComponent, canActivate: [CustomerAuthGuard] },
            { path: 'customer-return-invoices', component: CustomerReturnInvoicesComponent, canActivate: [CustomerAuthGuard] },
            { path: 'customer-statementList', component: CustomerStatementListComponent, canActivate: [CustomerAuthGuard] },
            { path: 'customer-invoice-view', component: CustomerInvoiceViewComponent, canActivate: [CustomerAuthGuard] },
            { path: 'customer-return-invoice-view', component: CustomerReturnInvoiceViewComponent, canActivate: [CustomerAuthGuard] },
            { path: 'inventory/item-master-list', component: ItemmasterlistComponent,canActivate: [AuthGuard] },
            { path: 'inventory/item-master-list-new', component: ItemMasterNewListComponent, canActivate: [AuthGuard]  },
            { path: 'inventory/item-query-list', component: ItemQueryListComponent, canActivate: [AuthGuard]  },
            { path: 'inventory/item-special-price-list', component: ItemSpecialPriceListComponent, canActivate: [AuthGuard]  },
            { path: 'inventory/item-master-list/item-master', component: ItemMasterCreateComponent, canActivate: [AuthGuard]  },
            { path: 'inventory/item-master-list/item-master-new', component: ItemMasterNewCreateComponent, canActivate: [AuthGuard]  },
            { path: 'inventory/item-bin', component: ItemBinAllocationComponent, canActivate: [AuthGuard]  },
            { path: 'inventory/item-master-list/item-master-edit/:id', component: ItemMasterUpdateComponent, canActivate: [AuthGuard]  },
            { path: 'inventory/stock-check-module', component: StockCheckModuleComponent, canActivate: [AuthGuard]  },
            { path: 'inventory/stock-check-list-module', component: StockCheckListModuleComponent, canActivate: [AuthGuard]  },
            { path: 'inventory/stock-talking-variation-module', component: StockCheckVariationNewComponent, canActivate: [AuthGuard]  },
            { path: 'inventory/stock-check-view', component: StockCheckViewComponent, canActivate: [AuthGuard]  },
            { path: 'inventory/counting-list-module', component: CountingListModuleComponent, canActivate: [AuthGuard]  },
            { path: 'inventory/counting-screen-module', component: CountingScreenModuleComponent, canActivate: [AuthGuard]  },
            { path: 'settings/admin-approvals/admin-approvals-list/po-approval', component: PurchaseapprovalComponent, canActivate: [AuthGuard]  },
            { path: 'settings/admin-approvals/admin-approvals-list/sales-approval', component: SalesapprovalComponent, canActivate: [AuthGuard]  },
            { path: 'settings/admin-approvals/admin-approvals-list/cs-approval', component: CostsheetapprovalComponent, canActivate: [AuthGuard]  },
            { path: 'settings/admin-approvals/cs-return-approval', component: CostsheetReturnApprovalComponent, canActivate: [AuthGuard]  },
            { path: 'settings/admin-approvals/sales-return-approval', component: SalesReturnApprovalComponent, canActivate: [AuthGuard]  },
            { path: 'settings/users-list', component: UserListComponent, canActivate: [AuthGuard]  },
            { path: 'settings/users-list/users-create', component: UserCreateComponent, canActivate: [AuthGuard]  },
            { path: 'settings/users-list/users-edit', component: UserUpdateComponent, canActivate: [AuthGuard]  },
            { path: 'settings/users-role-list', component: UserrolelistComponent, canActivate: [AuthGuard]  },
            { path: 'settings/users-log-list', component: UserLoginLogComponent, canActivate: [AuthGuard]  },
            { path: 'settings/users-role-list/users-role-create', component: UserrolecreateComponent, canActivate: [AuthGuard]  },
            { path: 'settings/users-role-list/users-role-edit', component: UserroleupdateComponent, canActivate: [AuthGuard]  },
            { path: 'settings/item-settings', component: ItemSettingsComponent, canActivate: [AuthGuard]  },
            { path: 'settings/item-adjustment', component: StockAdjustmentComponent, canActivate: [AuthGuard]  },
            { path: 'settings/bulk-item-adjustment', component: BulkStockAdjustmentComponent, canActivate: [AuthGuard]  },
            { path: 'settings/sales-reorder', component: SalesReorderSettingsComponent, canActivate: [AuthGuard]  },
            { path: 'settings/item-settings/item-settings-item/item-settings-item-list', component: ItemSettingsItemListComponent, canActivate: [AuthGuard]  },
            { path: 'settings/item-settings/item-settings-item/item-settings-item-create', component: ItemSettingsItemCreateComponent, canActivate: [AuthGuard]  },
            { path: 'settings/item-settings/item-settings-item/item-settings-item-edit', component: ItemSettingsItemEditComponent, canActivate: [AuthGuard]  },
            { path: 'settings/general-settings', component: GeneralSettingsComponent, canActivate: [AuthGuard]  },
            { path: 'settings/organization-settings/:id', component: OrganizationSettingsComponent, canActivate: [AuthGuard]  },
            { path: 'settings/organization-create', component: OrganizationCreateComponent, canActivate: [AuthGuard]  },
            //{ path: 'settings/branch-create', component: BranchOnboardingComponent }, //temporary
            { path: 'settings/organization/company-settings/company-create', component: CompanyCreateComponent, canActivate: [AuthGuard]  },
            { path: 'settings/organization/company-settings/company-edit', component: CompanyEditComponent, canActivate: [AuthGuard]  },
            { path: 'settings/organization/branch-settings/branch-create', component: BranchCreateComponent, canActivate: [AuthGuard]  },
            { path: 'settings/organization/branch-settings/branch-edit', component: BranchEditComponent, canActivate: [AuthGuard]  },
            { path: 'settings/admin-approvals/admin-approvals-list/:id', component: AdminApprovalsListComponent, canActivate: [AuthGuard]  },
            { path: 'settings/admin-approvals/costsheet-approvals-list', component: CostsheetapprovalListComponent, canActivate: [AuthGuard]  },
            { path: 'settings/incentive-settings/create', component: IncentiveCreateComponent , canActivate: [AuthGuard] },
            { path: 'settings/incentive-settings', component: IncentiveSettingsComponent, canActivate: [AuthGuard]  },
            { path: 'settings/incentive/monthly-history', component: MonthlyIncentivesComponent, canActivate: [AuthGuard]  },
            { path: 'settings/incentive/leave-calender', component: IncentiveMonthCalenderComponent, canActivate: [AuthGuard]  },
            { path: 'settings/general-settings/purchase/po-email-template', component: PoEmailTemplateComponent, canActivate: [AuthGuard]  },
            { path: 'settings/incentive-settings/createv2', component: Incentivev2CreateComponent, canActivate: [AuthGuard]  },
            { path: 'settings/incentive-settings/editv2', component: Incentivev2EditComponent, canActivate: [AuthGuard]  },
            { path: 'settings/incentive/monthly-distribution-v2', component: MonthlyIncentivesV2Component, canActivate: [AuthGuard]  },
            { path: 'settings/general-settings/sales/sq-email-template', component: SqEmailTemplateComponent , canActivate: [AuthGuard] },
            { path: 'settings/general-settings/email-template', component: EmailTemplateComponent, canActivate: [AuthGuard]  },
            { path: 'settings/general-settings/risk-settings', component: DailyRiskItemsSettingsComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/purchase-list', component: PurchaseorderListComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/purchase-create', component: PurchaseorderCreateComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/purchase-create-new', component: PoCreateNewComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/cost-sheet-list', component: CostSheetListComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/cost-sheet-list/cost-sheet-create', component: CostSheetCreateComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/cost-sheet-list/cost-sheet-edit', component: CostSheetEditComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/cost-sheet-return-list', component: CostSheetReturnListComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/cost-sheet-return-list/cost-sheet-return-create', component: CostSheetReturnComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/cost-sheet-return-list/cost-sheet-return-view', component: CostSheetReturnViewComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/supplier-list', component: SupplierListComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/supplier-edit/:id', component: SupplierEditComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/supplier-list2', component: SupplierList2Component, canActivate: [AuthGuard]  },
            { path: 'purchase/supplier-listtemp', component: SupplierList2tempComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/supplier-create', component: SupplierCreateComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/email-po', component: EmailPoComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/purchase-data', component: PurchaseDataComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/purchase-summary', component: PurchaseSummaryComponent, canActivate: [AuthGuard]  },
            { path: 'purchase/purchase-request-list', component: PurchaseRequestListComponent, canActivate: [AuthGuard]  },
            { path: 'sales/customer-list', component: CustomerListComponent, canActivate: [AuthGuard]  },
            { path: 'sales/customer-list/customer-create', component: CustomerCreateComponent, canActivate: [AuthGuard]  },
            { path: 'sales/customer-list/customer-update', component: CustomerUpdateComponent, canActivate: [AuthGuard]  },
            { path: 'sales/sales-list', component: SalesOrderlistComponent, canActivate: [AuthGuard]  },
            { path: 'sales/sales-quotation-list', component: SalesQuotationListComponent, canActivate: [AuthGuard]  },
            { path: 'sales/sales-quotation-list/sales-quotation-create', component: SalesQuotationCreateNewComponent, canActivate: [AuthGuard]  },
            { path: 'sales/sales-quotation-list/sales-quotation-old', component: SalesQuotationCreateComponent, canActivate: [AuthGuard]  },
            { path: 'sales/sales-quotation-list/sales-order-create-quotation', component: SalesOrderCreateQuotationComponent, canActivate: [AuthGuard]  },
            { path: 'sales/sales-quotation-list/sales-quotation-update', component: SalesQuotationUpdateComponent, canActivate: [AuthGuard]  },
            { path: 'sales/sales-order-invoice-list', component: SalesOrderInvoiceListComponent, canActivate: [AuthGuard]  },
            { path: 'sales/sales-order-receipt/sales-order-receipt-list', component: SalesOrderReceiptListComponent, canActivate: [AuthGuard]  },
            { path: 'sales/sales-order-receipt/sales-order-receipt-view', component: SalesOrderReceiptViewComponent, canActivate: [AuthGuard]  },
            { path: 'sales/sales-order-invoice-list/sales-order-invoice-view', component: SalesOrderInvoiceComponent, canActivate: [AuthGuard]  },
            { path: 'sales/sales-list/sales-create', component: SalesOrdercreateComponent, canActivate: [AuthGuard]  },
            { path: 'sales/sales-return-list', component: SalesOrderReturnListComponent, canActivate: [AuthGuard]  },
            { path: 'sales/sales-return-list/sales-return', component: SalesOrderReturnComponent, canActivate: [AuthGuard]  },
            { path: 'sales/sales-return-list/sales-return-view', component: SalesReturnViewComponent, canActivate: [AuthGuard]  },
            { path: 'sales/email-quote', component: EmailQuoteComponent, canActivate: [AuthGuard]  },
            { path: 'sales/sales-summary', component: SalesSummaryComponent, canActivate: [AuthGuard]  },
            { path: 'sales/purchase-request', component: PurchaseRequestComponent, canActivate: [AuthGuard]  },
            { path: 'sales/delivery', component: DeliveryComponent, canActivate: [AuthGuard]  },
            { path: 'delivery/my-delivery', component: MyDeliveryComponent, canActivate: [AuthGuard]  },
            { path: 'delivery/history', component: HistoryComponent, canActivate: [AuthGuard]  },
            { path: 'delivery/my-delivery-history', component: MyDeliveryHistoryComponent, canActivate: [AuthGuard]  },
            { path: 'accounts/email-cust', component: EmailCustomerComponent, canActivate: [AuthGuard]  },
            { path: 'accounts/sales-settlement-final', component: SalesOrderSettlementFinalComponent, canActivate: [AuthGuard]  },
            { path: 'accounts/purchase-settlement', component: PurchaseOrderSettlementListComponent, canActivate: [AuthGuard]  },
            { path: 'accounts/purchase-settlement-create', component: PurchaseOrderSettlementCreateComponent, canActivate: [AuthGuard]  },
            { path: 'accounts/purchase-settlement-view', component: PurchaseOrderSettlementViewComponent, canActivate: [AuthGuard]  },
            { path: 'accounts/sales-settlement', component: SalesOrderSettlementListComponent, canActivate: [AuthGuard]  },
            { path: 'accounts/sales-settlement-create', component: SalesOrderSettlementCreateComponent, canActivate: [AuthGuard]  },
            { path: 'accounts/sales-settlement-view', component: SalesOrderSettlementViewComponent, canActivate: [AuthGuard]  },
            { path: 'accounts/customer-statement', component: CustomerStatementComponent, canActivate: [AuthGuard]  },
            { path: 'accounts/income-report', component: IncomeReportComponent, canActivate: [AuthGuard]  },
            { path: 'accounts/credit-outstanding', component: CustomerOutstandingReportComponent, canActivate: [AuthGuard]  },
            { path: 'accounts/debit-outstanding', component: SupplierOutstandingComponent, canActivate: [AuthGuard]  },
            { path: 'accounts/cust-advance', component: CustomerAdvancesComponent, canActivate: [AuthGuard]  },
            { path: 'accounts/cheque-details', component: ChequeDetailsComponent, canActivate: [AuthGuard]  },
            { path: 'report/daily-stock-status', component: DailyStockStatusModuleComponent, canActivate: [AuthGuard]  },
            { path: 'report/item-insight-report', component: ItemInsightReportComponent, canActivate: [AuthGuard]  },
            { path: 'report/item-history-report', component: ItemHistoryReportComponent, canActivate: [AuthGuard]  },
            { path: 'report/stock-report-module', component: StockReportModuleComponent, canActivate: [AuthGuard]  },
            { path: 'report/parts-age-module', component: PartsAgeReportComponent, canActivate: [AuthGuard]  },
            { path: 'report/sale-transactions', component: SalesTransactionsComponent, canActivate: [AuthGuard]  },
            { path: 'report/posale-transactions', component: PosalesOverviewReportComponent, canActivate: [AuthGuard]  },
            { path: 'report/sale-reorder', component: SaleReorderReportComponent, canActivate: [AuthGuard]  },
            { path: 'report/sale-reorder-list', component: SalesReorderReportListComponent, canActivate: [AuthGuard]  },
            { path: 'report/reorder-quotation-list', component: ReorderQuotationListComponent },
            { path: 'report/reorder-quotation-compare', component: ReorderQuoteCompareComponent },
            { path: 'report/purchase-transactions', component: PurchaseTransactionsComponent, canActivate: [AuthGuard]  },
            { path: 'report/fast-moving-parts-report', component: FastMovingPartsReportsComponent, canActivate: [AuthGuard]  },
            { path: 'report/reorder-items', component: ReorderItemsReportComponent, canActivate: [AuthGuard]  },
            { path: 'report/sales-summary-report', component: SalesSummaryReportComponent, canActivate: [AuthGuard]  },
            { path: 'report/sale-data-report', component: SalesDataReportComponent, canActivate: [AuthGuard]  },
            { path: 'report/hourly-sales-report', component: HourlySalesReportComponent, canActivate: [AuthGuard]  },
            { path: 'report/risk-purchase-list', component: DailyRiskPurchaseItemsComponent, canActivate: [AuthGuard]  },
            { path: 'report/daily-reorder-list', component: DailyReorderItemsComponent, canActivate: [AuthGuard]  },
            { path: 'report/selected-reorder-list', component: ReorderItemsViewComponent, canActivate: [AuthGuard]  },
            { path: 'report/reorder-alternates-list', component: ReorderAlternateMappingComponent, canActivate: [AuthGuard]  },
            { path: 'report/view-reorder-po-summary', component: ReorderPoSummaryComponent, canActivate: [AuthGuard]  },
            { path: 'branch-transfer/branch-transfer', component: BranchtransferRequestComponent, canActivate: [AuthGuard]  },
            { path: 'branch-transfer/initiate-transfer', component: BranchtransferCreateComponent, canActivate: [AuthGuard]  },
            { path: 'branch-transfer/branch-transfer-request-list', component: BranchtransferRequestListComponent, canActivate: [AuthGuard]  },
            { path: 'branch-transfer/branch-request-view', component: BranchtransferRequestRespondViewComponent, canActivate: [AuthGuard]  },
            { path: 'branch-transfer/branch-request-receive', component: BranchtransferReceiveComponent, canActivate: [AuthGuard]  },
        ],
    },
    {
        path: 'popup',
        component: MinimalLayoutComponent,
        canActivate: [AuthGuard],
        children: [
            { path: 'item-advance-search', component: ItemSearchAdvancedFilterComponent },
        ],
    },
];
