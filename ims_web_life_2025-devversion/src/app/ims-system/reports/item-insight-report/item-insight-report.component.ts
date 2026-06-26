import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { th } from 'date-fns/locale';

interface PurchaseDetail {
  costsheet_id: string;
  costsheet_supplier: string;
  purchase_date: string;
  purchase_price: string;
  purchase_quantity: string;
  supplierDisplayName?: string; // Added to support supplierDisplayName
}

interface CompanyGroup {
  company_id: number;
  company_name: string;
  purchases: PurchaseDetail[];
  unit_cost: number;
}

interface GroupedItem {
  im_id: number;
  im_number: string;
  im_name: string;
  brand_name: string;
  unit_name: string;
  attributes: string;
  im_co_id: CompanyGroup[];
}

@Component({
  selector: 'app-item-insight-report',
  templateUrl: './item-insight-report.component.html',
  styleUrls: ['./item-insight-report.component.css']
})
export class ItemInsightReportComponent implements OnInit {
  partNumbers: string = '';
  groupedItems: GroupedItem[] = [];
  companyList: any[] = [];
  supplierList: any[] = [];
  loadFlag: boolean = false;
  isExporting: boolean = false;
  activeTab: 'PART' | 'FILTER' = 'PART';
  brandList: any[] = [];
  typeList: any[] = [];
  selectedCompanyId:any;
  selectedBrand:any;
  selectedType:any;
  constructor(private service: PostAuthService, public appService: AppService) { }

  ngOnInit(): void {
    this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
    this.service.getCompanyList().subscribe({
      next: (rData: any) => {
        if (rData.status === 'Success') {
          this.companyList = rData.data;
        }
      },
      error: (err) => {
        this.appService.createToast('Failed to load company list', 'error');
      }
    });

    this.service.getAllSupplierForReport().subscribe({
      next: (rData: any) => {
        if (rData.status === 'Success') {
          this.supplierList = rData.data;
        }
      },
      error: (err) => {
        this.appService.createToast('Failed to load supplier list', 'error');
      }
    });
    this.getAllBrandList();
    console.log("-----------companyId----------",)
  }

      getAllBrandList() {
        this.service.brand_listBycompanyId({"companyId":this.selectedCompanyId}).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.brandList = rData.data;
            }
        });
    this.service.get_attribute_details({ "attributeId": 1 }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
                this.typeList = rData.data?.attributeValueItems;
                      this.typeList = rData.data?.attributeValueItems.map((element: any) => {
                          return {
                              itemTypeName: element.attributevalueContent,
                          };
                      });
          }
        });
    }


  onPaste(event: ClipboardEvent) {
    const clipboardData = event.clipboardData;
    if (clipboardData) {
      event.preventDefault();
      const clipboardText = clipboardData.getData('text') || '';
      const lines = clipboardText.split('\n').filter(line => line.trim() !== '');
      const numbers = lines.map(line => line.trim());
      this.partNumbers = numbers.join(', ');
    }
  }

  getItemDetails() {
    console.log('Part numbers:', this.partNumbers);
    if (!this.partNumbers.trim()) {
      this.appService.createToast('Please enter part numbers', 'error');
      return;
    }

    this.groupedItems = [];
    this.loadFlag = true;
    this.service.getPartNumberInsights({ partNumbers: this.partNumbers }).subscribe({
      next: (rData) => {
        if (rData.status === 'Success' && rData.data) {
          const rawData = rData.data;
          const grouped: GroupedItem[] = [];

          rawData.forEach((item: any) => {
            const existingGroup = grouped.find(
              g =>
                g.im_number === item.im_number &&
                g.brand_name === item.brand_name &&
                g.unit_name === item.unit_name &&
                g.attributes === item.attributes
            );

            if (existingGroup) {
              const companyExists = existingGroup.im_co_id.find(c => c.company_id === item.im_co_id);
              if (companyExists) {
                const updatedPurchases = item.purchaseDetails.map((purchase: any) => {
                  const supplier = this.supplierList.find((s: any) => s.supplierId === purchase.costsheet_supplier);
                  return {
                    ...purchase,
                    supplierDisplayName: supplier ? supplier.supplierDisplayName : 'Unknown Supplier'
                  };
                });
                companyExists.purchases.push(...updatedPurchases);
              } else {
                const company = this.companyList.find((c: any) => c.companyId === item.im_co_id);
                const updatedPurchases = item.purchaseDetails.map((purchase: any) => {
                  const supplier = this.supplierList.find((s: any) => s.supplierId === purchase.costsheet_supplier);
                  return {
                    ...purchase,
                    supplierDisplayName: supplier ? supplier.supplierDisplayName : 'Unknown Supplier'
                  };
                });
                existingGroup.im_co_id.push({
                  company_id: item.im_co_id,
                  company_name: company ? company.companyName || 'Nil' : 'Nil',
                  purchases: updatedPurchases,
                  unit_cost: item.unit_cost || 0
                });
              }
            } else {
              const company = this.companyList.find((c: any) => c.companyId === item.im_co_id);
              const updatedPurchases = item.purchaseDetails.map((purchase: any) => {
                const supplier = this.supplierList.find((s: any) => s.supplierId === purchase.costsheet_supplier);
                return {
                  ...purchase,
                  supplierDisplayName: supplier ? supplier.supplierDisplayName : 'Unknown Supplier'
                };
              });
              grouped.push({
                im_id: item.im_id,
                im_number: item.im_number,
                im_name: item.im_name,
                brand_name: item.brand_name,
                unit_name: item.unit_name,
                attributes: item.attributes,
                im_co_id: [
                  {
                    company_id: item.im_co_id,
                    company_name: company ? company.companyName || 'Nil' : 'Nil',
                    purchases: updatedPurchases,
                    unit_cost: item.unit_cost || 0
                  }
                ]
              });
            }
          });

          grouped.forEach(g => {
            g.im_co_id.forEach(c => {
              c.purchases.sort((a, b) => new Date(b.purchase_date).getTime() - new Date(a.purchase_date).getTime());
            });
          });

          this.groupedItems = grouped;
          this.loadFlag = false;
        } else {
          this.loadFlag = false;
          this.appService.createToast('No data found or invalid response', 'error');
        }
      },
      error: (err) => {
        this.loadFlag = false;
        this.appService.createToast('Failed to fetch item details', 'error');
      }
    });
  }

  getTotalPurchaseCount(item: GroupedItem): number {
    return item.im_co_id.reduce((total: number, company: CompanyGroup) => total + company.purchases.length, 0);
  }

  async exportToExcel() {
    this.isExporting = true;
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Purchase History');

    // 👉 1. Set Column Headers
    worksheet.mergeCells('A1', 'G1');
    const mainHeader = worksheet.getCell('A1');
    mainHeader.value = 'Purchase History Report';
    mainHeader.font = { bold: true, size: 16 };
    mainHeader.alignment = { vertical: 'middle', horizontal: 'center' };

    // 👉 2. Add Table Headers (Row 2 and 3)
    worksheet.addRow([
      'Part Number', 'Part Name', 'Brand', 'Type', 'Unit', 'Company', 'Avg Cost',
      'Supplier', 'Date', 'Qty', 'Price'
    ]);

    const headerRow = worksheet.getRow(2);
    headerRow.font = { bold: true, size: 12 };
    headerRow.alignment = { horizontal: 'center', vertical: 'middle' };
    headerRow.height = 20;

    // 👉 3. Add Data Rows
    this.groupedItems.forEach(item => {
      item.im_co_id.forEach((company: any) => {
        company.purchases.forEach((purchase: any) => {
          worksheet.addRow([
            item.im_number,
            item.im_name,
            item.brand_name,
            item.attributes,
            item.unit_name,
            company.company_name,
            company.unit_cost,
            purchase.supplierDisplayName,
            purchase.purchase_date,
            purchase.purchase_quantity,
            purchase.purchase_price
          ]);
        });
      });
    });

    // 👉 4. Format Columns
    worksheet.columns = [
      { key: 'part_number', width: 15 },
      { key: 'part_name', width: 25 },
      { key: 'brand', width: 15 },
      { key: 'type', width: 15 },
      { key: 'unit', width: 10 },
      { key: 'company', width: 20 },
      { key: 'avg_cost', width: 15 },
      { key: 'supplier', width: 20 },
      { key: 'date', width: 15 },
      { key: 'qty', width: 10 },
      { key: 'price', width: 15 },
    ];

    // 👉 5. Add Borders and Alignment to All Rows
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

    // 👉 6. Format Date & Number Columns
    worksheet.getColumn(9).numFmt = 'dd-mm-yyyy';  // date column
    worksheet.getColumn(7).numFmt = '#,##0.00';    // avg cost
    worksheet.getColumn(10).numFmt = '#,##0.00';   // qty
    worksheet.getColumn(11).numFmt = '#,##0.00';   // price

    // 👉 7. Export File
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `purchase_history_${new Date().toISOString().slice(0, 10)}.xlsx`);
    this.isExporting = false;
  }

  getItemsByBrandAndType(){

    console.log("---------selectedBrand--------",this.selectedBrand);
    console.log("---------itemTypeName--------",this.selectedType);

        this.groupedItems = [];
    this.loadFlag = true;
    this.service.getPartNumberInsightsBybrandandType({ brandName: this.selectedBrand,typeName: this.selectedType }).subscribe({
      next: (rData) => {
        if (rData.status === 'Success' && rData.data) {
          const rawData = rData.data;
          const grouped: GroupedItem[] = [];

          rawData.forEach((item: any) => {
            const existingGroup = grouped.find(
              g =>
                g.im_number === item.im_number &&
                g.brand_name === item.brand_name &&
                g.unit_name === item.unit_name &&
                g.attributes === item.attributes
            );

            if (existingGroup) {
              const companyExists = existingGroup.im_co_id.find(c => c.company_id === item.im_co_id);
              if (companyExists) {
                const updatedPurchases = item.purchaseDetails.map((purchase: any) => {
                  const supplier = this.supplierList.find((s: any) => s.supplierId === purchase.costsheet_supplier);
                  return {
                    ...purchase,
                    supplierDisplayName: supplier ? supplier.supplierDisplayName : 'Unknown Supplier'
                  };
                });
                companyExists.purchases.push(...updatedPurchases);
              } else {
                const company = this.companyList.find((c: any) => c.companyId === item.im_co_id);
                const updatedPurchases = item.purchaseDetails.map((purchase: any) => {
                  const supplier = this.supplierList.find((s: any) => s.supplierId === purchase.costsheet_supplier);
                  return {
                    ...purchase,
                    supplierDisplayName: supplier ? supplier.supplierDisplayName : 'Unknown Supplier'
                  };
                });
                existingGroup.im_co_id.push({
                  company_id: item.im_co_id,
                  company_name: company ? company.companyName || 'Nil' : 'Nil',
                  purchases: updatedPurchases,
                  unit_cost: item.unit_cost || 0
                });
              }
            } else {
              const company = this.companyList.find((c: any) => c.companyId === item.im_co_id);
              const updatedPurchases = item.purchaseDetails.map((purchase: any) => {
                const supplier = this.supplierList.find((s: any) => s.supplierId === purchase.costsheet_supplier);
                return {
                  ...purchase,
                  supplierDisplayName: supplier ? supplier.supplierDisplayName : 'Unknown Supplier'
                };
              });
              grouped.push({
                im_id: item.im_id,
                im_number: item.im_number,
                im_name: item.im_name,
                brand_name: item.brand_name,
                unit_name: item.unit_name,
                attributes: item.attributes,
                im_co_id: [
                  {
                    company_id: item.im_co_id,
                    company_name: company ? company.companyName || 'Nil' : 'Nil',
                    purchases: updatedPurchases,
                    unit_cost: item.unit_cost || 0
                  }
                ]
              });
            }
          });

          grouped.forEach(g => {
            g.im_co_id.forEach(c => {
              c.purchases.sort((a, b) => new Date(b.purchase_date).getTime() - new Date(a.purchase_date).getTime());
            });
          });

          this.groupedItems = grouped;
          this.loadFlag = false;
        } else {
          this.loadFlag = false;
          this.appService.createToast('No data found or invalid response', 'error');
        }
      },
      error: (err) => {
        this.loadFlag = false;
        this.appService.createToast('Failed to fetch item details', 'error');
      }
    });
  }
}