import { HttpHeaders, HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FormArray } from '@angular/forms';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PostAuthService {



  reqHeader: HttpHeaders;
  fileHeader: HttpHeaders;

  constructor(private http: HttpClient) {
    const usToken = localStorage.getItem("userToken");
    const decodedToken = usToken ? atob(atob(atob(usToken))) : "";

    this.reqHeader = new HttpHeaders({
      "Content-Type": "application/json",
      Authorization: decodedToken ? "Bearer " + decodedToken : "",
    });

    this.fileHeader = new HttpHeaders({
      Authorization: decodedToken ? "Bearer " + decodedToken : "",
    });
  }

  staff_org_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'org/saveOrganization', data, { headers: this.fileHeader });
  }

  staff_company_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'org/saveCompany', data, { headers: this.fileHeader });
  }

  staff_company_update(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'org/updateCompany', data, { headers: this.fileHeader });
  }

  staff_company_list(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'org/getCompanyList', data, { headers: this.fileHeader });
  }

  get_company_details_by_id(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'org/getCompanyById', data, { headers: this.reqHeader });
  }

  staff_branch_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'org/saveBranch', data, { headers: this.reqHeader });
  }

  staff_org_updation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'org/updateOrganization', data, { headers: this.fileHeader });
  }

  getBranchListByCompany(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'org/branchListByCompany', data, { headers: this.reqHeader });
  }

  getBranchListByCompanyForOrg(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'org/branchListByCompanyForOrg', data, { headers: this.reqHeader });
  }

  get_branch_details_by_id(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'org/getBranchDetails', data, { headers: this.reqHeader });
  }

  branchUpdate(data: any): Observable<any> {
    return this.http.put(environment.base_url + 'org/updateBranch', data, { headers: this.reqHeader });
  }

  get_all_currency(): Observable<any> {
    return this.http.get(environment.base_url + 'master/currencyList', { headers: this.reqHeader });
  }

  get_all_country(): Observable<any> {
    return this.http.get(environment.base_url + 'master/countryList', { headers: this.reqHeader });
  }

  get_all_state(data: any): Observable<any> {
    return this.http.get(environment.base_url + 'master/getStateList/' + data, { headers: this.reqHeader });
  }

  get_all_city(data: any): Observable<any> {
    return this.http.get(environment.base_url + 'master/getCityList/' + data, { headers: this.reqHeader });
  }

  get_all_access_level(data: any): Observable<any> {
    return this.http.get(environment.base_url + 'master/featureList/' + data, { headers: this.reqHeader });
  }

  get_all_access_action_list(): Observable<any> {
    return this.http.get(environment.base_url + 'master/actionMasterList', { headers: this.reqHeader });
  }

  user_role_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'user/saveUserRole', data, { headers: this.reqHeader });
  }

  get_all_user_role_list(): Observable<any> {
    return this.http.get(environment.base_url + 'user/userRoleList', { headers: this.reqHeader });
  }

  get_all_incentivevalue(): Observable<any> {
    return this.http.get(environment.base_url + 'incentive/getallincentivedata', { headers: this.reqHeader });
  }

  get_user_role_details_by_id(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'user/getUserRole', data, { headers: this.reqHeader });
  }

  user_role_update(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'user/updateUserRole', data, { headers: this.reqHeader });
  }

  user_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'user/saveUser', data, { headers: this.reqHeader });
  }

  get_all_user_list(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'user/userList', data, { headers: this.reqHeader });
  }

  get_user_list(): Observable<any> {
    return this.http.get(environment.base_url + 'user/getuserList', { headers: this.reqHeader });
  }

  user_updation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'user/updateUser', data, { headers: this.reqHeader });
  }

  get_user_details_by_id(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'user/getUserDetailsById', data, { headers: this.reqHeader });
  }

  update_user_basic_details(data: any) {
    return this.http.post(environment.base_url + 'user/updateBasicUserDetails', data, { headers: this.reqHeader });
  }

  update_user_details(data: any) {
    return this.http.post(environment.base_url + 'user/updateUserDetails', data, { headers: this.reqHeader });
  }

  get_organization_details(): Observable<any> {
    return this.http.get(environment.base_url + 'org/getOrganization', { headers: this.reqHeader });
  }

  get_organization_details_for_org(): Observable<any> {
    return this.http.get(environment.base_url + 'org/getOrganizationForOrg', { headers: this.reqHeader });
  }

  getIncentiveDashData(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/getIncentiveDashData', data, { headers: this.reqHeader });
  }

  saveBranchHolydays(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/saveBranchHolydays', data, { headers: this.reqHeader });
  }

  updateBranchHolydays(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/updateBranchHolydays', data, { headers: this.reqHeader });
  }

  getBranchHolidayList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/getBranchHolidayList', data, { headers: this.reqHeader });
  }

  getChequeDetails(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getChequeDetails', data, { headers: this.reqHeader });
  }

  getChequeDetailsUpcoming(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getUpcomingCheques', data, { headers: this.reqHeader });
  }

  getSearchChequeDetails(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSearchChequeDetails', data, { headers: this.reqHeader });
  }

  saveDeliveryItemData(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/saveDeliveryItemData', data, { headers: this.reqHeader });
  }

  //get delivered list by admin
  getDeliveredInvoicesbyAdmin(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/searchDeliverydetailsbyAdmin', data, { headers: this.reqHeader });
  }

  //salesman stats
  getSalesmanStats(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesmanStats', data, { headers: this.reqHeader });
  }

  getInvoiceListByType(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesmanStatsInvoices', data, { headers: this.reqHeader });
  }

  updateChequeStatus(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/updateChequeStatus', data, { headers: this.reqHeader });
  }

  getPreviewDeliveryItemsById(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getPreviewDeliveryItemsById', data, { headers: this.reqHeader });
  }

  getBranchIncentiveList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/getBranchIncentiveList', data, { headers: this.reqHeader });
  }

  getBranchIncentiveDetails(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/getBranchIncentiveDetails', data, { headers: this.reqHeader });
  }

  saveMonthlyBranchIncentiveDetails(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/saveMonthlyBranchIncentiveDetails', data, { headers: this.reqHeader });
  }

  getOrganizationStockReport(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getOrganizationStockReport', data, { headers: this.reqHeader });
  }

  savestockCheckData(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/saveStockCheckinitialData', data, { headers: this.reqHeader });
  }

  deleteStockCheck(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/deleteStockcheckDetails', data, { headers: this.reqHeader });
  }

  getstockcheckMasterDetailsbyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getstockcheckMasterDetailsbyId', data, { headers: this.reqHeader });
  }

  getstockcheckDetailsbyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getstockcheckDetailsbyId', data, { headers: this.reqHeader });
  }
  getstockcheckDetailsbyIdForcount(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getstockcheckDetailsbyIdForCount', data, { headers: this.reqHeader });
  }
  ExportstockcheckDetailsbyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/exportStockcheckItems', data, { headers: this.fileHeader,responseType: 'blob' });
  }
  exportStockcheckItemsPdf(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/exportStockcheckItemsPdf', data, { headers: this.fileHeader,responseType: 'blob' });
  }
  getcount2stockcheckDetailsbyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getcountTwostockcheckDetailsbyId', data, { headers: this.reqHeader });
  }

  getcount3stockcheckDetailsbyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getcountThreestockcheckDetailsbyId', data, { headers: this.reqHeader });
  }

  getstockcheckMasterItems(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getstockcheckMasterDetails', data, { headers: this.reqHeader });
  }

  assignemployeeForStockCheck(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/assignemployeeForStockCheck', data, { headers: this.reqHeader });
  }
  assignemployeeForCount2StockCheck(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/assignemployeeForCounttwoStockCheck', data, { headers: this.reqHeader });
  }
  assignemployeeForCount3StockCheck(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/assignemployeeForCountthreeStockCheck', data, { headers: this.reqHeader });
  }
  updatestockcheckMasterstatus(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updatestockcheckMasterStatusbyId', data, { headers: this.reqHeader });
  }

  getselectedBinStockReport(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getselectedBinStockReport', data, { headers: this.reqHeader });
  }

  getselectedBinStockReportWithFilter(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getselectedBinStockReportWithFilter', data, { headers: this.reqHeader });
  }
  initialiseCountOne(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/countOneinitializationbyId', data, { headers: this.reqHeader });
  }
  startountTwo(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/counttwostartbyId', data, { headers: this.reqHeader });
  }

  startcountThree(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/countthreestartbyId', data, { headers: this.reqHeader });
  }
  initialiseCounttwo(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/counttwoinitializationbyId', data, { headers: this.reqHeader });
  }

  initialiseCountthree(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/countthreeinitializationbyId', data, { headers: this.reqHeader });
  }

  getselectedBinStockReportForassignee(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getselectedBinStockReportForassignee', data, { headers: this.reqHeader });
  }

  getstockcheckAssignedListnyuserId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getassignemployeeForStockCheckbyuserId', data, { headers: this.reqHeader });
  }
  getstockcheckItemsbyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getStockcheckItems', data, { headers: this.reqHeader });
  }
    getSortedstockcheckItemsbyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getStockcheckItemsortbyparam', data, { headers: this.reqHeader });
  }
  getAllstockcheckItemsbyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getAllStockcheckItemsById', data, { headers: this.reqHeader });
  }
  searchstockcheckItems(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/searchstockcheckItems', data, { headers: this.reqHeader });
  }
  updateFinalPhyqtyforStockCheck(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateFinalPhyqtyforStockCheck', data, { headers: this.reqHeader });
  }
  getassignedListForemployee(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getassignedListForemployee', data, { headers: this.reqHeader });
  }
  updateCountForcountoneStockCheck(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateCountForcountoneStockCheck', data, { headers: this.reqHeader });
  }
  updateCountForcountwoStockCheck(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateCountForcountwoStockCheck', data, { headers: this.reqHeader });
  }
  updateCountForcounthreeStockCheck(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateCountForcounthreeStockCheck', data, { headers: this.reqHeader });
  }
  updateAllCountForcountoneStockCheck(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateAllCountForcountoneStockCheck', data, { headers: this.reqHeader });
  }

  updateAllCountForcountwoStockCheck(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateAllCountForcountwoStockCheck', data, { headers: this.reqHeader });
  }

  updateAllCountForcounthreeStockCheck(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateAllCountForcounthreeStockCheck', data, { headers: this.reqHeader });
  }

  FinalizeStockcheckData(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/finalizeStockCheckinitialData', data, { headers: this.reqHeader });
  }

  //Dash API
  getDashboardSalesData(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'dash/getDashboardSalesData', data, { headers: this.reqHeader });
  }

  getDashboardStockData(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'dash/getDashboardStockData', data, { headers: this.reqHeader });
  }

  getCashSalesAndDraftSales(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'dash/getCashSalesAndDraftSales', data, { headers: this.reqHeader });
  }

  getDashboardSalesAnalysis(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'dash/getDashboardSalesAnalysis', data, { headers: this.reqHeader });
  }

  getDashSalesGraphData(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'dash/getDashSalesGraphData', data, { headers: this.reqHeader });
  }

  getDashEmployeeSaleData(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'dash/getDashEmployeeSaleData', data, { headers: this.reqHeader });
  }

  getDashTopCustomers(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'dash/getDashTopCustomers', data, { headers: this.reqHeader });
  }

  getDashboardDataSet1(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getDashboardDataSet1', data, { headers: this.reqHeader });
  }

  getDashPurchaseInfo(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'dash/getDashPurchaseInfo', data, { headers: this.reqHeader });
  }



  getSalesmanSalesReport(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getSalesmanSalesReport', data, { headers: this.reqHeader });
  }
  getSalesmanSalesReportByDate(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getSalesmanSalesReportByDate', data, { headers: this.reqHeader });
  }

  getSalesManWalletDetails(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/getSalesManWalletDetails', data, { headers: this.reqHeader });
  }

  employeeIncentivePayout(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/employeeIncentivePayout', data, { headers: this.reqHeader });
  }

  brand_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/saveItemBrand', data, { headers: this.reqHeader });
  }

  brand_updation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateItemBrand', data, { headers: this.reqHeader });
  }

  brand_list(): Observable<any> {
    return this.http.get(environment.base_url + 'item/getItemBrands', { headers: this.reqHeader });
  }

  brand_listBycompanyId(data:any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemBrandsByCompanyId',data, { headers: this.reqHeader });
  }
  type_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/saveItemType', data, { headers: this.reqHeader });
  }

  type_updation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateItemType', data, { headers: this.reqHeader });
  }

  type_list(): Observable<any> {
    return this.http.get(environment.base_url + 'item/getItemTypes', { headers: this.reqHeader });
  }

  unit_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/saveItemUnit', data, { headers: this.reqHeader });
  }

  unit_updation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateItemUnit', data, { headers: this.reqHeader });
  }

  unit_list(): Observable<any> {
    return this.http.get(environment.base_url + 'item/getItemUnits', { headers: this.reqHeader });
  }

  create_item_category(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/saveitemcategory', data, { headers: this.reqHeader });
  }

  get_all_item_category(): Observable<any> {
    return this.http.get(environment.base_url + 'item/itemCategoryList', { headers: this.reqHeader });
  }

  update_item_category(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateItemCategory', data, { headers: this.reqHeader });
  }

  get_item_category_by_id(data: any): Observable<any> {
    return this.http.get(environment.base_url + 'item/getItemCategory/' + data, { headers: this.reqHeader });
  }

  supplier_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'supplier/saveSupplier', data, { headers: this.fileHeader });
  }

  // supplier_list(): Observable<any> {
  //   return this.http.get(environment.base_url + 'supplier/supplierList', { headers: this.reqHeader });
  // }

  supplier_list(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'supplier/supplierList', data, { headers: this.reqHeader });
  }
    supplier_listbycompanyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'supplier/supplierListBycompanyId', data, { headers: this.reqHeader });
  }

  GetsupplierListBycode(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'supplier/GetsupplierListBycode', data, { headers: this.reqHeader });
  }

  active_supplier_list(): Observable<any> {
    return this.http.get(environment.base_url + 'supplier/activesupplierList', { headers: this.reqHeader });
  }

  supplier_delete(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'supplier/deleteSupplier', data, { headers: this.reqHeader });
  }

  supplier_address_delete(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'supplier/deleteSupplierAddress', data, { headers: this.reqHeader });
  }

  supplier_inactive(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'supplier/inactiveSupplier', data, { headers: this.reqHeader });
  }

  supplier_purchaseorder(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getPurchaseOrderByvendorId', data, { headers: this.reqHeader });
  }

  supplier_costsheet(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCostSheetByvendorId', data, { headers: this.reqHeader });
  }

  supplier_settlement(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getPurchaseSettlementByvendorId', data, { headers: this.reqHeader });
  }

  get_supplier_details_by_id(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'supplier/getSupplierById', data, { headers: this.reqHeader });
  }

  get_quotation_details_by_id(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesQuotationDetailsById', data, { headers: this.reqHeader });
  }

  supplierUpdate(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'supplier/updateSupplier', data, { headers: this.reqHeader });
  }

  deleteSupplierContact(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'supplier/deleteSupplierContact', data, { headers: this.reqHeader });
  }

  RiskSettingsByCompany(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/RiskSettingsByCompany', data, { headers: this.fileHeader });
  }
  updateRiskSettings(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/updateRiskSettings', data, { headers: this.fileHeader });
  }
    taxing_scheme_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/saveTaxingScheme', data, { headers: this.fileHeader });
  }

  get_taxing_scheme_by_company(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/getTaxingSchemeBycompanyId', data, { headers: this.fileHeader });
  }

  getDatasForPurchase(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getDatasForPurchase', data, { headers: this.reqHeader });
  }

  getSalesOrderListBycustomerId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesOrderListBycustomerId', data, { headers: this.reqHeader });
  }

  getSalesSettlementBycustomerId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesSettlementBycustomerId', data, { headers: this.reqHeader });
  }

  getBankList(): Observable<any> {
    return this.http.get(environment.base_url + 'settings/getBankList', { headers: this.reqHeader });
  }

  sales_margin_list_by_companyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/getMarginSettingsBycompanyId', data, { headers: this.reqHeader });
  }

  //delivery
  sendDeliveryById(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/updatedeliverybyid', data, { headers: this.reqHeader });
  }

  //get delivered list
  getDeliveredInvoices(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/searchDeliverydetails', data, { headers: this.reqHeader });
  }

  taxing_scheme_list(): Observable<any> {
    return this.http.get(environment.base_url + 'settings/taxingList', { headers: this.reqHeader });
  }

  get_taxing_details_by_id(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/getTaxingSchemeById', data, { headers: this.reqHeader });
  }

  taxing_scheme__updation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/updateTaxingScheme', data, { headers: this.reqHeader });
  }

  payment_term_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/savePaymentTerm', data, { headers: this.fileHeader });
  }

  payment_term_list(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/paymentTermsListByCompany', data, { headers: this.fileHeader });
  }

  getItemBrandsByCompanyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemBrandsByCompanyId', data, { headers: this.fileHeader });
  }
  updateCount1Assignee(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/changeemployeeForCountOneStockCheck', data, { headers: this.fileHeader });
  }
  updateCount2Assignee(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/changeemployeeForCounttwoStockCheck', data, { headers: this.fileHeader });
  }
  updateCount3Assignee(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/changeemployeeForCountThreeStockCheck', data, { headers: this.fileHeader });
  }
  getAllVehicleBrands(): Observable<any> {
    return this.http.get(environment.base_url + 'item/getVehicleBrands', { headers: this.fileHeader });
  }

  getItemUnitsByCompanyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemUnitsByCompanyId', data, { headers: this.fileHeader });
  }

  itemCategoryListByCompanyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/itemCategoryListByCompanyId', data, { headers: this.fileHeader });
  }

  getActiveItemAttributeListByCompanyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getActiveItemAttributeListByCompanyId', data, { headers: this.fileHeader });
  }

  payment_term_updation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/updatePaymentTerm', data, { headers: this.reqHeader });
  }

  payment_method_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/savePaymentMethod', data, { headers: this.fileHeader });
  }

  payment_method_list(): Observable<any> {
    return this.http.get(environment.base_url + 'settings/getAllpaymentMethodList', { headers: this.fileHeader });
  }
  payment_method_list_Sales(): Observable<any> {
    return this.http.get(environment.base_url + 'settings/getAllpaymentMethodListSales', { headers: this.fileHeader });
  }

  payment_method_updation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/updatePaymentMethod', data, { headers: this.reqHeader });
  }

  purchase_order_type_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/savePurchaseType', data, { headers: this.reqHeader });
  }

  sales_availability_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/saveSalesAvailabilityType', data, { headers: this.reqHeader });
  }

  sales_margin_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/saveSalesMargin', data, { headers: this.reqHeader });
  }

  get_sales_margin_by_id(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/getSalesMarginById', data, { headers: this.reqHeader });
  }

  sales_availability_update(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/updateSalesAvailabilityMethod', data, { headers: this.reqHeader });
  }

  sales_margin_update(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/updateSalesMargin', data, { headers: this.reqHeader });
  }

  purchase_order_list(): Observable<any> {
    return this.http.get(environment.base_url + 'settings/getAllpurchaseTypeList', { headers: this.reqHeader });
  }

  sales_availability_list(): Observable<any> {
    return this.http.get(environment.base_url + 'settings/getAllsalesAvailabilityList', { headers: this.reqHeader });
  }

  sales_margin_list(): Observable<any> {
    return this.http.get(environment.base_url + 'settings/getAllsalesMarginList', { headers: this.reqHeader });
  }

  get_sales_availability_by_id(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/getsalesAvalabilityById', data, { headers: this.reqHeader });
  }

  purchase_order_updation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/updatePurchaseType', data, { headers: this.reqHeader });
  }

  expense_type_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/saveExpenseType', data, { headers: this.fileHeader });
  }

  expense_type_deletion(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/DeleteexpenseTypeById', data, { headers: this.fileHeader });
  }

  expense_type_list(): Observable<any> {
    return this.http.get(environment.base_url + 'settings/getAllexpenseTypeList', { headers: this.reqHeader });
  }

  expense_type_updation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/updateExpenseType', data, { headers: this.reqHeader });
  }

  purchase_order_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/savePurchaseOrder', data, { headers: this.fileHeader });
  }

  saveIncentiveMaster(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/saveIncentiveMaster', data, { headers: this.reqHeader });
  }

  //Incentive V2
  saveIncentiveMasterV2(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive2/saveIncentiveMasterV2', data, { headers: this.reqHeader });
  }

  getFilteredIncentiveListV2(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive2/getFilteredIncentiveListV2', data, { headers: this.reqHeader });
  }

  getIncentiveDetailsByIdV2(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive2/getIncentiveDetailsByIdV2', data, { headers: this.reqHeader });
  }

  updateIncentiveMasterV2(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive2/updateIncentiveMasterV2', data, { headers: this.reqHeader });
  }
  getIncentiveListByDetailsV2(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive2/getIncentiveListByDetailsV2', data, { headers: this.reqHeader });
  }
  getSelectedIncentiveDataV2(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive2/getSelectedIncentiveDataV2', data, { headers: this.reqHeader });
  }

  saveMonthlyBranchIncentiveDetailsV2(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive2/saveMonthlyBranchIncentiveDetailsV2', data, { headers: this.reqHeader });
  }
  getUserIncentiveDashData(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive2/getUserIncentiveDashDataV2', data, { headers: this.reqHeader });
  }

  saveIncentiveWorkDays(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/saveIncentiveWorkDays', data, { headers: this.reqHeader });
  }

  sales_invoice_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/savesalesOrder', data, { headers: this.reqHeader });
  }

  sales_receipt_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/saveSalesReceipt', data, { headers: this.reqHeader });
  }

  sales_Returnreceipt_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/saveSalesReturnReceipt', data, { headers: this.reqHeader });
  }

  sales_invoice_update(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/updateSalesOrder', data, { headers: this.reqHeader });
  }

  getAllSalesList(): Observable<any> {
    return this.http.get(environment.base_url + 'sales/getSalesOrderList', { headers: this.reqHeader });
  }

  getSalesOrderListByFilter(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesOrderListByFilter', data, { headers: this.reqHeader });
  }

  getSaleOrderList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSaleOrderListDash', data, { headers: this.reqHeader });
  }

  //sales total
  getCustomerSalesByCustomerId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getCustomerSalesSummary', data, { headers: this.reqHeader });
  }

  getAllSalesInvoiceList(): Observable<any> {
    return this.http.get(environment.base_url + 'sales/getSalesOrderInvoiceList', { headers: this.reqHeader });
  }

  getAllQuotationList(): Observable<any> {
    return this.http.get(environment.base_url + 'sales/getSalesQuotationList', { headers: this.reqHeader });
  }

  purchase_order_update(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/updatePurchaseOrder', data, { headers: this.fileHeader });
  }

  purchase_item_price(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/fetchPurchaseItemPrice', data, { headers: this.fileHeader });
  }

  cost_sheet_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/saveCostSheet', data, { headers: this.fileHeader });
  }

  checkInvoiceDuplicate(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/checkInvoiceExists', data, { headers: this.fileHeader });
  }

  cost_sheet_updation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/updateCostSheet', data, { headers: this.fileHeader });
  }

  get_costsheetSettlement_list(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getPurchaseOrderSettlementList', data, { headers: this.fileHeader });
  }

  save_costsheetSettlement(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/savePurchaseSettlement', data, { headers: this.fileHeader });
  }

  get_salesSettlement_list(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesSettlementList', data, { headers: this.fileHeader });
  }

  save_salesSettlement(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/saveSalesSettlement', data, { headers: this.fileHeader });
  }

  getMarginSettingsBycompanyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/getMarginSettingsBycompanyIdAndType', data, { headers: this.reqHeader });
  }

  customer_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'customer/saveCustomer', data, { headers: this.reqHeader });
  }

  saveCustomerAdvance(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'customer/saveAdvanceAmount', data, { headers: this.reqHeader });
  }
  updateCustomerAdvance(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'customer/updateAdvanceAmount', data, { headers: this.reqHeader });
  }
  customer_list(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'customer/customerList', data, { headers: this.reqHeader });
  }

  getCustomerListByCompanyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'customer/customerListBycompanyId', data, { headers: this.reqHeader });
  }
  quickcustomerCreate(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'customer/quickcustomerCreate', data, { headers: this.reqHeader });
  }
    getAdvanceCustomerListByCompanyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'customer/advancecustomerListBycompanyId', data, { headers: this.reqHeader });
  }

  getChequeNumbersByCompany(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/chequenumberbycompany', data, { headers: this.reqHeader });
  }

  getAllBanks(): Observable<any> {
    return this.http.get(environment.base_url + 'sales/allbanks', { headers: this.reqHeader });
  }

  getCustomerDetailsById(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'customer/getCustomerDetails', data, { headers: this.reqHeader });
  }

  getAdvanceLogBycustomerId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'customer/advanceLogList', data, { headers: this.reqHeader });
  }

  customer_update(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'customer/updateCustomer', data, { headers: this.reqHeader });
  }

  customer_inactive(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'customer/inactiveCustomer', data, { headers: this.reqHeader });
  }

  getAllSalesDetailsById(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesOrderDetailsById', data, { headers: this.reqHeader });
  }
  getSalesDraftDetailsById(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesOrderDraftDetailsById', data, { headers: this.reqHeader });
  }

  getAllPurchaseSummary(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getPurchaseSummaryList', data, { headers: this.reqHeader });
  }

  getAllSalesSummary(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesSummaryList', data, { headers: this.reqHeader });
  }

  getAllSalesSummaryCustomer(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getAllSalesSummaryCustomer', data, { headers: this.reqHeader });
  }

  getAllSalesSummaryBySalesman(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesSummaryListBySalesman', data, { headers: this.reqHeader });
  }

  getCompanySalesSummaryReportByCustomer(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getCompanySalesSummaryReportByCustomer', data, { headers: this.reqHeader });
  }

  getCompanyPurchaseSummaryReportBySupplier(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCompanyPurchaseSummaryReportBySupplier', data, { headers: this.reqHeader });
  }
  getCompanyPurchaseSummaryReportByUser(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCompanyPurchaseSummaryReportByPurchaseMan', data, { headers: this.reqHeader });
  }
  getCompanySalesSummaryReportBySaleMan(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getCompanySalesSummaryReportBySaleMan', data, { headers: this.reqHeader });
  }

  getSalesSummaryReportList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getSalesSummaryReportList', data, { headers: this.reqHeader });
  }

  getAllPartsListByRange(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getAllPartsListByRange', data, { headers: this.reqHeader });
  }
  saveAllPartsListForReorder(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/saveAllPartsListForReorder', data, { headers: this.reqHeader });
  }
    getsalesreorderReportbyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getsalesreorderReportbyId', data, { headers: this.reqHeader });
  }
  getDailyreorderReportListbycompanyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/DailyPartsListForReorder', data, { headers: this.reqHeader });
  }
  viewRfQuotationByToken(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'quotation/viewRfQuotationByToken', data, { headers: this.reqHeader });
  }
  viewRfQuotationByRfqId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'quotation/getRfQuotationDetailsByRfqId', data, { headers: this.reqHeader });
  }

  createRFQOrder(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/saveReorderPurchase', data, { headers: this.reqHeader });
  }
  updateRfQuotationByVendor(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'quotation/updateRfQuotationByVendor', data, { headers: this.reqHeader });
  }
  changesalesreorderReportStatusbyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/changesalesreorderReportStatusbyId', data, { headers: this.reqHeader });
  }

    getsalesreorderReportListbycompanyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getsalesreorderReportListbycompanyId', data, { headers: this.reqHeader });
  }
  getDailyStockLogList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getDailyStockLogList', data, { headers: this.reqHeader });
  }

  getAllStockLog(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getCurrentStockListNew', data, { headers: this.reqHeader });
  }
  getAllStockLogToExcel(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getCurrentStockListForExcel', data, { headers: this.reqHeader });
  }
  getAllFastMovingPartsListLog(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getFastMovingPartsList', data, { headers: this.reqHeader });
  }

  getAllMinStockPartsList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getAllMinStockPartsList', data, { headers: this.reqHeader });
  }

  getAllReorderPartsList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getAllReorderPartsList', data, { headers: this.reqHeader });
  }

  getAllPartAgeList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getPartAgeList', data, { headers: this.reqHeader });
  }

  getAllPartAgeListDummy(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getPartAgeListNew', data, { headers: this.reqHeader });
  }

  getPartNumberInsights(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getPartNumberInsights', data, { headers: this.reqHeader });
  }
  getPartInsightsByInvoiceNumber(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getPartInsightsByInvoiceNumber', data, { headers: this.reqHeader });
  }
  getPartInsightsByDateRange(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getPartInsightsByDateRange', data, { headers: this.reqHeader });
  }
  getPartNumberMovementHistory(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getPartNumberMovementHistory', data, { headers: this.reqHeader });
  }
  getPartNumberInsightsBybrandandType(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getPartNumberInsightsBybrandandType', data, { headers: this.reqHeader });
  }

  getAllSupplierForReport(): Observable<any> {
    return this.http.get(environment.base_url + 'report/getAllSupplierForReport', { headers: this.reqHeader });
  }

  getUnsoldItemsDetails3MonthsByBranch(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getUnsoldItemsDetails3MonthsByBranch', data, { headers: this.reqHeader });
  }

  getUnsoldItemsDetails6MonthsByBranch(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getUnsoldItemsDetails6MonthsByBranch', data, { headers: this.reqHeader });
  }

  getUnsoldItemsDetails9MonthsByBranch(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getUnsoldItemsDetails9MonthsByBranch', data, { headers: this.reqHeader });
  }

  getUnsoldItemsDetails12MonthsByBranch(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getUnsoldItemsDetails12MonthsByBranch', data, { headers: this.reqHeader });
  }

  getUnsoldItemsDetailsGT12MonthsByBranch(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getUnsoldItemsDetailsGT12MonthsByBranch', data, { headers: this.reqHeader });
  }

  getHourlyCompanySalesData(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getHourlyCompanySalesData', data, { headers: this.reqHeader });
  }

  getCompanyIncomeReport(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getCompanyIncomeData', data, { headers: this.reqHeader });
  }

  getTotalSalesByCompanyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getTotalSalesByCompanyId', data, { headers: this.reqHeader });
  }

  getCustomerStatement(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getCustomerStatementList', data, { headers: this.reqHeader });
  }
  getCustomerCreditOutstanding(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getCreditoutstanding', data, { headers: this.reqHeader });
  }
  getCreditoutstandinggreaterthanzero(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getCreditoutstandinggreaterthanzero', data, { headers: this.reqHeader });
  }
  getSupplierCreditOutstanding(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getSupplierCreditoutstanding', data, { headers: this.reqHeader });
  }


  getReceiptDetailsBysalesOrderId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesOrderReciptDetailsById', data, { headers: this.reqHeader });
  }

  getReceiptDetailsBysalesReturnId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesOrderReciptDetailsByReturnId', data, { headers: this.reqHeader });
  }

  sales_quotation_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/saveSalesQuotation', data, { headers: this.reqHeader });
  }

  sales_quotation_updation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/updateSalesQuotation', data, { headers: this.reqHeader });
  }

  sales_quotation_item_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/saveSalesQuotationItemTypes', data, { headers: this.reqHeader });
  }

  sales_quotation_item_save(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/saveSalesQuotationItem', data, { headers: this.reqHeader });
  }

  getCompanyList(): Observable<any> {
    return this.http.get(environment.base_url + 'item/getCompanyList', { headers: this.reqHeader });
  }

  get_company_branch_list(data: any): Observable<any> {
    return this.http.get(environment.base_url + 'org/branchListBycompanyId/' + data, { headers: this.reqHeader });
  }

  subcategory_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/saveItemSubCategory', data, { headers: this.reqHeader });
  }

  subcategory_updation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateItemSubCategory', data, { headers: this.reqHeader });
  }

  getcostsheetReturnApprovalList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getcostsheetReturnApprovalList', data, { headers: this.reqHeader });
  }

  getAllsalesReturnApprovalList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getsalesReturnApprovalList', data, { headers: this.reqHeader });
  }

  getcostsheetReturnApprovalHistoryList(): Observable<any> {
    return this.http.get(environment.base_url + 'purchase/getcostsheetReturnHistoryList', { headers: this.reqHeader });
  }

  getSalesOrderApprovalDetailsById(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesOrderReturnDetailsById', data, { headers: this.reqHeader });
  }

  getSalesOrderReturnList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getsalesReturnList', data, { headers: this.reqHeader });
  }

  sales_return_approvalcreation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/updateSalesReturnApprovalDetails', data, { headers: this.reqHeader });
  }

  subcategory_list(): Observable<any> {
    return this.http.get(environment.base_url + 'item/itemSubCategoryList', { headers: this.reqHeader });
  }

  getAllPurchaseList(): Observable<any> {
    return this.http.get(environment.base_url + 'purchase/getPurchaseOrderList', { headers: this.reqHeader });
  }

  getPurchaseOrderListByDate(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getPurchaseOrderListByFilter', data, { headers: this.reqHeader });
  }

  getAllPurchaseDetailsById(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getPurchaseOrderById', data, { headers: this.reqHeader });
  }

  getCostSheetItemReturnHistory(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCostSheetItemReturnHistory', data, { headers: this.reqHeader });
  }

  getCostSheetReturnById(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCostSheetReturnById', data, { headers: this.reqHeader });
  }

  getSalesorderItemReturnHistory(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesorderItemReturnHistory', data, { headers: this.reqHeader });
  }

  getAllCostSheetList(): Observable<any> {
    return this.http.get(environment.base_url + 'purchase/getCostSheetList', { headers: this.reqHeader });
  }

  getAllCostSheetListByFilter(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCostSheetListByFilter', data, { headers: this.reqHeader });
  }

  getAllCostSheetReturnList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCostsheetReturnListBybranchId', data, { headers: this.reqHeader });
  }

  getAllSalesOrderReturnList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesOrdereturnListBybranchId', data, { headers: this.reqHeader });
  }

  getCostSheetReturnDetailsbycostsheetId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCostSheetReturnDetailsbycostsheetId', data, { headers: this.reqHeader });
  }

  getAllCostsheetDetailsById(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCostSheetById', data, { headers: this.reqHeader });
  }

  customer_attachment_upload(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'customer/saveCustomerAttachment', data, { headers: this.fileHeader });
  }

  getAllPOApprovalList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getPurchaseApprovalList', data, { headers: this.reqHeader });
  }

  getAllHistoryList(): Observable<any> {
    return this.http.get(environment.base_url + 'purchase/getPurchaseHistoryList', { headers: this.reqHeader });
  }

  getAllcostsheetApprovalList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCostsheetApprovalList', data, { headers: this.reqHeader });
  }

  getAllcostsheetApprovalListByType(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getAllcostsheetApprovalListByType', data, { headers: this.reqHeader });
  }

  getAllsalesApprovalList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesOrderApprovalList', data, { headers: this.reqHeader });
  }

  getAllsalesApprovalHistoryList(): Observable<any> {
    return this.http.get(environment.base_url + 'sales/getSalesOrderHistorylList', { headers: this.reqHeader });
  }

  getAllcostsheetHistoryList(): Observable<any> {
    return this.http.get(environment.base_url + 'purchase/getCostsheetHistoryList', { headers: this.reqHeader });
  }

  getAllPurchaseApprovalDetailsById(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getPurchaseOrderApprovalDetailsById', data, { headers: this.reqHeader });
  }

  getAllSalesApprovalDetailsById(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesOrderApprovalDetailsById', data, { headers: this.reqHeader });
  }

  getAllCostsheetApprovalDetailsById(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCostsheetApprovalDetailsById', data, { headers: this.reqHeader });
  }

  getCostsheetReturnApprovalDetailsById(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCostSheetReturnDetailsById', data, { headers: this.reqHeader });
  }
  purchase_order_approvalcreation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/updatePOApprovalDetails', data, { headers: this.reqHeader });
  }

  sales_order_approvalcreation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/updateSalesApprovalDetails', data, { headers: this.reqHeader });
  }

  getItem_transaction_details_by_masterId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemTransactionDetailsByMasterId', data, { headers: this.reqHeader });
  }

    updatePendingDailyRiskpurchaseItemStatus(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/updatePendingDailyRiskpurchaseItemStatus', data, { headers: this.reqHeader });
  }

  getItem_purchaseHistory(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getPurchaseOrderHistoryByitemId', data, { headers: this.reqHeader });
  }

  getItem_purchaseHistory_ByCompany(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getcompanyPurchaseOrderHistoryByitemId', data, { headers: this.reqHeader });
  }

  getItem_salesHistory(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesOrderHistoryByitemId', data, { headers: this.reqHeader });
  }

  costsheet_approvalcreation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/updateCSApprovalDetails', data, { headers: this.reqHeader });
  }

  costsheet_return_approvalcreation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/updateCSReturnApprovalDetails', data, { headers: this.reqHeader });
  }

  getCostsheetListByBranchId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCostsheetListBybranchId', data, { headers: this.reqHeader });
  }

  getCostsheetListBycompanyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCostsheetListBycompanyId', data, { headers: this.reqHeader });
  }
  getSalesOrderListByBranchId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesOrderListBybranchId', data, { headers: this.reqHeader });
  }

  submitCostsheetReturn(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/saveCostSheetReturn', data, { headers: this.reqHeader });
  }
  submitSalesOrderReturn(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/saveSalesOrderReturn', data, { headers: this.reqHeader });
  }

  updateSalesOrderReturn(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/updateSalesOrderReturn', data, { headers: this.reqHeader });
  }

  updateCostsheetReturn(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/updateCostSheetReturn', data, { headers: this.reqHeader });
  }

  get_settings_details(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/GetSettingsById', data, { headers: this.reqHeader });
  }

  settings_updation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/updateSettings', data, { headers: this.reqHeader });
  }

  getSequenceDetails(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/GetsequenceDataBybranchId', data, { headers: this.reqHeader });
  }

  sequence_updation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/updateSequence', data, { headers: this.reqHeader });
  }

  attribute_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/saveItemAttribute', data, { headers: this.reqHeader });
  }

  get_attribute_list(): Observable<any> {
    return this.http.get(environment.base_url + 'item/getItemAttributeList', { headers: this.reqHeader });
  }

  get_attribute_details(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemAttributeDetailsbyId', data, { headers: this.reqHeader });
  }

  attribute_updation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateItemAttribute', data, { headers: this.reqHeader });
  }

  update_attribute_status(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateItemAttributeStatusbyId', data, { headers: this.reqHeader });
  }

  update_attribute_Lockstatus(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateItemAttributeLockStatusbyId', data, { headers: this.reqHeader });
  }

  get_active_attribute_list(): Observable<any> {
    return this.http.get(environment.base_url + 'item/getActiveItemAttributeList', { headers: this.reqHeader });
  }

  taxing_scheme_delete(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/updatePaymentTerm', data, { headers: this.reqHeader });
  }

  getPOSettlementDetails(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getPurchaseSettlementById', data, { headers: this.reqHeader });
  }

  getSalesSettlementById(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesSettlementById', data, { headers: this.reqHeader });
  }

  updatePriceStandard(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/updatePriceStandard', data, { headers: this.reqHeader });
  }

  savePriceStandard(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/savePriceStandard', data, { headers: this.reqHeader });
  }
  saveAllowedIP(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/savePermitedIp', data, { headers: this.reqHeader });
  }
  updateAllowedIP(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/updatePermitedIp', data, { headers: this.reqHeader });
  }

  SavesalesMarginSubmit(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'settings/updateMarginSettings', data, { headers: this.reqHeader });
  }

  PriceStandardList(): Observable<any> {
    return this.http.get(environment.base_url + 'settings/PriceStandardList', { headers: this.reqHeader });
  }

  saleInvoicePrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-soinv-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  salePerformaInvoicePrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-soinvperforma-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  saleQuotationPerformaInvoicePrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-soquotationperforma-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  saleInvoicePicklistPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-soinv-picklist-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  branchTransferListPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-branch-transfer-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  binLocationPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-binlocation-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  salesInvoiceListPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-soinvoicelist-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  saleOrderReturnPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-soinvrtn-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  saleSummaryPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-salessummary-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  eachPurchaseSummaryPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-eachpurchasesummary-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  purchaseSummaryPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-purchasesummary-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  salesQuotationPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-soquotation-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  customerStatementPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-custstatement-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  creditOutstandingPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-creditOutstanding-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  selectedPOSettlementPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generatePurchaseSettlementReport', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  vendorOutstandingPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-vendorOutstanding-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  purchaseRequestPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-purchasrequest-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  poSettlementReceiptPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-posettlement-receipt-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  poSettlementPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-posettlement-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  soSettlementPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-sosettlement-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  soSettlementReceiptPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-sosettlement-receipt-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  purchaseOrderPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-po-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  purchaseOrderEmail(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'email/generate-po-email', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  customerEmail(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'email/generate-cust-email', data, { headers: this.reqHeader, responseType: 'blob' });
  }
  bulkcustomerEmail(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'email/send-customer-statements-bulk', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  saleInvoiceEmail(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'email/generate-so-invoice-email', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  saleQuotationEmail(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'email/generate-soQuote-email', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  purchaseOrderPrintNew(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-po-pdf-new', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  costSheetPrint(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-cs-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

  getCostsheetListBybranchIdForBin(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCostsheetListBybranchIdForBin', data, { headers: this.reqHeader });
  }

  saveCostsheetItemBinLoc(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/saveCostsheetItemBinLoc', data, { headers: this.reqHeader });
  }

  getAllFilteredSalesOrderInvoicedList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getAllFilteredSalesOrderInvoicedList', data, { headers: this.reqHeader });
  }

    getAllFilteredRiskItemList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getDailyRiskpurchaseItemList', data, { headers: this.reqHeader });
  }
  getsupplierSuggetionByitemId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getsupplierSuggetionByitemId', data, { headers: this.reqHeader });
  }
  saveRfQuotation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'quotation/saveRfQuotation', data, { headers: this.reqHeader });
  }
  getRfQuotationList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'quotation/getRfQuotationListByCompanyId', data, { headers: this.reqHeader });
  }
  getRfQuotationVendorDetailsByRfqId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'quotation/getRfQuotationVendorDetailsByRfqId', data, { headers: this.reqHeader });
  }
  getPendingFilteredRiskItemList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/getPendingDailyRiskpurchaseItemList', data, { headers: this.reqHeader });
  }

  updateItemMasterListRiskFlag(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/updateItemMasterListRiskFlag', data, { headers: this.reqHeader });
  }

  getAllFilteredSalesOrderInvoicedListOrderby(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getPendingSalesOrderListOrderBysalesorderApprovedeDate', data, { headers: this.reqHeader });
  }

  getAllFilteredSalesOrderInvoicedListForGrouping(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getAllFilteredSalesOrderInvoicedListFull', data, { headers: this.reqHeader });
  }



  getCostSheetListSummaryListByFilter(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getPurchaseSummaryList', data, { headers: this.reqHeader });
  }

  getCostSheetListSummaryListByFilterDetailed(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getPurchaseSummaryListView', data, { headers: this.reqHeader });
  }

  savePurchaseRequest(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/savePurchaseRequest', data, { headers: this.reqHeader });
  }

  getAllPurchaseRequestList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getAllPurchaseRequestList', data, { headers: this.reqHeader });
  }

  getPurchaseRequestListByItemId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getPurchaseRequestListByItemId', data, { headers: this.reqHeader });
  }

  getPurchaseRequestListByItemNumber(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getPurchaseRequestListByItemNumber', data, { headers: this.reqHeader });
  }

  updatePurchaseRequest(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/updatePurchaseRequest', data, { headers: this.reqHeader });
  }

  getFilteredTransactionReport(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getFilteredTransactionReport', data, { headers: this.reqHeader });
  }

  getPurchaseFilteredTransactionReport(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getFilteredPurchaseTransactionReport', data, { headers: this.reqHeader });
  }
    getCompanyPurchaseSalesSummaryLast12Months(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCompanyPurchaseSalesSummaryLast12Months', data, { headers: this.reqHeader });
  }

  deletePurchaseOrder(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/deletePurchaseOrder', data, { headers: this.reqHeader });
  }

  getsalesReturnListByFilter(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getsalesReturnListByFilter', data, { headers: this.reqHeader });
  }

  updateUserPassword(data: any) {
    return this.http.post(environment.base_url + 'user/updateUserPassword', data, { headers: this.reqHeader });
  }

  saveEmailTemplate(data: any) {
    return this.http.post(environment.base_url + 'email/saveEmailTemplate', data, { headers: this.reqHeader });
  }

  getAllEmailTemplate(data: any) {
    return this.http.post(environment.base_url + 'email/getEmailTemplateListByType', data, { headers: this.reqHeader });
  }
  getAllPermittedList() {
    return this.http.get(environment.base_url + 'settings/getPermittedIPList', { headers: this.reqHeader });
  }

  getEmailDetailsById(data: any) {
    return this.http.post(environment.base_url + 'email/getEmailTemplateById', data, { headers: this.reqHeader });
  }

  updateEmailTemplate(data: any) {
    return this.http.post(environment.base_url + 'email/updateEmailTemplate', data, { headers: this.reqHeader });
  }

  deleteEmailTemplete(data: any) {
    return this.http.post(environment.base_url + 'email/deleteEmailTemplateById', data, { headers: this.reqHeader });
  }

  getCostsheetApprovalHistoryList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getCostsheetApprovalHistoryList', data, { headers: this.reqHeader });
  }

  getcostsheetReturnHistoryApprovalList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getcostsheetReturnHistoryApprovalList', data, { headers: this.reqHeader });
  }

  getsalesReturnApprovalHistoryList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getsalesReturnApprovalHistoryList', data, { headers: this.reqHeader });
  }

  getSalesOrderHistoryApprovalList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesOrderHistoryApprovalList', data, { headers: this.reqHeader });
  }

  getPurchaseApprovalHistoryList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getPurchaseApprovalHistoryList', data, { headers: this.reqHeader });
  }

  getFilteredIncentiveList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/getFilteredIncentiveList', data, { headers: this.reqHeader });
  }

  getIncentiveDetailsById(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/getIncentiveDetailsById', data, { headers: this.reqHeader });
  }
  updateIncentiveMaster(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/updateIncentiveMaster', data, { headers: this.reqHeader });
  }

  getFilteredWorkingDaysList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/getFilteredWorkingDaysList', data, { headers: this.reqHeader });
  }

  updateIncentiveWorkDays(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/updateIncentiveWorkDays', data, { headers: this.reqHeader });
  }

  updateIncentive(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive/updateBranchCollection', data, { headers: this.reqHeader });
  }
  updateIncentiveV2(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'incentive2/updateIncentivePayoutV2', data, { headers: this.reqHeader });
  }

  deleteSalesOrder(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/deleteSalesOrder', data, { headers: this.reqHeader });
  }

  getSalesQuotationListByFilter(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesQuotationListByFilter', data, { headers: this.reqHeader });
  }

  branchTransfer_Request_creation(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/saveBranchTransferRequest', data, { headers: this.reqHeader });
  }

  branchTransfer_Request_list(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getPendingBranchTransferRequests', data, { headers: this.reqHeader });
  }

  branchTransfer_history_list(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getHistoryBranchTransferRequests', data, { headers: this.reqHeader });
  }

  branchTransfer_Request_DetailsbyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getBranchTransferRequestDetailsById', data, { headers: this.reqHeader });
  }

  branchTransfer_Request_accept(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateBranchTransferRequest', data, { headers: this.reqHeader });
  }

  branchTransfer_Request_initiate(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/initiateBranchTransfer', data, { headers: this.reqHeader });
  }

  branchTransfer_Request_receive(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/recveiveBranchTransferRequest', data, { headers: this.reqHeader });
  }

  min_stock_update(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/updateMinStockPartsList', data, { headers: this.reqHeader });
  }
  getAllInvoiceListBycompanyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesOrderListBycompanyId', data, { headers: this.reqHeader });
  }
  getBranchTransferListBycompanyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getBranchTransferListBycompanyId', data, { headers: this.reqHeader });
  }

  getLoginLogs(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'user/userLogList', data, { headers: this.reqHeader });
  }
  getCustomerAdvances(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'customer/customeradvancedetailsList', data, { headers: this.reqHeader });
  }

  print_advance(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'print/generate-advance-pdf', data, { headers: this.reqHeader, responseType: 'blob' });
  }

    get_risk_details(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'report/get_risk_details', data, { headers: this.reqHeader });
  }
}