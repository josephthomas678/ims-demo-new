import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import * as ExcelJS from 'exceljs';
import * as saveAs from 'file-saver';
import { colDef } from '@bhplugin/ng-datatable';

interface CombinationCount {
  combination: string;
  count: number;
  percentage: number;
  totalCost: number;
}

@Component({
  selector: 'app-sales-reorder-report-view',
  templateUrl: './sales-reorder-report-view.component.html',
  styleUrls: ['./sales-reorder-report-view.component.css']
})
export class SalesReorderReportViewComponent implements OnInit {

  salesReorderId!: string;
  reordereDetails: any;
  temp_reordereDetails: any;
  isLoading = false;
  combinationCounts: CombinationCount[] = [];
  isExporting: boolean = false;
  sortField: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  userRoleLevel: number = 1;
  isSorting=false;
  private readonly COMBINATIONS = ['AF', 'AN', 'AS', 'BF', 'BN', 'BS', 'CF', 'CN', 'CS'];
  // search = '';
  //  cols = [
  //       { field: 'salesReorderItemaster.itemasterNumber', title: 'Item Number', isUnique: true, hide: false },
  //       { field: 'salesReorderItemaster.itemasterName', title: 'Item Name', hide: false },
  //       { field: 'salesReorderItemaster.itemasterBrandId.brandName', title: 'Brand', hide: false },
  //       { field: 'salesReorderItemaster.itemAttribute[0].itemattributeValueId.attributevalueContent', title: 'Type', hide: false },
  //       { field: 'salesReorderItemaster.itemasterUnitId.unitName', title: 'Unit', hide: false },
  //       { field: 'salesReorderItemAveragecost', title: 'Avg.Price', hide: false },
  //       { field: 'salesReorderItemQuantitySold', title: 'Qty Sold', hide: false },
  //       { field: 'salesReorderItemPriceClass', title: 'Class',  hide: false },
  //       { field: 'salesReorderItemFrequencyClass', title: 'Frequency',hide: false },
  //       { field: 'dob', title: 'CV',hide: true },
  //       { field: 'salesReorderItemStockQuantity', title: 'Cur.Stock', type: 'number', hide: false },
  //       { field: 'salesReorderItemSaleperMonth', title: 'Sale/Month', type: 'number', hide: true },
  //       { field: 'salesReorderSafetyQuantity', title: 'Safety Stock', type: 'number', hide: true },
  //       { field: 'salesReorderItemreorderQuantity', title: 'Reorder Qty', type: 'number', hide: false },
  //       { field: 'salesReorderItemQtypurchse', title: 'Purchase Qty', type: 'number', hide: false },
  //   ];

  constructor(
    private route: ActivatedRoute,
    private service: PostAuthService,
    private fb: FormBuilder,
    private router: Router,
    private appService: AppService
  ) {
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;

   }

  ngOnInit(): void {
    this.initializeReorderDetails();
  }

  private initializeReorderDetails(): void {
    this.route.queryParams.subscribe((params) => {
      const encryptedId = params['salesReorderId'];
      if (encryptedId) {
        const decryptedId = this.decryptId(encryptedId);
        if (decryptedId) {
          this.salesReorderId = decryptedId;
          this.getReorderDetailsById();
        }
      }
    });
  }

  private decryptId(encrypted: string): string {
    try {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(encrypted), environment.secret_key);
      return bytes.toString(CryptoJS.enc.Utf8);
    } catch (error) {
      console.error('Error decrypting ID:', error);
      return '';
    }
  }

  private getReorderDetailsById(): void {
    this.isLoading = true;
    this.service.getsalesreorderReportbyId({ reorderId: this.salesReorderId }).subscribe({
      next: (rData: any) => {
        if (rData.status === 'Success') {
          this.temp_reordereDetails = this.reordereDetails = rData.data;
          this.reordereDetails.reorderItems = this.sortReorderItems(this.reordereDetails.reorderItems);
          this.combinationCounts = this.calculateCombinationCounts(this.reordereDetails.reorderItems);
        }
      },
      error: (err) => console.error('Error fetching reorder details:', err),
      complete: () => (this.isLoading = false)
    });
  }

  private sortReorderItems(items: any[]): any[] {
    if (!Array.isArray(items)) return [];
    return [...items].sort((a, b) => {
      const priceCompare = a.salesReorderItemPriceClass.localeCompare(b.salesReorderItemPriceClass);
      if (priceCompare !== 0) return priceCompare;
      return a.salesReorderItemQtyClass.localeCompare(b.salesReorderItemQtyClass);
    });
  }

sortTable(field: string): void {
  this.isSorting=true;
  
  if (!this.reordereDetails?.reorderItems) {
    return;
  }
  console.log("-------field---------",field);
  setTimeout(() => {
  // Toggle sort direction
  if (this.sortField === field) {
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
  } else {
    this.sortField = field;
    this.sortDirection = 'asc';
  }

  this.reordereDetails.reorderItems.sort((a: any, b: any) => {
    const valA = this.getSortValue(a, field);
    const valB = this.getSortValue(b, field);

    if (valA == null && valB == null) return 0;
    if (valA == null) return this.sortDirection === 'asc' ? -1 : 1;
    if (valB == null) return this.sortDirection === 'asc' ? 1 : -1;

    return this.sortDirection === 'asc'
      ? valA - valB
      : valB - valA;
  });
      this.isSorting = false;

  }, 0);
}
getSortValue(item: any, field: string): number {
  switch (field) {

    case 'salesReorderItemAveragecost':
      return item.salesReorderItemAveragecost ?? 0;

    case 'salesReorderItemQuantitySold':
      return item.salesReorderItemQuantitySold ?? 0;

    case 'salesReorderItemStockQuantity':
      return item.salesReorderItemStockQuantity ?? 0;

    case 'salesReorderItemSaleperMonth':
      return item.salesReorderItemSaleperMonth ?? 0;

    case 'salesReorderSafetyQuantity':
      return item.salesReorderSafetyQuantity ?? 0;

    case 'salesReorderItemreorderQuantity':
      return item.salesReorderItemreorderQuantity ?? 0;

    case 'salesReorderItemQtypurchse':
      return item.salesReorderItemQtypurchse ?? 0;

    case 'salesReorderItemSaleProbability':
      // Sorting by actual probability (not % text)
      return (item.salesReorderItemSaleProbability ?? 0) * 100;

    case 'MSC':
      // MSC = SaleProbability * 12 (as per your UI)
      return (item.salesReorderItemSaleProbability ?? 0) * 12;

    case 'salesReorderItemSaleDeviation':
      return item.salesReorderItemSaleDeviation ?? 0;

    default:
      return 0;
  }
}


  private calculateCombinationCounts(items: any[]): CombinationCount[] {
    if (!Array.isArray(items) || items.length === 0) {
      return this.COMBINATIONS.map(combo => ({ combination: combo, count: 0, percentage: 0, totalCost: 0 }));
    }

    const counts: Record<string, number> = Object.fromEntries(this.COMBINATIONS.map(c => [c, 0]));
    const totalCosts: Record<string, number> = Object.fromEntries(this.COMBINATIONS.map(c => [c, 0]));

    for (const item of items) {
      const { salesReorderItemPriceClass, salesReorderItemQtyClass, salesReorderItemaster, salesReorderItemQuantitySold } = item;
      const combination = `${salesReorderItemPriceClass}${salesReorderItemQtyClass}`;

      if (counts[combination] !== undefined) {
        counts[combination]++;
        const avgPrice = salesReorderItemaster?.itemasterAverageprice || 0;
        totalCosts[combination] += avgPrice * (salesReorderItemQuantitySold || 0);
      }
    }

    const totalItems = items.length;

    return this.COMBINATIONS.map(combo => ({
      combination: combo,
      count: counts[combo],
      percentage: totalItems > 0 ? (counts[combo] / totalItems) * 100 : 0,
      totalCost: totalCosts[combo]
    }));
  }

  goBack(): void {
    this.router.navigate(['/access-module/sales/sales-order-invoice-list']);
  }

  async exportToExcel() {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Item ABCFNSXYZ Analysis');
    // 👉 1. Set Column Headers
    worksheet.mergeCells('A1:Q1');
    const mainHeader = worksheet.getCell('A1');
    mainHeader.value = this.reordereDetails?.salesReorderCompany?.companyName + ' - Item ABC FNS XYZ Class Analysis';
    mainHeader.font = { bold: true, size: 16 };
    mainHeader.alignment = { vertical: 'middle', horizontal: 'center' };

    // 👉 2. Add Table Headers (Row 2 and 3)
    worksheet.addRow([
      'S. No', 'Part Number', 'Part Name', 'Brand', 'Type', 'Unit', 'Avg. Price', 'Qty Sold', 'Class', 'Frequency', 'Cur. Stock', 'Sale/Month', 'Safety Stock', 'Reorder Qty', 'Purchase Qty', 'Sale Probability', 'Sale Variation'
    ]);

    const headerRow = worksheet.getRow(2);
    headerRow.font = { bold: true, size: 12 };
    headerRow.alignment = { horizontal: 'center', vertical: 'middle' };
    headerRow.height = 20;
    let i = 1;
    // 👉 3. Add Data Rows
    this.reordereDetails?.reorderItems.forEach((item: any) => {
      worksheet.addRow([
        i,
        item.salesReorderItemaster?.itemasterNumber,
        item.salesReorderItemaster?.itemasterName,
        item.salesReorderItemaster?.itemasterBrandId?.brandName,
        item.salesReorderItemaster?.itemAttribute[0]?.itemattributeValueId?.attributevalueContent,
        item.salesReorderItemaster?.itemasterUnitId?.unitName,
        item.salesReorderItemAveragecost,
        item.salesReorderItemQuantitySold,
        item.salesReorderItemPriceClass + item.salesReorderItemQtyClass,
        item.salesReorderItemFrequencyClass,
        item.salesReorderItemStockQuantity,
        item.salesReorderItemSaleperMonth,
        item.salesReorderSafetyQuantity,
        item.salesReorderItemreorderQuantity,
        item.salesReorderItemQtypurchse,
        item.salesReorderItemSaleProbability * 100,
        item.salesReorderItemSaleDeviation
      ]);
      i++;
    });
    worksheet.eachRow((row, rowNumber) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      });
    });
    worksheet.getColumn(7).numFmt = '#,##0.00';    // avg cost
    worksheet.getColumn(8).numFmt = '#,##0.00';   // qty
    worksheet.getColumn(11).numFmt = '#,##0.00';   // price
    worksheet.getColumn(12).numFmt = '#,##0.00';
    worksheet.getColumn(13).numFmt = '#,##0.00';
    worksheet.getColumn(14).numFmt = '#,##0.00';
    worksheet.getColumn(15).numFmt = '#,##0.00';
    worksheet.getColumn(7).alignment = { vertical: 'bottom', horizontal: 'right' };
    worksheet.getColumn(8).alignment = { vertical: 'bottom', horizontal: 'right' };
    worksheet.getColumn(11).alignment = { vertical: 'bottom', horizontal: 'right' };
    worksheet.getColumn(12).alignment = { vertical: 'bottom', horizontal: 'right' };
    worksheet.getColumn(13).alignment = { vertical: 'bottom', horizontal: 'right' };
    worksheet.getColumn(14).alignment = { vertical: 'bottom', horizontal: 'right' };
    worksheet.getColumn(15).alignment = { vertical: 'bottom', horizontal: 'right' };
    worksheet.getColumn(16).alignment = { vertical: 'bottom', horizontal: 'right' };
    worksheet.getColumn(17).alignment = { vertical: 'bottom', horizontal: 'right' };
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `ABCFNSXYZ_Analysis_${new Date().toISOString().slice(0, 10)}.xlsx`);
    this.isExporting = false;

  }
}
