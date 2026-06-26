import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';

@Component({
  selector: 'app-item-master-new-create',
  templateUrl: './item-master-new-create.component.html',
  styleUrls: ['./item-master-new-create.component.css']
})
export class ItemMasterNewCreateComponent implements OnInit {

  itemId = 0;
  itemImageUrl: string | ArrayBuffer | null =
    '/assets/images/def_item_image.jpg';

  itemMasterParams!: FormGroup;

  categoryList: any[] = [];
  subcategoryList: any[] = [];
  brandList: any[] = [];
  vehiclebrandList: any[] = [];
  unitList: any[] = [];
  scheduleTypeList: any[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private appService: AppService,
    private itemasterService: ItemMasterService
  ) { }

  ngOnInit(): void {

    this.itemMasterParams = this.fb.group({

      itemasterNumber: ['', Validators.required],
      itemasterName: ['', Validators.required],

      itemcategoryId: [''],
      itemSubCategoryId: [''],
      itemVehBrandId: [''],

      itemBrandId: ['', Validators.required],
      itemUnitId: ['', Validators.required],

      itemasterBaseprice: ['0.00'],
      itemasterSpecialprice: ['0.00'],
      itemasterMinStock: ['0'],

      itemasterManufactureNumber: [''],

      medicineGenericName: [''],
      medicineStrength: [''],
      medicineHsnCode: [''],
      medicineScheduleType: [''],
      prescriptionRequired: [false],

      sellingPrice: ['0.00'],
      gstPercentage: [''],

      reorderLevel: [''],
      rackLocation: [''],
      shelfBin: [''],

      manufacturingDate: [''],
      expiryDate: [''],

      barcode: [''],
      storageCondition: [''],
      packingType: [''],

      notes: [''],
      isActive: [true],

      iteminventoryImgFile: [null]
    });

    this.loadDropdowns();
  }

  loadDropdowns(): void {

    // Static fallback data — shown immediately while API loads
    this.brandList = [
      { itembrandId: 1, itembrandName: 'Cipla Ltd' },
      { itembrandId: 2, itembrandName: 'Sun Pharmaceutical Industries' },
      { itembrandId: 3, itembrandName: 'Dr. Reddy\'s Laboratories' },
      { itembrandId: 4, itembrandName: 'Mankind Pharma' },
      { itembrandId: 5, itembrandName: 'Alkem Laboratories' },
      { itembrandId: 6, itembrandName: 'Torrent Pharmaceuticals' },
      { itembrandId: 7, itembrandName: 'Lupin Limited' },
      { itembrandId: 8, itembrandName: 'Abbott India' },
      { itembrandId: 9, itembrandName: 'Glenmark Pharmaceuticals' },
      { itembrandId: 10, itembrandName: 'Zydus Lifesciences' }
    ];

    this.unitList = [
      { itemunitId: 1, itemunitName: 'Strip' },
      { itemunitId: 2, itemunitName: 'Box' },
      { itemunitId: 3, itemunitName: 'Bottle' },
      { itemunitId: 4, itemunitName: 'Tube' },
      { itemunitId: 5, itemunitName: 'Piece' },
      { itemunitId: 6, itemunitName: 'Packet' },
      { itemunitId: 7, itemunitName: 'Vial' },
      { itemunitId: 8, itemunitName: 'Ampoule' },
      { itemunitId: 9, itemunitName: 'Sachet' },
      { itemunitId: 10, itemunitName: 'Carton' }
    ];

    this.categoryList = [
      { itemcategoryId: 1, itemcategoryName: 'Tablets' },
      { itemcategoryId: 2, itemcategoryName: 'Capsules' },
      { itemcategoryId: 3, itemcategoryName: 'Syrups' },
      { itemcategoryId: 4, itemcategoryName: 'Injections' },
      { itemcategoryId: 5, itemcategoryName: 'Ointments' },
      { itemcategoryId: 6, itemcategoryName: 'Drops' }
    ];

    this.subcategoryList = [
      { itemsubcategoryId: 1, itemsubcategoryName: 'Pain Relief' },
      { itemsubcategoryId: 2, itemsubcategoryName: 'Fever' },
      { itemsubcategoryId: 3, itemsubcategoryName: 'Antibiotics' },
      { itemsubcategoryId: 4, itemsubcategoryName: 'Antacids' }
    ];

    this.scheduleTypeList = [
      { id: 'OTC', name: 'OTC' },
      { id: 'H', name: 'H' },
      { id: 'H1', name: 'H1' },
      { id: 'X', name: 'X' }
    ];

    this.vehiclebrandList = [];
  }

  onCategoryChange(categoryId: any): void {

    if (!categoryId) {
      this.subcategoryList = [];
      return;
    }

    this.itemasterService
      .getSubcategoryByCategoryId(categoryId)
      .subscribe((res: any) => {

        if (res.status === 'Success' && res.data) {
          this.subcategoryList = res.data;
        }
      });
  }

  onFileChanged(event: any): void {

    const file = event.target.files[0];

    if (file) {

      const reader = new FileReader();

      reader.onload = () => {
        this.itemImageUrl = reader.result;
      };

      reader.readAsDataURL(file);

      this.itemMasterParams.patchValue({
        iteminventoryImgFile: file
      });
    }
  }

  createItemMaster(): void {

    if (this.itemMasterParams.invalid) {

      this.itemMasterParams.markAllAsTouched();

      this.appService.createToast(
        'Please fill mandatory fields',
        'warning'
      );

      return;
    }

    this.itemasterService
      .saveItemMasterNew(this.itemMasterParams.value)
      .subscribe((res: any) => {

        if (res.status === 'Success') {

          this.appService.createToast(
            'Medicine Saved Successfully',
            'success'
          );

          this.router.navigate([
            '/access-module/inventory/item-master-list-new'
          ]);
        }
      });
  }

  clearForm(): void {

    this.itemMasterParams.reset({
      itemasterBaseprice: '0.00',
      itemasterSpecialprice: '0.00',
      itemasterMinStock: '0',
      sellingPrice: '0.00',
      prescriptionRequired: false,
      isActive: true
    });

    this.itemImageUrl =
      '/assets/images/def_item_image.jpg';
  }

  goBack(): void {
    this.router.navigate(['/access-module/inventory/item-master-list-new']);
  }
}
