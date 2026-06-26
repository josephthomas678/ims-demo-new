import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-bulk-stock-adjustment',
  templateUrl: './bulk-stock-adjustment.component.html',
  styleUrls: ['./bulk-stock-adjustment.component.css']
})
export class BulkStockAdjustmentComponent {

  isLoading: boolean = true;
  bulkstockadjustParams!: FormGroup;
  branchList: any[] = [];
  compList: any[] = [];
  selectedCompanyId: string = '0';
  isSubmitForm = false;
  is_btn_active = false;
  resetExcelUpload:any;
  importExcel:any;
  selectedExcelFile: File | null = null;
  excelFileError = false;
excelData: any[] = [];
    constructor(
        private fb: FormBuilder,
        public appService: AppService,
        public itemasterService: ItemMasterService,
        private router: Router,
        private authService: PostAuthService,
    ) {
        this.bulkstockadjustParams = this.fb.group({
            stockAdjustId: [''],
            stockAdjustitemmaster: [Object],
            stockAdjustItem: [null],
            partNumber: [''],
            stockAdjustQuantity: [''],
            stockAdjustCreatedBy: [''],
            stockAdjustCreatedOn: [''],
            stockAdjustUpdatedBy: [''],
            stockAdjustUpdatedOn: [''],
            stockAdjustdeleteFlag: [false],
            companyId: [''],
            branchId: [''],
            stockAdjustbrand: [''],
            attributeList: [[]],
            stockAdjustValueId: [''],
            stockAdjustunitId: [''],
            instockQty: [0],
            stockReserveQty: [0],
            updateType:[0]
        });
        this.isLoading = false;
    }

    onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
    }
  }
    ngOnInit(): void {
        this.getAllCompanyList();
    }
      getAllCompanyList() {
        this.authService.getCompanyList().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.compList = rData.data;
                this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
                this.onCompanyChange(this.selectedCompanyId);
            }
        });
    }
    onCompanyChange($event: any) {
        const selectedCompany = this.compList.find((comp) => comp.companyId == $event);
        console.log(selectedCompany);
        this.bulkstockadjustParams.patchValue({ companyId: $event });
        this.authService.getBranchListByCompany({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.branchList = rData.data;
            } else {
                this.isLoading = false;
                this.appService.createToast('Branch Details Not Found', 'error');
            }
        });
    }

        onDiscard(event: any) {
            if (this.bulkstockadjustParams.dirty) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Discard this Item Master Create?',
                    text: 'The changes may not be saved and redirect to item master list. Do you want to proceed?',
                    showCancelButton: true,
                    confirmButtonText: 'DISCARD',
                    cancelButtonText: 'CANCEL',
                    reverseButtons: true,
                    padding: '2em',
                    customClass: {
                        popup: 'sweet-alert-popup',
                    },
                }).then((result: any) => {
                    if (result.value) {
                        this.router.navigate(['/access-module/settings/general-settings']);
                    }
                });
            } else {
                this.router.navigate(['/access-module/settings/general-settings']);
            }
        }
  updatebulkItemstock(){
    this.isLoading = true;
      if (!this.selectedExcelFile) {
    this.excelFileError = true;
    return;
  }

  const formData = new FormData();
  formData.append('branchId', this.bulkstockadjustParams.value.branchId);
  formData.append('updateType', this.bulkstockadjustParams.value.updateType); // 0 = Excess, 1 = Shortage
  formData.append('file', this.selectedExcelFile);

    this.itemasterService.updatebulkstockData(formData).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.isLoading = false;
                if(rData.data.items.length==0){
                this.appService.createToast('Stock Updated Successfully', 'success');
                this.router.navigate(['/access-module/settings/general-settings']);
                }else{
const items = rData.data.items;

const rowsHtml = items.map(
  (
    item: {
      partNumber: string;
      partName: string;
      brandName: string;
      itemType: string;
      unitName: string;
      totalStock: string;
      adjustQty: string;
      reason: string;
    },
    index: number
  ) => `
  <tr style="border-bottom:1px solid #dee2e6;">
    <td style="padding:8px;">${index + 1}</td>
    <td style="padding:8px; color:#0d6efd; font-weight:600;">
      ${item.partNumber}
    </td>
    <td style="padding:8px;">${item.partName || '-'}</td>
    <td style="padding:8px;">${item.brandName || '-'}</td>
    <td style="padding:8px;">${item.itemType || '-'}</td>
    <td style="padding:8px;">${item.unitName || '-'}</td>
    <td style="padding:8px;">${item.totalStock || '-'}</td>
    <td style="padding:8px;">${item.adjustQty || '-'}</td>
    <td style="padding:8px; color:#dc3545; font-weight:500;">
      ${item.reason || 'Not Updated'}
    </td>
  </tr>
`
).join('');

Swal.fire({
  title: 'Upload Completed with Warnings',
  icon: 'warning',
  width: '1000px',
  html: `
    <div style="text-align:left; font-size:14px; color:#2c3e50;width:100%">
      
      <p style="margin-bottom:8px;">
        <b>${items.length}</b> item(s) from the uploaded Excel could not be updated.
      </p>

      <div style="
        max-height:320px;
        overflow-y:auto;
        border:1px solid #dee2e6;
        border-radius:8px;
      ">
        <table style="width:100%; border-collapse:collapse; font-size:13px;">
          <thead style="
            background:#f1f3f5;
            position:sticky;
            top:0;
            z-index:1;
          ">
            <tr>
              <th style="padding:10px; text-align:left;">#</th>
              <th style="padding:10px; text-align:left;">Part Number</th>
              <th style="padding:10px; text-align:left;">Part Name</th>
              <th style="padding:10px; text-align:left;">Brand</th>
              <th style="padding:10px; text-align:left;">Type</th>
              <th style="padding:10px; text-align:left;">Unit</th>
              <th style="padding:10px; text-align:left;">Total Stock</th>
              <th style="padding:10px; text-align:left;">Adjusted Qty</th>
              <th style="padding:10px; text-align:left;">Reason</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>

      <p style="margin-top:12px; font-size:13px; color:#6c757d;">
        Fix the above rows in Excel and re-upload if required.
      </p>
    </div>
  `,
  showCancelButton: true,
  confirmButtonText: 'Download Excel',
  cancelButtonText: 'Close',
  confirmButtonColor: '#0d6efd',
  cancelButtonColor: '#6c757d',
  customClass: {
    popup: 'swal-xl'
  }
}).then(result => {
  if (result.isConfirmed) {
    this.exportFailedItemsToExcel(items);
  }
});


                }
            } else {
                this.isLoading = false;
                this.appService.createToast('Stock Update Failed', 'error');
            }
        });

  }

   exportFailedItemsToExcel(items: any[]) {
  const worksheetData = items.map((item, index) => ({
    'Sl No': index + 1,
    'Part Number': item.partNumber,
    'Part Name': item.partName,
    'Brand': item.brandName,
    'Item Type': item.itemType,
    'Unit': item.unitName,
    'Total Stock': item.totalStock,
    'Adjusted Stock': item.adjustQty,
    'Reason': item.reason
  }));

  const worksheet = XLSX.utils.json_to_sheet(worksheetData);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Not Updated Items');

  const excelBuffer = XLSX.write(workbook, {
    bookType: 'xlsx',
    type: 'array'
  });

  const blob = new Blob(
    [excelBuffer],
    { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }
  );

  saveAs(blob, `Bulk_Stock_Adjustment_Failed_Items.xlsx`);
}
  onExcelFileChange(event:any){
      this.excelFileError = false;
  this.excelData = [];

  const file = event.target.files[0];
  if (!file) {
    return;
  }

  // Validate file type
  const allowedTypes = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel'
  ];

  if (!allowedTypes.includes(file.type)) {
    this.excelFileError = true;
    this.selectedExcelFile = null;
    return;
  }

  this.selectedExcelFile = file;

  const reader = new FileReader();

  reader.onload = (e: any) => {
    const data = new Uint8Array(e.target.result);
    const workbook = XLSX.read(data, { type: 'array' });

    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    // Convert sheet to JSON
    const sheetData = XLSX.utils.sheet_to_json(worksheet, {
      defval: '',
      raw: true
    });

    if (!sheetData || sheetData.length === 0) {
      this.excelFileError = true;
      return;
    }

    // Validate required columns
    const requiredColumns = [
      'Prt Number',
      'Prt Nme',
      'Brnd',
      'Type',
      'Unit',
      'Bin',
      'Bse Price',
      'Excess Qty'
    ];

    const excelColumns = Object.keys(sheetData);

    const missingColumns = requiredColumns.filter(
      col => !excelColumns.includes(col)
    );

    if (missingColumns.length > 0) {
      this.excelFileError = true;
      console.error('Missing columns:', missingColumns);
      return;
    }

    // Map Excel data → Backend Payload
    this.excelData = sheetData.map((row: any) => ({
      partNumber: row['Prt Number'],
      partName: row['Prt Nme'],
      brand: row['Brnd'],
      itemType: row['Type'],
      unit: row['Unit'],
      bin: row['Bin'],
      basePrice: Number(row['Bse Price']) || 0,
      excessQty: Number(row['Excess Qty']) || 0,
      totalPrice:
        (Number(row['Bse Price']) || 0) *
        (Number(row['Excess Qty']) || 0)
    }));

    console.log('Parsed Excel Data:', this.excelData);
  };

  reader.readAsArrayBuffer(file);

  }



downloadExcelTemplate() {
  // Excel Header (EXACT order as per image)
  const header = [
    [
      'Prt Number',
      'Prt Nme',
      'Brnd',
      'Type',
      'Unit',
      'BR Stock',
      'Bin',
      'Totl Stock',
      'Reserved',
      'Bse Price',
      'New Bin',
      'Excess Qty',
      'Total Price'
    ]
  ];

  // Sample row (optional – helps users understand format)
  const sampleData = [
    [
      '2710510177',
      'Magnet, camshaft',
      'Genuine Mercedes Benz',
      'New',
      'Number',
      0,
      'A1089',
      0,
      0,
      168.79,
      '',
      1,
      168.79
    ]
  ];

  // Create worksheet
  const worksheet: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet([
    ...header,
    ...sampleData
  ]);

  // Column widths (important for professional look)
  worksheet['!cols'] = [
    { wch: 15 }, // Prt Number
    { wch: 25 }, // Prt Nme
    { wch: 28 }, // Brnd
    { wch: 10 }, // Type
    { wch: 10 }, // Unit
    { wch: 10 }, // BR Stock
    { wch: 10 }, // Bin
    { wch: 12 }, // Totl Stock
    { wch: 12 }, // Reserved
    { wch: 12 }, // Bse Price
    { wch: 10 }, // New Bin
    { wch: 12 }, // Excess Qty
    { wch: 14 }  // Total Price
  ];

  // Workbook
  const workbook: XLSX.WorkBook = {
    Sheets: { 'Bulk Stock Adjustment': worksheet },
    SheetNames: ['Bulk Stock Adjustment']
  };

  // Export
  const excelBuffer = XLSX.write(workbook, {
    bookType: 'xlsx',
    type: 'array'
  });

  const blob = new Blob(
    [excelBuffer],
    { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }
  );

  saveAs(blob, 'Bulk_Stock_Adjustment_Template.xlsx');
}

}
