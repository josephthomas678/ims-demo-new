import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-cost-sheet-return-view',
  templateUrl: './cost-sheet-return-view.component.html',
  styleUrls: ['./cost-sheet-return-view.component.css'],
})
export class CostSheetReturnViewComponent implements OnInit {

  @ViewChild('ItemHistoryModal') ItemHistoryModal !: ModalComponent;
  search = '';
  costsheetDetails: any = [];
  costsheetReturnId: any;
  costsheetPurchaseOrder: any;
  costsheetReturnItems: any;
  costsheetDetailsFlag: boolean = false;
  costsheetReuturnTotalAmount: any = 0.00;
  costsheetReturnTotalVat: any = 0.00;
  costsheetNetAmount: any = 0.00;
  vat: any = 0.00;
  selectedItemHistory: any;
  costsheetId: any;
  selectedItemTotalVat: any = 0.00
  selectedItemTotalAmount: any = 0.00
  selectedItemTotalNetAmount: any = 0.00
  purchaseSupplierCreditPeriod: any;
  purchaseSupplierCreditAvailable: any;
  pricestandardData: any;

  cols = [
    { field: 'costsheetReturnNumber', title: 'CS Return No:' },
    { field: 'itemasterNumber', title: 'Part No:' },
    { field: 'brandName', title: 'Brand' },
    { field: 'attributevalueContent', title: 'Type' },
    { field: 'csReturnPurchaseQuantity', title: 'Purchase Qty' },
    { field: 'csReturnPurchaseUnitcost', title: 'Total Cost' },
    { field: 'csReturnPurchaseVAT', title: 'Total Vat' },
    { field: 'csReturnItemQuantity', title: 'Rtn Qty' },
    { field: 'csReturnItemUnitcost', title: 'Rtn Cost' },
    { field: 'csReturnItemVAT', title: 'Rtn Vat' },
  ];

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    public itemasterService: ItemMasterService,
    private route: ActivatedRoute,
  ) { }

  ngOnInit(): void {
    this.getDatasForPurchase(-1);
    this.route.queryParams.subscribe((params) => {
      this.costsheetReturnId = Number(atob(atob(params['param'])));
    });
    if (this.costsheetReturnId != 0) {
      this.getCostSheetDetailsById();
    }
  }

  capitalize(userName: string): string {
    return userName.charAt(0).toUpperCase() + userName.slice(1);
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

  getDatasForPurchase(companyId: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.pricestandardData = rData.data.pricestandardData;
      }
    });
  }

  getTaxingSchemeBycompanyId($event: any) {
    this.service.get_taxing_scheme_by_company({ "companyId": $event }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.vat = parseFloat(rData.data.taxingRate);
      }
    });
  }

  getCostSheetDetailsById() {
    let data = {
      costsheetReturnId: this.costsheetReturnId,
    };
    this.service.getCostSheetReturnById(data).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.costsheetDetails = rData.data;
        this.purchaseSupplierCreditPeriod = rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier?.supplierPaymentTerms != null ? rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier?.supplierPaymentTerms?.paymentTermsDueDays + " Days" : "-",
          this.purchaseSupplierCreditAvailable = rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLReached + " / " + rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit : "-",
          this.costsheetPurchaseOrder = rData.data.costsheetReturnCostSheet.costsheetPurchaseOrder;
        this.getTaxingSchemeBycompanyId(this.costsheetPurchaseOrder.purchaseorderCompany.companyId);
        this.costsheetId = rData.data.costsheetReturnCostSheet.costsheetId
        this.costsheetReturnItems = rData.data.costsheetReturnItems;
        this.costsheetReturnItems.forEach((element: any) => {
          const purchaseTotalAmount = (Number(element.csReturnPurchaseQuantity) * Number(element.csReturnItemUnitcost)).toFixed(2);
          const purchaseTotalVAT = (Number(element.csReturnPurchaseQuantity) * Number(element.csReturnItemVAT)).toFixed(2);
          element.csReturntotalAmount = Number(element.csReturnItemQuantity) * Number(element.csReturnItemUnitcost);
          element.csReturntotalVatAmount = Number(element.csReturnItemQuantity) * Number(element.csReturnItemVAT);
          element.csReturntotalFinalAmount = element.csReturntotalVatAmount + element.csReturntotalAmount;
          element.purchaseTotalAmount = purchaseTotalAmount;
          element.purchaseTotalVAT = purchaseTotalVAT;
          element.purchaseTotal = (Number(purchaseTotalAmount) + Number(purchaseTotalVAT)).toFixed(2);
          this.costsheetReuturnTotalAmount += element.csReturntotalAmount;
          this.costsheetReturnTotalVat += element.csReturntotalVatAmount;
          element.itemasterName = this.capitalize(element.costsheetItemsId.itemMaster.itemasterName);
          element.itemasterNumber = this.capitalize(element.costsheetItemsId.itemMaster.itemasterNumber);
        });
        this.costsheetReuturnTotalAmount = parseFloat(this.costsheetReuturnTotalAmount).toFixed(2);
        this.costsheetReturnTotalVat = parseFloat(this.costsheetReturnTotalVat).toFixed(2);
        this.costsheetNetAmount = Number(this.costsheetReuturnTotalAmount) + Number(this.costsheetReturnTotalVat);
        this.costsheetNetAmount = parseFloat((this.costsheetNetAmount)).toFixed(2);
        this.costsheetDetailsFlag = true;
      }
    });
  }

  viewItemDetail(item: any) {
    this.selectedItemHistory = [];
    this.selectedItemTotalVat = 0.00;
    this.selectedItemTotalAmount = 0.00;
    this.selectedItemTotalNetAmount = 0.00;
    let data = {
      'iteminventoryId': item.costsheetItemsId.iteminventoryId,
      'costsheetId': this.costsheetId
    }
    this.service.getCostSheetItemReturnHistory(data).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.selectedItemHistory = rData.data.map((itemHistory: any) => {
          this.selectedItemTotalVat = (parseFloat(this.selectedItemTotalVat) + parseFloat(itemHistory.csReturnItemVAT) * parseFloat(itemHistory.csReturnItemQuantity)).toFixed(2)
          this.selectedItemTotalAmount = (parseFloat(this.selectedItemTotalAmount) + parseFloat(itemHistory.csReturnItemUnitcost) * parseFloat(itemHistory.csReturnItemQuantity)).toFixed(2)
          return {
            ...itemHistory,
            costsheetReturnId: itemHistory.csReturnItemItems.costsheetReturnId,
            costsheetReturnNumber: (itemHistory.csReturnItemItems.costsheetReturnNumber),
            itemasterNumber: (itemHistory.costsheetItemsId.itemMaster.itemasterNumber),
            itemasterName: (itemHistory.costsheetItemsId.itemMaster.itemasterName),
            brandName: (itemHistory.costsheetItemsId.itemMaster.itemasterBrandId.brandName),
            attributevalueContent: (itemHistory.costsheetItemsId.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueContent),
            csReturnPurchaseQuantity: parseFloat(itemHistory.csReturnPurchaseQuantity).toFixed(2),
            csReturnPurchaseUnitcost: ((itemHistory.csReturnPurchaseUnitcost) * (itemHistory.csReturnPurchaseQuantity)).toFixed(2),
            csReturnPurchaseVAT: parseFloat(itemHistory.csReturnPurchaseVAT).toFixed(2),
            csReturnItemQuantity: parseFloat(itemHistory.csReturnItemQuantity).toFixed(2),
            csReturnItemUnitcost: (parseFloat(itemHistory.csReturnItemUnitcost) * parseFloat(itemHistory.csReturnItemQuantity)).toFixed(2),
            csReturnItemVAT: (parseFloat(itemHistory.csReturnItemVAT) * parseFloat(itemHistory.csReturnItemQuantity)).toFixed(2)
          };
        });
        this.selectedItemTotalNetAmount = (parseFloat(this.selectedItemTotalVat) + parseFloat(this.selectedItemTotalAmount)).toFixed(2)
        this.ItemHistoryModal.open()
      }
    });
  }
}
