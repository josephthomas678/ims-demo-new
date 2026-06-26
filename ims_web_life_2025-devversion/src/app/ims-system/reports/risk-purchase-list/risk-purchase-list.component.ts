import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { FlatpickrOptions } from 'ng2-flatpickr';
@Component({
  selector: 'app-risk-purchase-list',
  templateUrl: './risk-purchase-list.component.html',
  styleUrls: ['./risk-purchase-list.component.css']
})
export class RiskPurchaseListComponent {
itemsLoad: boolean = true;
riskItemList: any[] = [];
  filteredriskItemParams = {
    'companyId': '',
    'page': 1,
    'size': 20,
    'startDate':'',
    'endDate':'',
    'partNumber':''
  }
selectedCompanyId: string = '0';
userRoleLevel: number = 1;
totalRows: number = 0;
defaultDate: any = ''
cols: any[] = [
  {
    field: 'itemasterNumber',   // ✅ use flattened property
    title: 'Item Number / Item Code',
    template: 'itemWithClass'
  },
  { field: 'class', title: 'Class' },
  { field: 'costsheetInvoiceNumber', title: 'Invoice Number' },
  { field: 'orderType', title: 'Order Type' },
  { field: 'salesManName', title: 'Sales Man Name' },
  { field: 'risktrackPurchasedDate', title: 'Purchase Date' },
  { field: 'risktrackPurchasedQuantity', title: 'Purchased Qty' },
  { field: 'risktrackSoldQuantity', title: 'Qty Sold' },
  { field: 'risktrackStockQuantity', title: 'Stock Left' },
  {
    field: 'risktrackStatus',
    title: 'Status',
    template: 'risktrackStatus'
  }
];
riskCalendarform!: FormGroup;
  riskCalendar: FlatpickrOptions;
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
    this.riskCalendarform = this.fb.group({
      date3: [`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`],
    });
  
    this.riskCalendar = {
      defaultDate: this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
          const userRoleData = localStorage.getItem('userRole') || '';
    const userRole = userRoleData ? JSON.parse(atob(atob(userRoleData))) : {};
    this.userRoleLevel = userRole.roleLevelFlag || null;
      if (this.userRoleLevel === 5) {
        this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
        this.filteredriskItemParams.companyId = this.selectedCompanyId;
        this.DateFilter(this.defaultDate, true);
        this.getRiskItemsList();
      } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {

        this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
        this.filteredriskItemParams.companyId = this.selectedCompanyId.toString();
        this.DateFilter(this.defaultDate, true);
        this.getRiskItemsList();
      } else {
        
      }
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
      this.filteredriskItemParams['startDate'] = startDate;
      this.filteredriskItemParams['endDate'] = endDate;
    } else if (startDate) {
      this.filteredriskItemParams['startDate'] = startDate;
      this.filteredriskItemParams['endDate'] = startDate;
    }
    if (type) this.getRiskItemsList();
  }
    getRiskItemsList(){
 this.itemsLoad = true
    this.service.getAllFilteredRiskItemList(this.filteredriskItemParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.totalRows = rData.data.totalElements;
        this.riskItemList = rData.data.content;
        this.totalRows = rData.data.totalElements;

// IMPORTANT: convert 0-based to 1-based
this.filteredriskItemParams.page = rData.data.number + 1;
        this.riskItemList = rData.data.content.map((item: any) => {
          return {
            ...item,
            isPrint: false,
            itemasterNumber:item?.risktrackItemId?.itemMaster?.itemasterNumber,
            class:item?.risktrackItemClass,
            costsheetInvoiceNumber:item?.risktrackCostsheet?.costsheetInvoiceNumber,
            risktrackPurchasedDate:this.formatDate(item?.risktrackPurchasedDate),
            orderType:item?.risktrackCostsheet?.orderType,
            salesManName:item?.risktrackCostsheet?.salesManName
          };
        });
      }
      this.itemsLoad = false
    });

    }

  changeServer(data: any) {
  this.filteredriskItemParams.page = data.page;
  this.filteredriskItemParams.size = data.pageSize;


    this.getRiskItemsList();
  }

  statusMap = {
  0: { label: 'Pending', class: 'badge-outline-warning' },
  1: { label: 'Completed', class: 'badge-outline-success' }
};

firstIcon = `<svg ...>...</svg>`;
lastIcon  = `<svg ...>...</svg>`;
prevIcon  = `<svg ...>...</svg>`;
nextIcon  = `<svg ...>...</svg>`;

getClassInfo(cls: string) {

  if (!cls) {
    return {
      icon: '⚪',
      label: 'Unclassified',
      colorClass: 'badge-gray'
    };
  }

  const classConfig: any = {
    DEAD: {
      icon: '🔴',
      label: 'High Risk Stock',
      colorClass: 'badge-red'
    },
    NEW: {
      icon: '🟣',
      label: 'New Stock',
      colorClass: 'badge-blue'
    }
  };

  if (classConfig[cls]) return classConfig[cls];

  if (['AF','BF','CF'].includes(cls))
    return { icon: '🟢', label: 'Fast Moving', colorClass: 'badge-green' };

  if (['AN','BN','CN'].includes(cls))
    return { icon: '🔵', label: 'Normal Moving', colorClass: 'badge-yellow' };

  if (['AS','BS','CS'].includes(cls))
    return { icon: '🟡', label: 'Slow Moving', colorClass: 'badge-orange' };

  return {
    icon: '⚪',
    label: 'Unclassified',
    colorClass: 'badge-gray'
  };

}
resetFilters() {
  this.filteredriskItemParams.partNumber = '';
  this.riskCalendarform.reset();
  this.filteredriskItemParams.page = 1;
  this.getRiskItemsList();
}
}
