import { HttpHeaders, HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ItemMasterService {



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

  saveItemMaster(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/saveItemMaster', data, { headers: this.reqHeader });
  }

  saveItemMasterNew(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/saveItemMasterNew', data, { headers: this.reqHeader });
  }

  updateItemMasterNew(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateItemMasterNew', data, { headers: this.reqHeader });
  }

  saveItemMasterListNew(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/saveItemMasterListNew', data, { headers: this.reqHeader });
  }

  updateItemMasterListNew(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateItemMasterListNew', data, { headers: this.reqHeader });
  }

  getItemMasterListByPartNumber(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemListByPartNumber', data, { headers: this.reqHeader });
  }

  getItemMasterListByPartNumberSpecial(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemListByPartNumberSpecial', data, { headers: this.reqHeader });
  }

  getItemMasterListByQuery(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemListByQuery', data, { headers: this.reqHeader });
  }

  updateItemMaster(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateItemMaster', data, { headers: this.reqHeader });
  }

  getSubcategoryByCategoryId(data: any): Observable<any> {
    return this.http.get(environment.base_url + 'item/itemSubCategoryList/' + data, { headers: this.reqHeader });
  }

  getItemMasterList(): Observable<any> {
    return this.http.get(environment.base_url + 'item/getItemList', { headers: this.reqHeader });
  }

  getItemDetails(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemBymasterDetailsbyId', data, { headers: this.reqHeader });
  }

  updateItemMasterFromPO(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateItemMasterFromPO', data, { headers: this.reqHeader });
  }

  getItemMasterDetails(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemDetailsbyId', data, { headers: this.reqHeader });
  }
  getItemReserveDetails(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemReserveDetailsbyId', data, { headers: this.reqHeader });
  }

  getSupersededItemDetails(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getSupersessionItemBymasterId', data, { headers: this.reqHeader });
  }

  getSupersededItemDetailsbyPartnumber(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getSupersessionItemByPartNumber', data, { headers: this.reqHeader });
  }

  getItemBrandListByPartNumnber(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemBrandDetailsbypartNumber', data, { headers: this.reqHeader });
  }

  getItemTypeListByPartNumnberAndBrand(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemAttributeListbypartNumberAndbrandId', data, { headers: this.reqHeader });
  }

  getItemcheckByPartNumberBrandAndUnit(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemCheckbypartNumberbrandIdAndUnit', data, { headers: this.reqHeader });
  }

  getItemMasterListByBranchId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemListBybranchIdwithLimit', data, { headers: this.reqHeader });
  }

  getItemMasterListByCompanyId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemListBycompanyIdwithLimit', data, { headers: this.reqHeader });
  }

  getUniqueItemMasterListByBranchId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getUniqueItemListBybranchIdwithLimit', data, { headers: this.reqHeader });
  }

  getItemMasterDetailsByCriteria(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemMasterDetailsbypartNumberAndbrandIdAndType', data, { headers: this.reqHeader });
  }

  get_item_by_masterid(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemBymasterId', data, { headers: this.reqHeader });
  }
  getLockedatributeList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemLockedAttributeList', data, { headers: this.reqHeader });
  }

  getSaleItemDetails(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemDetailsbypartNumberAndbrandIdAndType', data, { headers: this.reqHeader });
  }

  getItemDetailsByparams(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getRequestItemDetailsbypartNumberAndbrandIdAndType', data, { headers: this.reqHeader });
  }
  getItemStockdetails(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemDetailsbyIdAndBranchId', data, { headers: this.reqHeader });
  }

  getExistingItemDetails(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/existingItemCheck', data, { headers: this.reqHeader });
  }

  getItemDetailsByCriteria(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getItemDetailsByCriteria', data, { headers: this.reqHeader });
  }

  getPurchaseRequestItemDetails(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getRequestItemDetailsbypartNumberAndbrandIdAndType', data, { headers: this.reqHeader });
  }

  getPOSettlementList(): Observable<any> {
    return this.http.get(environment.base_url + 'purchase/getPurchaseSettlementList', { headers: this.reqHeader });
  }

  getSOSettlementList(): Observable<any> {
    return this.http.get(environment.base_url + 'sales/getSalesSettlementList', { headers: this.reqHeader });
  }

  getSalesSettlementFilteredList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/getSalesSettlementFilteredList', data, { headers: this.reqHeader });
  }

  getpurchaseSettlementFilteredList(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'purchase/getpurchaseSettlementFilteredList', data, { headers: this.reqHeader });
  }

  saveadjuststockItem(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/stockadjustmentByadmin', data, { headers: this.reqHeader });
  }
  TallyexportToExcel(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'sales/exportSalesSettlementExcel', data, { headers: this.fileHeader,responseType: 'blob' });
  }
  getstockadjustmentListByPartNumber(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getstockadjustmentListByPartNumber', data, { headers: this.reqHeader });
  }
  getstockadjustmentListByInventoryId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getstockadjustmentListByInventoryId', data, { headers: this.reqHeader });
  }
  getItemMasterListByPartNumberAndcompany(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemMasterListByPartNumberAndcompany', data, { headers: this.reqHeader });
  }

  getItemAdvanceSearchDetails(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemAdvanceSearchDetailsbyItemNumber', data, { headers: this.reqHeader });
  }
  
  getItemsByPartNumbers(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemsByPartNumbers', data, { headers: this.reqHeader });
  }

  getCrossNumbersByBrandSet(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getCrossNumbersByBrandSet', data, { headers: this.reqHeader });
  }

  getRecommendedBrands(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getRecommendedBrands', data, { headers: this.reqHeader });
  }

  getCrossNumbersByBrandId(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getCrossNumbersByBrandId', data, { headers: this.reqHeader });
  }
  updateSpecialPrice(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/updateItemSpecialPrice', data, { headers: this.reqHeader });
  }
  getItemSpecialPriceHistory(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/getItemSpecialPriceHistory', data, { headers: this.reqHeader });
  }
  removeSpecialPrice(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'item/removeItemSpecialPrice', data, { headers: this.reqHeader });
  }
    updatebulkstockData(formData: FormData): Observable<any> {
    return this.http.post(environment.base_url + 'item/bulkStockAdjustment', formData, { headers: this.fileHeader});
  }
}
